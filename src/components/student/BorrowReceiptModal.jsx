/**
 * PolyLib - Borrow Receipt PDF / Printable Modal
 * Generates an official library loan transaction receipt with QR code visual,
 * transaction details, due dates, terms, and a print/download trigger.
 */

import React from 'react';
import { X, Printer, Download, BookOpen, CheckCircle, Calendar, ShieldCheck, QrCode } from 'lucide-react';
import Button from '../ui/Button';

export default function BorrowReceiptModal({ isOpen, onClose, borrowRecord }) {
  if (!isOpen || !borrowRecord) return null;

  const handlePrint = () => {
    window.print();
  };

  const receiptId = borrowRecord.receiptId || `RCPT-${borrowRecord.id || Date.now()}`;
  const borrowDateStr = borrowRecord.borrowDate ? new Date(borrowRecord.borrowDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A';
  const dueDateStr = borrowRecord.dueDate ? new Date(borrowRecord.dueDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
      <div className="bg-base-100 rounded-2xl max-w-lg w-full border border-base-300 shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in duration-200 print:shadow-none print:border-none print:max-w-none">
        {/* Modal Top Bar (Hidden during Print) */}
        <div className="flex items-center justify-between p-4 border-b border-base-200 bg-base-200/50 print:hidden">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-primary" />
            <h3 className="font-bold text-sm">Borrow Receipt PDF / Print</h3>
          </div>
          <div className="flex items-center gap-2">
            <Button size="xs" variant="outline" icon={Printer} onClick={handlePrint}>
              Print / Save PDF
            </Button>
            <button onClick={onClose} className="btn btn-xs btn-circle btn-ghost">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Receipt Content Area */}
        <div className="p-6 space-y-6 bg-white text-slate-800 rounded-b-2xl font-sans" id="receipt-print-area">
          {/* Header */}
          <div className="flex justify-between items-start border-b border-slate-200 pb-4">
            <div>
              <div className="flex items-center gap-2 text-indigo-600 font-black text-lg">
                <BookOpen className="w-6 h-6" /> PolyLib System
              </div>
              <p className="text-xs text-slate-500">Central Polytechnic Library Circulation</p>
              <p className="text-[11px] text-slate-400">Dhaka Polytechnic Institute Campus</p>
            </div>
            <div className="text-right">
              <span className="inline-block px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-full text-[11px] font-bold">
                LOAN APPROVED
              </span>
              <p className="text-xs font-mono font-bold text-slate-700 mt-1">{receiptId}</p>
            </div>
          </div>

          {/* Member & Loan Details */}
          <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 p-3.5 rounded-xl border border-slate-200">
            <div>
              <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Student Member</span>
              <p className="font-bold text-slate-800">{borrowRecord.userName || 'Student User'}</p>
              <p className="text-[11px] text-slate-500">{borrowRecord.userEmail}</p>
            </div>
            <div className="text-right">
              <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Issue Date</span>
              <p className="font-bold text-slate-800">{borrowDateStr}</p>
              <p className="text-[11px] text-indigo-600 font-semibold">Standard 14-Day Loan</p>
            </div>
          </div>

          {/* Book Details */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Borrowed Item</h4>
            <div className="flex gap-4 items-center bg-slate-50 p-3 rounded-xl border border-slate-200">
              {borrowRecord.bookCoverImage && (
                <img
                  src={borrowRecord.bookCoverImage}
                  alt={borrowRecord.bookTitle}
                  className="w-14 h-18 object-cover rounded-md shadow"
                />
              )}
              <div className="space-y-1 text-xs">
                <h5 className="font-bold text-slate-900 text-sm">{borrowRecord.bookTitle}</h5>
                <p className="text-slate-600">Author: {borrowRecord.bookAuthor || 'Academic Author'}</p>
                <p className="text-slate-400 font-mono text-[11px]">ISBN: {borrowRecord.bookIsbn || 'N/A'}</p>
              </div>
            </div>
          </div>

          {/* Return Due Date Alert */}
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-between text-amber-900">
            <div className="flex items-center gap-3">
              <Calendar className="w-5 h-5 text-amber-600 shrink-0" />
              <div>
                <p className="text-[10px] uppercase font-bold text-amber-700">Scheduled Return Due Date</p>
                <p className="text-sm font-black">{dueDateStr}</p>
              </div>
            </div>
            <span className="text-[11px] bg-amber-200/80 px-2.5 py-1 rounded-md font-bold">
              Late Fee: $0.50/day
            </span>
          </div>

          {/* Verification Footer & QR Code Placeholder */}
          <div className="flex items-center justify-between border-t border-slate-200 pt-4 text-[11px] text-slate-500">
            <div className="space-y-1">
              <div className="flex items-center gap-1 text-emerald-600 font-bold">
                <ShieldCheck className="w-4 h-4" /> Digitally Verified Transaction
              </div>
              <p className="text-[10px]">Present this receipt or digital ID at library security desk.</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-slate-200 rounded p-1 mx-auto flex items-center justify-center">
                <QrCode className="w-10 h-10 text-slate-700" />
              </div>
              <span className="text-[9px] font-mono text-slate-400">VERIFIED</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
