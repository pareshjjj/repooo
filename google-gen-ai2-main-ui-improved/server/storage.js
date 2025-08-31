// Storage layer using MongoDB database or in-memory fallback
// This provides a consistent API whether MongoDB is available or not

import { MongoDBDatabase } from './mongodb.js';

// Create a singleton instance
const database = new MongoDBDatabase();

// In-memory storage as fallback
const inMemoryStorage = {
  users: new Map(),
  products: new Map(),
  contacts: new Map(),
  sessions: new Map(),
  lastId: 0,
  
  // Generate a unique ID
  generateId(prefix) {
    this.lastId++;
    return `${prefix}_${this.lastId}`;
  },
  
  // Get a record by ID
  get(collection, id) {
    return this.collections[collection].get(id) || null;
  },
  
  // Create a new record
  create(collection, data) {
    const id = data.id || this.generateId(collection.slice(0, -1));
    const record = { ...data, id, createdAt: new Date(), updatedAt: new Date() };
    this.collections[collection].set(id, record);
    return record;
  },
  
  // Update a record
  update(collection, id, data) {
    const record = this.collections[collection].get(id);
    if (!record) return null;
    
    const updatedRecord = { ...record, ...data, updatedAt: new Date() };
    this.collections[collection].set(id, updatedRecord);
    return updatedRecord;
  },
  
  // Delete a record
  delete(collection, id) {
    const record = this.collections[collection].get(id);
    if (!record) return false;
    
    this.collections[collection].delete(id);
    return true;
  },
  
  // Find records by criteria
  find(collection, criteria) {
    return Array.from(this.collections[collection].values())
      .filter(record => {
        for (const [key, value] of Object.entries(criteria)) {
          if (record[key] !== value) return false;
        }
        return true;
      });
  }
};

// Initialize collections
inMemoryStorage.collections = {
  users: inMemoryStorage.users,
  products: inMemoryStorage.products,
  contacts: inMemoryStorage.contacts,
  sessions: inMemoryStorage.sessions
};

// Add a demo user
inMemoryStorage.create('users', {
  id: 'user_1',
  email: 'demo@artisanconnect.com',
  name: 'Demo User',
  password: 'demo123', // In a real app, this would be hashed
  avatar: 'https://via.placeholder.com/150/4F46E5/FFFFFF?text=DU'
});

// Determine which storage to use
const useInMemory = process.env.SKIP_MONGODB === 'true';
if (useInMemory) {
  console.log('⚠️ Using in-memory storage (data will be lost on restart)');
}

export const storage = {
  // User operations
  async getUser(id) {
    if (useInMemory) return inMemoryStorage.get('users', id);
    return await database.findById('User', id);
  },

  async getUserByEmail(email) {
    if (useInMemory) {
      const users = inMemoryStorage.find('users', { email });
      return users.length > 0 ? users[0] : null;
    }
    return await database.findOne('User', { email });
  },

  async upsertUser(userData) {
    if (useInMemory) {
      if (userData.id) {
        return inMemoryStorage.update('users', userData.id, userData);
      } else {
        return inMemoryStorage.create('users', userData);
      }
    }
    
    if (userData.id) {
      return await database.update('User', userData.id, userData);
    } else {
      return await database.create('User', userData);
    }
  },

  async createUser(userData) {
    if (useInMemory) return inMemoryStorage.create('users', userData);
    return await database.create('User', userData);
  },

  // Product operations
  async getProduct(id) {
    if (useInMemory) return inMemoryStorage.get('products', id);
    return await database.findById('Product', id);
  },

  async getProducts(criteria = {}) {
    if (useInMemory) return inMemoryStorage.find('products', criteria);
    return await database.find('Product', criteria);
  },

  async createProduct(productData) {
    if (useInMemory) return inMemoryStorage.create('products', productData);
    return await database.create('Product', productData);
  },

  async updateProduct(id, updates) {
    if (useInMemory) return inMemoryStorage.update('products', id, updates);
    return await database.update('Product', id, updates);
  },

  async deleteProduct(id) {
    if (useInMemory) return inMemoryStorage.delete('products', id);
    return await database.delete('Product', id);
  },

  // Contact operations
  async createContact(contactData) {
    if (useInMemory) return inMemoryStorage.create('contacts', contactData);
    return await database.create('Contact', contactData);
  },

  // Session operations
  async getSession(id) {
    if (useInMemory) return inMemoryStorage.get('sessions', id);
    return await database.findById('Session', id);
  },

  async createSession(sessionData) {
    if (useInMemory) return inMemoryStorage.create('sessions', sessionData);
    return await database.create('Session', sessionData);
  },

  async updateSession(id, updates) {
    if (useInMemory) return inMemoryStorage.update('sessions', id, updates);
    return await database.update('Session', id, updates);
  },

  async deleteSession(id) {
    if (useInMemory) return inMemoryStorage.delete('sessions', id);
    return await database.delete('Session', id);
  }
};
