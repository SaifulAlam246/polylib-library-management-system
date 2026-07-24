/**
 * PolyLib - Audit Logger Utility
 * Records important security, catalog, and borrowing actions to the `audit_logs` collection.
 */

import { getCollection, getDb } from '../config/database.js';

const inMemoryAuditLogs = [];

/**
 * Log an audit trail entry
 * @param {Object} params
 * @param {string} params.userEmail
 * @param {string} params.userRole
 * @param {string} params.action - e.g. "ISSUE_BOOK", "RETURN_BOOK", "APPROVE_BORROW", "REJECT_BORROW", "CREATE_BOOK", "UPDATE_BOOK", "DELETE_BOOK", "WAIVE_FINE"
 * @param {string} [params.targetId]
 * @param {string|Object} [params.details]
 * @param {string} [params.ip]
 */
export async function logAuditAction({
  userEmail,
  userRole = 'librarian',
  action,
  targetId = '',
  details = '',
  ip = '127.0.0.1'
}) {
  const timestamp = new Date();
  const entry = {
    userEmail: userEmail ? userEmail.toLowerCase().trim() : 'system@polylib.edu',
    userRole: userRole || 'librarian',
    action: action ? action.toUpperCase() : 'GENERAL_ACTION',
    targetId: targetId ? targetId.toString() : '',
    details: typeof details === 'object' ? JSON.stringify(details) : String(details),
    ip: ip || '127.0.0.1',
    createdAt: timestamp
  };

  const db = getDb();
  if (db) {
    try {
      const auditColl = getCollection('audit_logs');
      const res = await auditColl.insertOne(entry);
      entry._id = res.insertedId.toString();
      entry.id = res.insertedId.toString();
    } catch (err) {
      console.warn('Failed to insert audit log to MongoDB, saving to memory fallback:', err.message);
      entry.id = `audit_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      inMemoryAuditLogs.unshift(entry);
    }
  } else {
    entry.id = `audit_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    inMemoryAuditLogs.unshift(entry);
  }

  return entry;
}

/**
 * Get recent audit logs
 */
export async function getAuditLogs(limit = 50) {
  const db = getDb();
  if (db) {
    try {
      const auditColl = getCollection('audit_logs');
      const logs = await auditColl.find({})
        .sort({ createdAt: -1 })
        .limit(limit)
        .toArray();
      return logs.map((l) => ({
        ...l,
        id: l._id ? l._id.toString() : l.id
      }));
    } catch (err) {
      return inMemoryAuditLogs.slice(0, limit);
    }
  }
  return inMemoryAuditLogs.slice(0, limit);
}
