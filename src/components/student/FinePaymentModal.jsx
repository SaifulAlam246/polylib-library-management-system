/**
 * PolyLib - Dummy Fine Payment Modal
 * Allows students to inspect overdue fine breakdown and pay using a dummy payment gateway
 * (Credit Card, Bkash, PayPal, Student Card).
 */

import React, { useState } from 'react';
import { X, CreditCard, DollarSign, CheckCircle2, ShieldCheck, AlertCircle, Wallet } from 'lucide-react';
import Button from '../ui/Button';

export default function FinePaymentModal({ isOpen, onClose, fineAmount, borrowId, onSuccess }) {
  const [paymentMethod, setPaymentMethod] = useState('Credit Card');
  const [cardName, setCardName] = useState('John Student');
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState(null);

  if (!isOpen) return null;

  const handlePay = async (e) => {
    e.preventDefault();
    setIsProcessing(true);
    setError(null);

    try {
      await onSuccess(borrowId, paymentMethod);
      onClose();
    } catch (err) {
      setError(err.message || 'Payment processing failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
      <div className="bg-base-100 rounded-2xl max-w-md w-full border border-base-300 shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in duration-200">
        <div className="flex items-center justify-between p-5 border-b border-base-200 bg-base-200/50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-error/10 text-error rounded-xl">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm">Library Fine Payment</h3>
              <p className="text-xs text-base-content/60">Dummy Payment Gateway Demo</p>
            </div>
          </div>
          <button onClick={onClose} className="btn btn-xs btn-circle btn-ghost">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handlePay} className="p-6 space-y-4 text-xs">
          {error && (
            <div className="p-3 bg-error/10 text-error border border-error/20 rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Amount Due Box */}
          <div className="p-4 bg-error/10 border border-error/20 rounded-xl text-center space-y-1">
            <span className="text-xs text-error font-bold uppercase tracking-wider">Total Fine Outstanding</span>
            <div className="text-3xl font-black text-error">${Number(fineAmount || 0).toFixed(2)}</div>
            <p className="text-[11px] text-base-content/60">Calculated for overdue book loan period ($0.50/day)</p>
          </div>

          {/* Select Payment Method */}
          <div className="space-y-2">
            <label className="font-bold text-xs">Select Payment Method</label>
            <div className="grid grid-cols-2 gap-2">
              {['Credit Card', 'Bkash / Mobile Money', 'Student Card Balance', 'PayPal'].map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setPaymentMethod(method)}
                  className={`p-3 rounded-xl border text-left flex items-center gap-2 transition-all ${
                    paymentMethod === method
                      ? 'border-primary bg-primary/10 text-primary font-bold shadow-sm'
                      : 'border-base-200 hover:bg-base-200/50 text-base-content/70'
                  }`}
                >
                  <CreditCard className="w-4 h-4 shrink-0" />
                  <span className="text-[11px] truncate">{method}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Dummy Card Input Details */}
          <div className="space-y-3 pt-2">
            <div className="form-control">
              <label className="label label-text font-bold text-[11px]">Cardholder / Account Name</label>
              <input
                type="text"
                value={cardName}
                onChange={(e) => setCardName(e.target.value)}
                required
                className="input input-sm input-bordered rounded-xl text-xs"
              />
            </div>

            <div className="form-control">
              <label className="label label-text font-bold text-[11px]">Card Number / Account ID</label>
              <input
                type="text"
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
                required
                className="input input-sm input-bordered rounded-xl text-xs font-mono"
              />
            </div>
          </div>

          <div className="p-3 bg-base-200/50 rounded-xl flex items-center gap-2 text-[11px] text-base-content/70 border border-base-200">
            <ShieldCheck className="w-4 h-4 text-success shrink-0" />
            <span>Dummy payment simulator. No actual charges will be incurred.</span>
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-base-200">
            <Button size="sm" variant="ghost" type="button" onClick={onClose}>
              Cancel
            </Button>
            <Button size="sm" variant="primary" type="submit" isLoading={isProcessing}>
              Pay ${Number(fineAmount || 0).toFixed(2)} Now
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
