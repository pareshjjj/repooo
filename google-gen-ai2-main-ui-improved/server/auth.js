// Enhanced authentication system with OAuth support
// This replaces third-party auth libraries like Passport, express-session, etc.

import crypto from 'crypto';
import { MongoDBDatabase } from './mongodb.js';

// Create a singleton instance
const database = new MongoDBDatabase();

export class EnhancedAuth {
  constructor() {
    this.database = database;
    this.secretKey = process.env.SECRET_KEY || 'your-secret-key-change-in-production';
    this.googleClientId = process.env.GOOGLE_CLIENT_ID;
    this.googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;
  }

  // Generate a secure random token
  generateToken() {
    return crypto.randomBytes(32).toString('hex');
  }

  // Hash password (in production, use bcrypt)
  hashPassword(password) {
    return crypto.createHash('sha256').update(password + this.secretKey).digest('hex');
  }

  // Verify password
  verifyPassword(password, hashedPassword) {
    return this.hashPassword(password) === hashedPassword;
  }

  // Create a new user with manual registration
  async createUser(userData) {
    const { email, password, firstName, lastName, avatar } = userData;
    
    // Check if user already exists
    const existingUser = await database.findUserByEmail(email);
    if (existingUser) {
      throw new Error('User already exists');
    }

    // Hash password
    const hashedPassword = this.hashPassword(password);
    
    // Create user
    const user = await database.create('User', {
      email,
      password: hashedPassword,
      firstName,
      lastName,
      avatar: avatar || `https://via.placeholder.com/150/4F46E5/FFFFFF?text=${firstName.charAt(0)}${lastName.charAt(0)}`,
      authProvider: 'manual',
      isEmailVerified: false, // In a real app, send verification email
    });

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  // Authenticate user with email and password
  async authenticateUser(email, password) {
    // Find user by email
    const user = await database.findUserByEmail(email);
    if (!user) {
      throw new Error('Invalid credentials');
    }

    // Verify password
    if (!user.password || !this.verifyPassword(password, user.password)) {
      throw new Error('Invalid credentials');
    }

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  // Handle Google OAuth authentication
  async handleGoogleAuth(userData) {
    const { email, name, picture, sub } = userData;
    
    // Split name into first and last name
    const nameParts = name.split(' ');
    const firstName = nameParts[0];
    const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : '';
    
    // Check if user exists
    let user = await database.findUserByEmail(email);
    
    if (user) {
      // Update existing user with Google info if needed
      if (!user.googleId || user.googleId !== sub) {
        user = await database.update('User', user._id, {
          googleId: sub,
          authProvider: 'google',
          isEmailVerified: true,
          avatar: picture || user.avatar
        });
      }
    } else {
      // Create new user
      user = await database.create('User', {
        email,
        firstName,
        lastName,
        googleId: sub,
        avatar: picture,
        authProvider: 'google',
        isEmailVerified: true
      });
    }

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  // Handle GitHub OAuth authentication
  async handleGitHubAuth(userData) {
    const { email, name, avatar_url, id } = userData;
    
    // Split name into first and last name
    const nameParts = name ? name.split(' ') : ['GitHub', 'User'];
    const firstName = nameParts[0];
    const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : '';
    
    // Check if user exists
    let user = await database.findUserByEmail(email);
    
    if (user) {
      // Update existing user with GitHub info if needed
      if (!user.githubId || user.githubId !== id.toString()) {
        user = await database.update('User', user._id, {
          githubId: id.toString(),
          authProvider: 'github',
          isEmailVerified: true,
          avatar: avatar_url || user.avatar
        });
      }
    } else {
      // Create new user
      user = await database.create('User', {
        email,
        firstName,
        lastName,
        githubId: id.toString(),
        avatar: avatar_url,
        authProvider: 'github',
        isEmailVerified: true
      });
    }

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  // Create a session for the user
  async createSession(userId) {
    const sessionId = this.generateToken();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 1); // 24 hours from now
    
    await database.create('Session', {
      sessionId,
      userId,
      expiresAt
    });
    
    return sessionId;
  }

  // Get session
  async getSession(sessionId) {
    return await database.getSession(sessionId);
  }

  // Delete session (logout)
  async deleteSession(sessionId) {
    return await database.deleteSession(sessionId);
  }

  // Middleware to check if user is authenticated
  requireAuth() {
    return async (req, res, next) => {
      try {
        const sessionId = req.cookies?.sessionId || req.headers.authorization?.replace('Bearer ', '');
        
        if (!sessionId) {
          return res.status(401).json({ message: 'Authentication required' });
        }

        const session = await this.getSession(sessionId);
        if (!session) {
          return res.status(401).json({ message: 'Invalid or expired session' });
        }

        const user = await database.findById('User', session.userId);
        if (!user) {
          return res.status(401).json({ message: 'User not found' });
        }

        // Remove password from user object
        const { password: _, ...userWithoutPassword } = user;
        req.user = userWithoutPassword;
        req.session = session;
        
        next();
      } catch (error) {
        console.error('Auth middleware error:', error);
        res.status(401).json({ message: 'Authentication failed' });
      }
    };
  }

  // Optional auth middleware (user can be authenticated or not)
  optionalAuth() {
    return async (req, res, next) => {
      try {
        const sessionId = req.cookies?.sessionId || req.headers.authorization?.replace('Bearer ', '');
        
        if (sessionId) {
          const session = await this.getSession(sessionId);
          if (session) {
            const user = await database.findById('User', session.userId);
            if (user) {
              const { password: _, ...userWithoutPassword } = user;
              req.user = userWithoutPassword;
              req.session = session;
            }
          }
        }
        
        next();
      } catch (error) {
        // Continue without authentication
        next();
      }
    };
  }

  // Get OAuth URLs
  getOAuthUrls() {
    const baseUrl = process.env.BASE_URL || 'http://localhost:5000';
    
    // For demo purposes, redirect to our own callback endpoints
    return {
      google: `${baseUrl}/api/auth/google/callback?demo=true`,
      github: `${baseUrl}/api/auth/github/callback?demo=true`
    };
  }
}

// Create a singleton instance
const auth = new EnhancedAuth();

// Export middleware functions
export const requireAuth = auth.requireAuth.bind(auth);
export const optionalAuth = auth.optionalAuth.bind(auth);
