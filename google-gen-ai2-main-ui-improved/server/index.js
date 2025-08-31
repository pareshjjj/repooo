import 'dotenv/config';
import express from "express";
import { registerRoutes } from "./routes.js";
import { setupVite, serveStatic, log } from "./vite.js";
import cookieParser from "cookie-parser";
import { connectMongoDB, MongoDBDatabase } from "./mongodb.js";
import { EnhancedAuth } from "./auth.js";

// Enable MongoDB connection
// process.env.SKIP_MONGODB = 'true';

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

// Logging middleware
app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  try {
    // Connect to MongoDB (will be skipped due to SKIP_MONGODB=true)
    await connectMongoDB();
    
    // Initialize MongoDB database (will use in-memory storage)
    const mongoDatabase = new MongoDBDatabase();
    try {
      await mongoDatabase.initializeSampleData();
      console.log('✅ Demo user created: demo@artisanconnect.com / demo123');
    } catch (error) {
      console.warn('⚠️ Could not initialize sample data:', error.message);
    }
    
    // Initialize authentication system
    const auth = new EnhancedAuth();
    
    // Make database and auth available globally
    global.database = mongoDatabase;
    global.auth = auth;
    
    const server = await registerRoutes(app);

    app.use((err, _req, res, _next) => {
      const status = err.status || err.statusCode || 500;
      const message = err.message || "Internal Server Error";

      res.status(status).json({ message });
      console.error('Server error:', err);
    });

    // Setup Vite in development, serve static files in production
    if (app.get("env") === "development") {
      await setupVite(app, server);
    } else {
      serveStatic(app);
    }

    // Start server
    const port = parseInt(process.env.PORT || '5000', 10);
    server.listen({
      port,
      host: "0.0.0.0",
    }, () => {
      log(`🚀 ArtisanConnect server running on port ${port}`);
      log(`📱 Frontend: http://localhost:${port}`);
      log(`🔧 API: http://localhost:${port}/api`);
      log(`💾 Database: ${process.env.SKIP_MONGODB === 'true' ? 'In-memory (MongoDB skipped)' : 'MongoDB'}`);
      log(`🔐 Auth: Custom authentication system`);
      log(`🤖 AI: ${process.env.GEMINI_API_KEY ? 'Gemini AI enabled' : 'Custom AI services (limited)'}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
})();
