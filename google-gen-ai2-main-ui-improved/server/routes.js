import { createServer } from "http";
import { storage } from "./storage.js";
// Import auth middleware functions
import { requireAuth, optionalAuth } from "./auth.js";
import { handleUpload, getFileType, cleanupFile } from "./fileUpload.js";
import { 
  analyzeArtisanContent, 
  transcribeAudio, 
  enhanceUserText, 
  aiAssistantChat,
  generateProductImage 
} from "./geminiAI.js";
import { MongoDBDatabase } from "./mongodb.js";
import fs from "fs";
import path from "path";

// Create database instance for initialization
const database = new MongoDBDatabase();

export async function registerRoutes(app) {
  // Enhanced Auth routes
  app.post('/api/auth/register', async (req, res) => {
    try {
      const { email, password, firstName, lastName, avatar } = req.body;
      
      if (!email || !password || !firstName || !lastName) {
        return res.status(400).json({ message: "Email, password, first name, and last name are required" });
      }

      const user = await global.auth.createUser({ email, password, firstName, lastName, avatar });
      
      // Create session
      const sessionId = await global.auth.createSession(user._id);
      
      // Set session cookie
      res.cookie('sessionId', sessionId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 24 * 60 * 60 * 1000, // 24 hours
        sameSite: 'lax'
      });
      
      res.json({ message: "User created successfully", user });
    } catch (error) {
      console.error("Error creating user:", error);
      res.status(500).json({ message: error.message || "Failed to create user" });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required" });
      }

      const user = await global.auth.authenticateUser(email, password);
      
      // Create session
      const sessionId = await global.auth.createSession(user._id);
      
      // Set session cookie
      res.cookie('sessionId', sessionId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 24 * 60 * 60 * 1000, // 24 hours
        sameSite: 'lax'
      });
      
      res.json({ message: "Login successful", user });
    } catch (error) {
      console.error("Error logging in:", error);
      res.status(401).json({ message: error.message || "Invalid credentials" });
    }
  });

  // OAuth routes
  app.get('/api/auth/oauth-urls', (req, res) => {
    const oauthUrls = global.auth.getOAuthUrls();
    res.json(oauthUrls);
  });

  app.get('/api/auth/google', (req, res) => {
    const oauthUrls = global.auth.getOAuthUrls();
    res.redirect(oauthUrls.google);
  });

  app.get('/api/auth/google/callback', async (req, res) => {
    try {
      const { code, demo } = req.query;
      
      if (!code && !demo) {
        return res.redirect('/?error=oauth_failed');
      }

      // For demo purposes, create a mock Google user
      const userData = {
        email: 'demo@google.com',
        name: 'Google User',
        picture: 'https://via.placeholder.com/150',
        sub: 'google_123'
      };

      const user = await global.auth.handleGoogleAuth(userData);
      const sessionId = await global.auth.createSession(user._id);
      
      res.cookie('sessionId', sessionId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 24 * 60 * 60 * 1000,
        sameSite: 'lax'
      });
      
      res.redirect('/?success=google_login');
    } catch (error) {
      console.error("Google OAuth error:", error);
      res.redirect('/?error=oauth_failed');
    }
  });

  app.get('/api/auth/github', (req, res) => {
    const oauthUrls = global.auth.getOAuthUrls();
    res.redirect(oauthUrls.github);
  });

  app.get('/api/auth/github/callback', async (req, res) => {
    try {
      const { code, demo } = req.query;
      
      if (!code && !demo) {
        return res.redirect('/?error=oauth_failed');
      }

      // For demo purposes, create a mock GitHub user
      const userData = {
        email: 'demo@github.com',
        name: 'GitHub User',
        avatar_url: 'https://via.placeholder.com/150',
        id: 'github_123'
      };

      const user = await global.auth.handleGitHubAuth(userData);
      const sessionId = await global.auth.createSession(user._id);
      
      res.cookie('sessionId', sessionId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 24 * 60 * 60 * 1000,
        sameSite: 'lax'
      });
      
      res.redirect('/?success=github_login');
    } catch (error) {
      console.error("GitHub OAuth error:", error);
      res.redirect('/?error=oauth_failed');
    }
  });



  app.post('/api/auth/logout', async (req, res) => {
    try {
      const sessionId = req.cookies?.sessionId;
      if (sessionId) {
        await global.auth.deleteSession(sessionId);
      }
      res.clearCookie('sessionId');
      res.json({ message: "Logged out successfully" });
    } catch (error) {
      console.error("Error logging out:", error);
      res.clearCookie('sessionId');
      res.json({ message: "Logged out successfully" });
    }
  });

  app.get('/api/auth/user', requireAuth, async (req, res) => {
    try {
      res.json(req.user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Initialize demo data (for testing)
  app.post('/api/init-demo', async (req, res) => {
    try {
      await database.initializeSampleData();
      res.json({ message: "Demo data initialized successfully" });
    } catch (error) {
      console.error("Error initializing demo data:", error);
      res.status(500).json({ message: "Failed to initialize demo data" });
    }
  });

  // Upload and AI analysis endpoint
  app.post("/api/upload", requireAuth, handleUpload(10), async (req, res) => {
    try {
      const userId = req.user.id;
      const files = req.files || [];
      const { userText, uploadMethod } = req.body;

      let analysis;

      if (uploadMethod === "text" && userText) {
        // Text-only enhancement
        analysis = await enhanceUserText(userText);
      } else if (files && files.length > 0) {
        // File-based analysis
        let imageBase64;
        let audioTranscript;

        // Process files
        for (const file of files) {
          const fileType = getFileType(file.originalName);
          
          if (fileType === "image") {
            // Convert first image to base64
            if (!imageBase64) {
              const imageBuffer = fs.readFileSync(file.path);
              imageBase64 = imageBuffer.toString("base64");
            }
          } else if (fileType === "audio") {
            // Transcribe first audio file
            if (!audioTranscript) {
              audioTranscript = await transcribeAudio(file.path);
            }
          }
        }

        analysis = await analyzeArtisanContent(imageBase64, audioTranscript, userText);

        // Clean up uploaded files
        files.forEach(file => cleanupFile(file.path));
      } else {
        return res.status(400).json({ message: "No content provided for analysis" });
      }

      // Store the product with analysis
      const productData = {
        userId,
        title: analysis.suggestedTitle,
        description: analysis.description,
        keywords: analysis.keywords,
        price: Math.round(analysis.suggestedPrice * 100), // Convert to cents
        category: analysis.category,
        originalContent: userText || "File-based upload",
        aiGenerated: true,
        published: false,
      };

      const product = await storage.createProduct(productData);

      res.json({
        product,
        analysis,
        message: "Content analyzed successfully"
      });

    } catch (error) {
      console.error("Error processing upload:", error);
      
      // Clean up files on error
      if (req.files) {
        req.files.forEach(file => cleanupFile(file.path));
      }
      
      res.status(500).json({ 
        message: error.message || "Failed to process upload"
      });
    }
  });

  // Regenerate AI content
  app.post("/api/products/:id/regenerate", requireAuth, async (req, res) => {
    try {
      const userId = req.user.id;
      const { id } = req.params;
      
      const product = await storage.getProduct(id);
      if (!product || product.userId !== userId) {
        return res.status(404).json({ message: "Product not found" });
      }

      // Regenerate based on original content
      const analysis = await enhanceUserText(product.originalContent || product.description);
      
      const updatedProduct = await storage.updateProduct(id, {
        title: analysis.suggestedTitle,
        description: analysis.description,
        keywords: analysis.keywords,
        price: Math.round(analysis.suggestedPrice * 100),
        category: analysis.category,
      });

      res.json({
        product: updatedProduct,
        analysis,
        message: "Content regenerated successfully"
      });
    } catch (error) {
      console.error("Error regenerating content:", error);
      res.status(500).json({ message: "Failed to regenerate content" });
    }
  });

  // Publish product
  app.post("/api/products/:id/publish", requireAuth, async (req, res) => {
    try {
      const userId = req.user.id;
      const { id } = req.params;
      
      const product = await storage.getProduct(id);
      if (!product || product.userId !== userId) {
        return res.status(404).json({ message: "Product not found" });
      }

      const updatedProduct = await storage.updateProduct(id, {
        published: true,
        publishedTo: ["marketplace"],
      });

      res.json({
        product: updatedProduct,
        message: "Product published successfully"
      });
    } catch (error) {
      console.error("Error publishing product:", error);
      res.status(500).json({ message: "Failed to publish product" });
    }
  });

  // Get user's products
  app.get("/api/products/my", requireAuth, async (req, res) => {
    try {
      const userId = req.user.id;
      const products = await storage.getProductsByUser(userId);
      res.json(products);
    } catch (error) {
      console.error("Error fetching user products:", error);
      res.status(500).json({ message: "Failed to fetch user products" });
    }
  });

  // Get all published products with optional filters
  app.get("/api/products", optionalAuth, async (req, res) => {
    try {
      const { q, category, minPrice, maxPrice } = req.query;
      const userId = req.user?.id;
      
      let products = await storage.searchProducts(q, category, parseInt(minPrice) || undefined, parseInt(maxPrice) || undefined);

      // Personalize results if user is logged in
      if (userId) {
        products = products.map(p => ({
          ...p,
          isFavorite: Math.random() > 0.7 // Random favorite simulation
        }));
      }

      res.json(products);
    } catch (error) {
      console.error("Error fetching products:", error);
      res.status(500).json({ message: "Failed to fetch products" });
    }
  });

  // AI assistant chat
  app.post("/api/ai-assistant", requireAuth, async (req, res) => {
    try {
      const { message, context } = req.body;
      const userId = req.user.id;
      
      const response = await aiAssistantChat(message, context, userId);
      res.json(response);
    } catch (error) {
      console.error("AI assistant error:", error);
      res.status(500).json({ message: "AI assistant failed" });
    }
  });

  // Generate product image
  app.post("/api/generate-image", requireAuth, async (req, res) => {
    try {
      const { prompt } = req.body;
      const userId = req.user.id;
      
      const imageUrl = await generateProductImage(prompt, userId);
      res.json({ imageUrl });
    } catch (error) {
      console.error("Image generation error:", error);
      res.status(500).json({ message: "Image generation failed" });
    }
  });

  // Serve sitemap
  app.get('/sitemap.xml', async (_req, res) => {
    try {
      const sitemapContent = await storage.generateSitemap();
      res.setHeader('Content-Type', 'application/xml');
      res.send(sitemapContent);
    } catch (error) {
      console.error('Error generating sitemap:', error);
      res.status(500).send('Error generating sitemap');
    }
  });

  // Serve robots.txt
  app.get('/robots.txt', (_req, res) => {
    res.type('text/plain');
    res.send('User-agent: *\nAllow: /');
  });

  const server = createServer(app);
  return server;
}
