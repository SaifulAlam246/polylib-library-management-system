/**
 * PolyLib - Toast Notification Component
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';

export default function ToastNotification({
  message,
  type = 'success', // 'success' | 'error' | 'warning' | 'info'
  isVisible,
  onClose,
  duration = 4000
}) {
  useEffect(() => {
    if (isVisible && duration > 0) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [isVisible, duration, onClose]);

  const configMap = {
    success: {
      bg: 'bg-success text-success-content',
      icon: <CheckCircle2 className="w-5 h-5" />
    },
    error: {
      bg: 'bg-error text-error-content',
      icon: <AlertCircle className="w-5 h-5" />
    },
    warning: {
      bg: 'bg-warning text-warning-content',
      icon: <AlertTriangle className="w-5 h-5" />
    },
    info: {
      bg: 'bg-info text-info-content',
      icon: <Info className="w-5 h-5" />
    }
  };

  const currentConfig = configMap[type] || configMap.info;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          className="fixed bottom-6 right-6 z-50 max-w-sm"
        >
          <div className={`alert ${currentConfig.bg} shadow-xl flex items-center justify-between p-4 rounded-xl font-medium text-xs sm:text-sm`}>
            <div className="flex items-center gap-3">
              {currentConfig.icon}
              <span>{message}</span>
            </div>
            <button
              onClick={onClose}
              className="btn btn-xs btn-ghost btn-circle opacity-80 hover:opacity-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
