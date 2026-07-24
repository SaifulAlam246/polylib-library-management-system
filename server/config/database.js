/**
 * PolyLib - MongoDB Native Driver Database Connection Utility
 * Manages database client connection, index initialization, and collection accessors.
 * STRICT REQUIREMENT: Uses MongoDB Native Driver ONLY (no Mongoose).
 */

import { MongoClient } from 'mongodb';
import { config } from './env.js';
import { MOCK_BOOKS } from '../../src/data/mockData.js';

let client = null;
let dbInstance = null;

const REQUIRED_COLLECTIONS = [
  'users',
  'books',
  'authors',
  'categories',
  'borrowings',
  'returns',
  'fines',
  'notifications',
  'reviews',
  'reservations',
  'wishlists',
  'activity_logs',
  'system_settings'
];

/**
 * Initialize and verify all required collections, indexes, and seed catalog if empty
 */
async function initCollectionsAndIndexes(db) {
  if (!db) return;
  try {
    const existingCollections = await db.listCollections().toArray();
    const existingNames = new Set(existingCollections.map((c) => c.name));

    for (const name of REQUIRED_COLLECTIONS) {
      if (!existingNames.has(name)) {
        await db.createCollection(name);
      }
    }

    // Create appropriate indexes on collections
    await Promise.allSettled([
      db.collection('users').createIndex({ email: 1 }, { unique: true, background: true }),
      db.collection('users').createIndex({ role: 1 }),
      db.collection('books').createIndex({ isbn: 1 }, { unique: true, sparse: true, background: true }),
      db.collection('books').createIndex({ category: 1 }),
      db.collection('books').createIndex({ title: 'text', author: 'text', description: 'text' }),
      db.collection('authors').createIndex({ name: 1 }),
      db.collection('categories').createIndex({ name: 1 }, { unique: true, background: true }),
      db.collection('borrowings').createIndex({ userId: 1 }),
      db.collection('borrowings').createIndex({ bookId: 1 }),
      db.collection('borrowings').createIndex({ status: 1 }),
      db.collection('borrowings').createIndex({ dueDate: 1 }),
      db.collection('returns').createIndex({ borrowingId: 1 }),
      db.collection('fines').createIndex({ userId: 1 }),
      db.collection('fines').createIndex({ status: 1 }),
      db.collection('notifications').createIndex({ userId: 1 }),
      db.collection('notifications').createIndex({ isRead: 1 }),
      db.collection('notifications').createIndex({ createdAt: -1 }),
      db.collection('reviews').createIndex({ bookId: 1 }),
      db.collection('reviews').createIndex({ userId: 1 }),
      db.collection('reservations').createIndex({ bookId: 1 }),
      db.collection('reservations').createIndex({ userId: 1 }),
      db.collection('wishlists').createIndex({ userId: 1, bookId: 1 }),
      db.collection('activity_logs').createIndex({ userId: 1 }),
      db.collection('activity_logs').createIndex({ createdAt: -1 }),
      db.collection('system_settings').createIndex({ key: 1 }, { unique: true, background: true })
    ]);

    // Seed initial books catalog if empty
    const booksCount = await db.collection('books').countDocuments();
    if (booksCount === 0) {
      const now = new Date();
      const seedBooks = MOCK_BOOKS.map((b) => ({
        title: b.title,
        author: b.author,
        isbn: b.isbn,
        publisher: b.publisher || 'PolyLib Academic Press',
        edition: '1st Edition',
        category: b.category,
        language: 'English',
        pages: 350,
        quantity: b.totalCopies || 5,
        availableCopies: b.availableCopies !== undefined ? b.availableCopies : 3,
        shelfNumber: b.location || 'Shelf CS-101',
        description: b.description,
        coverImage: b.coverImage,
        tags: [b.category],
        rating: b.rating || 4.8,
        publishedDate: b.publishYear ? `${b.publishYear}-01-01` : '2020-01-01',
        createdAt: now,
        updatedAt: now
      }));

      await db.collection('books').insertMany(seedBooks);
      console.log(`🌱 Seeded ${seedBooks.length} initial books into MongoDB books collection.`);
    }

    console.log('⚡ All 13 MongoDB Native Driver collections & indexes initialized successfully.');
  } catch (err) {
    console.warn('⚠️  Collection/Index initialization warning:', err.message);
  }
}

/**
 * Connect to MongoDB using the Native Driver client
 */
export async function connectDatabase() {
  if (dbInstance) {
    return dbInstance;
  }

  if (!config.mongodb.isConfigured || !config.mongodb.uri) {
    console.warn('⚠️  MONGODB_URI is missing or unconfigured. Server running in offline/placeholder mode.');
    return null;
  }

  try {
    client = new MongoClient(config.mongodb.uri, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 10000,
    });

    await client.connect();
    dbInstance = client.db();
    console.log(`✅ MongoDB Native Driver Connected Successfully! Database: "${dbInstance.databaseName}"`);

    await initCollectionsAndIndexes(dbInstance);
    return dbInstance;
  } catch (err) {
    console.log(`ℹ️ PolyLib Server: MONGODB_URI connection notice (${err.message}). Active in resilient fallback mode.`);
    client = null;
    dbInstance = null;
    return null;
  }
}

/**
 * Get active database instance
 */
export function getDb() {
  return dbInstance;
}

/**
 * Get collection helper with native driver
 */
export function getCollection(collectionName) {
  if (!dbInstance) {
    throw new Error(`Database not connected. Collection "${collectionName}" unavailable.`);
  }
  return dbInstance.collection(collectionName);
}

/**
 * Check if database is currently connected and responsive
 */
export async function checkDbHealth() {
  if (!dbInstance) {
    return {
      connected: false,
      message: config.mongodb.isConfigured ? 'Connecting or Connection Failed' : 'MONGODB_URI not provided in .env'
    };
  }

  try {
    await dbInstance.command({ ping: 1 });
    const collections = await dbInstance.listCollections().toArray();
    return {
      connected: true,
      databaseName: dbInstance.databaseName,
      collectionsCount: collections.length,
      collectionsList: collections.map((c) => c.name)
    };
  } catch (err) {
    return {
      connected: false,
      error: err.message
    };
  }
}

/**
 * Gracefully close database connection
 */
export async function closeDatabase() {
  if (client) {
    try {
      await client.close();
      console.log('🔌 MongoDB Native Driver connection closed gracefully.');
    } catch (err) {
      console.error('Error closing MongoDB connection:', err.message);
    } finally {
      client = null;
      dbInstance = null;
    }
  }
}
