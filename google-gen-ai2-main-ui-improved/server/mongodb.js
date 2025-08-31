import mongoose from 'mongoose';

// MongoDB connection configuration
const connectMongoDB = async () => {
  try {
    const mongoUrl = process.env.MONGODB_URL || 'mongodb://localhost:27017/artisanconnect';
    
    // Make MongoDB connection optional for development
    if (process.env.SKIP_MONGODB === 'true') {
      console.log('⚠️ Skipping MongoDB connection as SKIP_MONGODB is set to true');
      return;
    }
    
    if (!process.env.MONGODB_URL) {
      console.warn('⚠️  MONGODB_URL not set, using default localhost connection');
      console.warn('💡 Set MONGODB_URL environment variable for production use');
    }

    try {
      await mongoose.connect(mongoUrl, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });

      console.log('✅ MongoDB connected successfully');
      console.log(`📊 Database: ${mongoose.connection.name}`);
      console.log(`🔗 Connection: ${mongoose.connection.host}:${mongoose.connection.port}`);
      
      return mongoose.connection;
    } catch (error) {
      console.warn('⚠️ Failed to connect to MongoDB, continuing with limited functionality');
      console.warn('💡 Set SKIP_MONGODB=true to suppress this warning');
      return null;
    }
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    // Don't throw error to allow server to start without MongoDB
    return null;
  }
};

// Define schemas
const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  password: { type: String }, // For manual authentication
  avatar: { type: String },
  authProvider: { 
    type: String, 
    enum: ['manual', 'google', 'github', 'facebook', 'twitter'], 
    default: 'manual' 
  },
  googleId: { type: String, sparse: true },
  githubId: { type: String, sparse: true },
  facebookId: { type: String, sparse: true },
  twitterId: { type: String, sparse: true },
  isEmailVerified: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const productSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  keywords: [{ type: String }],
  price: { type: Number, required: true }, // in cents
  category: { type: String, required: true },
  originalContent: { type: String },
  aiGenerated: { type: Boolean, default: false },
  published: { type: Boolean, default: false },
  publishedTo: [{ type: String }],
  mediaUrls: [{ type: String }], // images, audio, video
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const contactSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  message: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const sessionSchema = new mongoose.Schema({
  sessionId: { type: String, required: true, unique: true },
  userId: { type: String },
  data: { type: mongoose.Schema.Types.Mixed },
  createdAt: { type: Date, default: Date.now },
  expiresAt: { type: Date, required: true }
});

// Create models
const User = mongoose.model('User', userSchema);
const Product = mongoose.model('Product', productSchema);
const Contact = mongoose.model('Contact', contactSchema);
const Session = mongoose.model('Session', sessionSchema);

// MongoDB database class
class MongoDBDatabase {
  constructor() {
    this.models = {
      User,
      Product,
      Contact,
      Session
    };
  }

  // Generic CRUD operations
  async create(modelName, data) {
    const model = this.models[modelName];
    const record = new model(data);
    return await record.save();
  }

  async findById(modelName, id) {
    const model = this.models[modelName];
    return await model.findById(id);
  }

  async findAll(modelName, filter = {}) {
    const model = this.models[modelName];
    return await model.find(filter);
  }
  
  // New helper: find one document by filter
  async findOne(modelName, filter = {}) {
    const model = this.models[modelName];
    if (!model) throw new Error(`Model ${modelName} not found`);
    return await model.findOne(filter);
  }

  async update(modelName, id, updates) {
    const model = this.models[modelName];
    return await model.findByIdAndUpdate(id, updates, { new: true });
  }

  async delete(modelName, id) {
    const model = this.models[modelName];
    return await model.findByIdAndDelete(id);
  }

  // User-specific operations
  async findUserByEmail(email) {
    return this.findOne('User', { email });
  }
  
  // Find by ID
  async findById(modelName, id) {
    const model = this.models[modelName];
    if (!model) throw new Error(`Model ${modelName} not found`);
    return model.findById(id);
  }

  async findProductsByUser(userId) {
    return await Product.find({ userId }).sort({ createdAt: -1 });
  }

  async findPublishedProducts(limit = 50, offset = 0) {
    return await Product.find({ published: true })
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(offset);
  }

  async searchProducts(query, category, minPrice, maxPrice) {
    let filter = { published: true };
    
    if (category) {
      filter.category = category;
    }
    
    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== undefined) filter.price.$gte = minPrice;
      if (maxPrice !== undefined) filter.price.$lte = maxPrice;
    }
    
    let products = await Product.find(filter);
    
    if (query) {
      const searchTerm = query.toLowerCase();
      products = products.filter(p => 
        p.title.toLowerCase().includes(searchTerm) ||
        p.description.toLowerCase().includes(searchTerm) ||
        p.keywords.some(keyword => keyword.toLowerCase().includes(searchTerm))
      );
    }
    
    return products;
  }

  // Session management
  async createSession(sessionId, data) {
    const session = new Session({
      sessionId,
      ...data,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
    });
    return await session.save();
  }

  async getSession(sessionId) {
    const session = await Session.findOne({ sessionId });
    if (!session || new Date() > session.expiresAt) {
      if (session) await Session.deleteOne({ sessionId });
      return null;
    }
    return session;
  }

  async deleteSession(sessionId) {
    return await Session.deleteOne({ sessionId });
  }

  // Cleanup expired sessions
  async cleanupExpiredSessions() {
    await Session.deleteMany({ expiresAt: { $lt: new Date() } });
  }

  // Initialize sample data
  async initializeSampleData() {
    try {
      // Check if sample data already exists
      let existingUser = await User.findOne({ email: 'demo@artisanconnect.com' });

      // Add or reconcile sample user with password
      const crypto = await import('crypto');
      const secretKey = process.env.SECRET_KEY || 'your-secret-key-change-in-production';
      const hashedPassword = crypto.default.createHash('sha256').update('demo123' + secretKey).digest('hex');

      if (existingUser) {
        // Ensure demo user has correct password and flags
        const needsUpdate = existingUser.password !== hashedPassword
          || existingUser.authProvider !== 'manual'
          || existingUser.isEmailVerified !== true;
        if (needsUpdate) {
          existingUser.password = hashedPassword;
          existingUser.authProvider = 'manual';
          existingUser.isEmailVerified = true;
          await existingUser.save();
          console.log('🔁 Demo user reconciled with correct password');
        }
      } else {
        // Create fresh demo user
        existingUser = await User.create({
          email: 'demo@artisanconnect.com',
          firstName: 'Demo',
          lastName: 'User',
          password: hashedPassword,
          avatar: 'https://via.placeholder.com/150/4F46E5/FFFFFF?text=DU',
          authProvider: 'manual',
          isEmailVerified: true
        });
        console.log('🆕 Demo user created');
      }

      // Add sample product if none exists for the demo user
      const anyProduct = await Product.findOne({ userId: existingUser._id.toString() });
      if (!anyProduct) {
        await Product.create({
          userId: existingUser._id.toString(),
          title: 'Handcrafted Wooden Bowl',
          description: 'Beautiful hand-carved wooden bowl made from sustainable oak',
          keywords: ['handmade', 'wooden', 'bowl', 'sustainable'],
          price: 4500, // in cents
          category: 'home-decor',
          originalContent: 'Handcrafted wooden bowl',
          aiGenerated: true,
          published: true,
          publishedTo: ['marketplace']
        });
        console.log('🆕 Sample product added for demo user');
      }

      console.log('✅ Sample data initialized');
    } catch (error) {
      console.error('❌ Error initializing sample data:', error);
    }
  }
}

export { connectMongoDB, MongoDBDatabase };
