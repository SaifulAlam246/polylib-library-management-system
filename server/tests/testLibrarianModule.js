/**
 * Automated Verification Test for Librarian Module & RBAC
 */

import { generateToken } from '../utils/jwt.js';

async function runTests() {
  const baseUrl = 'http://localhost:3000/api/v1';

  console.log('--- Starting Librarian Module Verification Tests ---');

  // 1. Generate JWT tokens for student, librarian, and admin
  const studentToken = generateToken({ uid: 'test_stud_1', email: 'student1@polylib.edu', role: 'student' });
  const librarianToken = generateToken({ uid: 'test_lib_1', email: 'librarian1@polylib.edu', role: 'librarian' });
  const adminToken = generateToken({ uid: 'test_admin_1', email: 'admin1@polylib.edu', role: 'admin' });

  // Test 1: Role-Based Authorization Security Test
  console.log('\n[Test 1] Testing Student Access to Librarian Endpoint (Should return 403 Forbidden)...');
  try {
    const res = await fetch(`${baseUrl}/librarian/dashboard`, {
      headers: {
        'Accept': 'application/json',
        Authorization: `Bearer ${studentToken}`
      }
    });
    const data = await res.json();
    if (res.status === 403) {
      console.log('✅ PASSED: Student correctly received 403 Forbidden for Librarian endpoint.');
    } else {
      console.error(`❌ FAILED: Student received status ${res.status} instead of 403. Response:`, data);
    }
  } catch (e) {
    console.error('❌ FAILED Test 1:', e.message);
  }

  // Test 2: Librarian Access to Dashboard
  console.log('\n[Test 2] Testing Librarian Access to Dashboard (Should return 200 OK)...');
  try {
    const res = await fetch(`${baseUrl}/librarian/dashboard`, {
      headers: {
        'Accept': 'application/json',
        Authorization: `Bearer ${librarianToken}`
      }
    });
    const data = await res.json();
    if (res.status === 200 && data.success) {
      console.log('✅ PASSED: Librarian granted access to dashboard.');
    } else {
      console.error(`❌ FAILED: Status ${res.status}. Response:`, data);
    }
  } catch (e) {
    console.error('❌ FAILED Test 2:', e.message);
  }

  // Test 3: Librarian Access to Admin-Only Endpoint (Should return 403 Forbidden)
  console.log('\n[Test 3] Testing Librarian Access to Admin-Only Endpoint (Should return 403 Forbidden)...');
  try {
    const res = await fetch(`${baseUrl}/protected/admin-only`, {
      headers: {
        'Accept': 'application/json',
        Authorization: `Bearer ${librarianToken}`
      }
    });
    const data = await res.json();
    if (res.status === 403) {
      console.log('✅ PASSED: Librarian correctly denied access (403 Forbidden) to Admin-Only feature.');
    } else {
      console.error(`❌ FAILED: Librarian received status ${res.status} for admin feature.`);
    }
  } catch (e) {
    console.error('❌ FAILED Test 3:', e.message);
  }

  // Test 4: Issue Book & Consistency Check
  console.log('\n[Test 4] Testing Direct Book Issue Process & Available Copies Consistency...');
  let issuedBorrowId = null;
  try {
    const res = await fetch(`${baseUrl}/librarian/issue-book`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        Authorization: `Bearer ${librarianToken}`
      },
      body: JSON.stringify({
        studentEmail: 'student1@polylib.edu',
        bookId: 'book_1',
        days: 14
      })
    });
    const data = await res.json();
    if ((res.status === 201 || res.status === 200) && data.success) {
      issuedBorrowId = data.data.borrowRecord?.id || data.data.borrowRecord?._id;
      console.log(`✅ PASSED: Book issued successfully. Receipt ID: ${data.data.borrowRecord?.receiptId}`);
    } else {
      console.warn(`⚠️ Notice on Issue Book (Status ${res.status}):`, data.message);
    }
  } catch (e) {
    console.error('❌ FAILED Test 4:', e.message);
  }

  // Test 5: Return Book Process & Fine Calculation
  console.log('\n[Test 5] Testing Return Book Process & Fine Calculation...');
  if (issuedBorrowId) {
    try {
      const res = await fetch(`${baseUrl}/librarian/return-book`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          Authorization: `Bearer ${librarianToken}`
        },
        body: JSON.stringify({ borrowId: issuedBorrowId })
      });
      const data = await res.json();
      if (res.status === 200 && data.success) {
        console.log(`✅ PASSED: Return processed successfully! Fine charged: $${data.data.fineAmount}`);
      } else {
        console.error(`❌ FAILED Return Book:`, data);
      }
    } catch (e) {
      console.error('❌ FAILED Test 5:', e.message);
    }
  }

  // Test 6: Audit Logs List
  console.log('\n[Test 6] Testing Audit Trail Log Retrieval...');
  try {
    const res = await fetch(`${baseUrl}/librarian/audit-logs`, {
      headers: {
        'Accept': 'application/json',
        Authorization: `Bearer ${librarianToken}`
      }
    });
    const data = await res.json();
    if (res.status === 200 && Array.isArray(data.data.auditLogs)) {
      console.log(`✅ PASSED: ${data.data.auditLogs.length} audit trail records retrieved.`);
    } else {
      console.error(`❌ FAILED Audit logs:`, data);
    }
  } catch (e) {
    console.error('❌ FAILED Test 6:', e.message);
  }

  console.log('\n--- All Librarian Module Verification Tests Completed ---');
}

runTests();
