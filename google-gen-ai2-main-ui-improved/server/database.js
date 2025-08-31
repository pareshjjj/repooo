// Custom in-memory database implementation
// This replaces third-party database libraries like Drizzle ORM

class CustomDatabase {
  constructor() {
    this.tables = {
      users: new Map(),
      products: new Map(),
      contacts: new Map(),
      sessions: new Map()
    };
    
    // Initialize with some sample data
    this.initializeSampleData();
  }

  initializeSampleData() {
    // Add a sample user
    const sampleUser = {
      id: "user_1",
      email: "demo@artisanconnect.com",
      name: "Demo User",
      avatar: "https://via.placeholder.com/150/4F46E5/FFFFFF?text=DU",
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.tables.users.set(sampleUser.id, sampleUser);

    // Add a sample product
    const sampleProduct = {
      id: "prod_1",
      userId: "user_1",
      title: "Handcrafted Wooden Bowl",
      description: "Beautiful hand-carved wooden bowl made from sustainable oak",
      keywords: ["handmade", "wooden", "bowl", "sustainable"],
      price: 4500, // in cents
      category: "home-decor",
      originalContent: "Handcrafted wooden bowl",
      aiGenerated: true,
      published: true,
      publishedTo: ["marketplace"],
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.tables.products.set(sampleProduct.id, sampleProduct);
  }

  // Generic CRUD operations
  async create(table, data) {
    const id = data.id || `${table.slice(0, -1)}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const record = {
      ...data,
      id,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    this.tables[table].set(id, record);
    return record;
  }

  async findById(table, id) {
    return this.tables[table].get(id);
  }

  async findAll(table, filter = {}) {
    let records = Array.from(this.tables[table].values());
    
    // Apply filters
    Object.keys(filter).forEach(key => {
      if (filter[key] !== undefined) {
        records = records.filter(record => record[key] === filter[key]);
      }
    });
    
    return records;
  }

  async update(table, id, updates) {
    const record = this.tables[table].get(id);
    if (!record) return null;
    
    const updatedRecord = {
      ...record,
      ...updates,
      updatedAt: new Date()
    };
    
    this.tables[table].set(id, updatedRecord);
    return updatedRecord;
  }

  async delete(table, id) {
    return this.tables[table].delete(id);
  }

  // User-specific operations
  async findUserByEmail(email) {
    return Array.from(this.tables.users.values()).find(user => user.email === email);
  }

  async findProductsByUser(userId) {
    return Array.from(this.tables.products.values())
      .filter(product => product.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  async findPublishedProducts(limit = 50, offset = 0) {
    return Array.from(this.tables.products.values())
      .filter(product => product.published)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(offset, offset + limit);
  }

  async searchProducts(query, category, minPrice, maxPrice) {
    let products = Array.from(this.tables.products.values()).filter(p => p.published);
    
    if (query) {
      const searchTerm = query.toLowerCase();
      products = products.filter(p => 
        p.title.toLowerCase().includes(searchTerm) ||
        p.description.toLowerCase().includes(searchTerm) ||
        p.keywords.some(keyword => keyword.toLowerCase().includes(searchTerm))
      );
    }
    
    if (category) {
      products = products.filter(p => p.category === category);
    }
    
    if (minPrice !== undefined) {
      products = products.filter(p => p.price >= minPrice);
    }
    
    if (maxPrice !== undefined) {
      products = products.filter(p => p.price <= maxPrice);
    }
    
    return products;
  }

  // Session management
  async createSession(sessionId, data) {
    const session = {
      id: sessionId,
      ...data,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
    };
    this.tables.sessions.set(sessionId, session);
    return session;
  }

  async getSession(sessionId) {
    const session = this.tables.sessions.get(sessionId);
    if (!session || new Date() > session.expiresAt) {
      this.tables.sessions.delete(sessionId);
      return null;
    }
    return session;
  }

  async deleteSession(sessionId) {
    return this.tables.sessions.delete(sessionId);
  }

  // Cleanup expired sessions
  cleanupExpiredSessions() {
    const now = new Date();
    for (const [sessionId, session] of this.tables.sessions.entries()) {
      if (now > session.expiresAt) {
        this.tables.sessions.delete(sessionId);
      }
    }
  }
}

// Create and export a singleton instance
export const database = new CustomDatabase();

// Cleanup expired sessions every hour
setInterval(() => {
  database.cleanupExpiredSessions();
}, 60 * 60 * 1000);
