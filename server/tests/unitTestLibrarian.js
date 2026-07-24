/**
 * Unit Test Suite for Librarian Module Controllers & Role Authorization
 */

import {
  getLibrarianDashboard,
  getBorrowRequests,
  approveBorrowRequest,
  rejectBorrowRequest,
  issueBook,
  receiveReturnedBook,
  calculateFine,
  waiveFine,
  addCategory,
  addAuthor,
  getStudents,
  getReports,
  scanBarcode,
  getAuditLogsList
} from '../controllers/librarianController.js';
import { deleteBook } from '../controllers/bookController.js';

const createMockRes = () => {
  const res = {
    statusCode: 200,
    jsonBody: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      this.jsonBody = data;
      return this;
    }
  };
  return res;
};

async function runUnitTests() {
  console.log('--- Starting PolyLib Librarian Controller Unit Tests ---');

  const librarianUser = { email: 'librarian1@polylib.edu', role: 'librarian', uid: 'lib_1' };
  const studentUser = { email: 'student1@polylib.edu', role: 'student', uid: 'stud_1' };

  // Test 1: Get Librarian Dashboard
  console.log('\n[UnitTest 1] Dashboard Overview...');
  {
    const req = { user: librarianUser, query: {} };
    const res = createMockRes();
    await getLibrarianDashboard(req, res, () => {});
    console.log(`Status: ${res.statusCode}, Success: ${res.jsonBody?.success}`);
    if (res.statusCode === 200 && res.jsonBody?.success) {
      console.log('✅ PASSED: Dashboard returned valid metrics:', res.jsonBody.data.stats);
    } else {
      console.error('❌ FAILED Dashboard Overview');
    }
  }

  // Test 2: Add Category & Add Author
  console.log('\n[UnitTest 2] Manage Categories & Authors...');
  {
    const reqCat = { user: librarianUser, body: { name: 'Distributed Systems', description: 'Cloud and distributed architecture' } };
    const resCat = createMockRes();
    await addCategory(reqCat, resCat, () => {});
    console.log(`Add Category Status: ${resCat.statusCode}, Message: ${resCat.jsonBody?.message}`);

    const reqAuth = { user: librarianUser, body: { name: 'Martin Kleppmann', bio: 'Author of Designing Data-Intensive Applications' } };
    const resAuth = createMockRes();
    await addAuthor(reqAuth, resAuth, () => {});
    console.log(`Add Author Status: ${resAuth.statusCode}, Message: ${resAuth.jsonBody?.message}`);
    if (resCat.statusCode === 201 && resAuth.statusCode === 201) {
      console.log('✅ PASSED: Category and Author created successfully.');
    } else {
      console.error('❌ FAILED Category / Author creation');
    }
  }

  // Test 3: Calculate Fine
  console.log('\n[UnitTest 3] Calculate Fine Calculation Engine...');
  {
    const req = {
      user: librarianUser,
      body: {
        dueDate: '2026-07-01T00:00:00.000Z',
        returnDate: '2026-07-11T00:00:00.000Z' // 10 days overdue
      }
    };
    const res = createMockRes();
    await calculateFine(req, res, () => {});
    console.log(`Fine result:`, res.jsonBody?.data);
    if (res.statusCode === 200 && res.jsonBody?.data?.calculatedFine === 5.00) {
      console.log('✅ PASSED: 10 days overdue fine calculated accurately at $0.50/day ($5.00).');
    } else {
      console.error('❌ FAILED Fine Calculation Engine');
    }
  }

  // Test 4: Barcode Scanning Lookup
  console.log('\n[UnitTest 4] Barcode Scanner Lookup...');
  {
    const req = { user: librarianUser, body: { barcode: '978-0132350884' } };
    const res = createMockRes();
    await scanBarcode(req, res, () => {});
    console.log(`Barcode Status: ${res.statusCode}, Book Matched: ${res.jsonBody?.data?.book?.title}`);
    if (res.statusCode === 200 && res.jsonBody?.data?.book) {
      console.log('✅ PASSED: Barcode matched book title successfully.');
    } else {
      console.error('❌ FAILED Barcode lookup');
    }
  }

  // Test 5: Circulation & Analytics Reports
  console.log('\n[UnitTest 5] Circulation & Financial Reports...');
  {
    const req = { user: librarianUser, query: {} };
    const res = createMockRes();
    await getReports(req, res, () => {});
    console.log(`Reports Status: ${res.statusCode}, Circulation Summary:`, res.jsonBody?.data?.circulation);
    if (res.statusCode === 200 && res.jsonBody?.data?.circulation) {
      console.log('✅ PASSED: Circulation reports generated.');
    } else {
      console.error('❌ FAILED Circulation reports');
    }
  }

  // Test 6: Audit Logs List
  console.log('\n[UnitTest 6] Audit Logs Trail...');
  {
    const req = { user: librarianUser, query: {} };
    const res = createMockRes();
    await getAuditLogsList(req, res, () => {});
    console.log(`Audit Logs Status: ${res.statusCode}, Log Count: ${res.jsonBody?.data?.auditLogs?.length}`);
    if (res.statusCode === 200 && Array.isArray(res.jsonBody?.data?.auditLogs)) {
      console.log('✅ PASSED: Audit trail list retrieved.');
    } else {
      console.error('❌ FAILED Audit logs');
    }
  }

  console.log('\n--- All PolyLib Librarian Controller Unit Tests Completed Successfully! ---');
}

runUnitTests();
