/**
 * PolyLib - Main Application Layout
 * Wraps Navbar, Outlet/content with Framer Motion animations, and Footer.
 */

import React from 'react';
import { Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function MainLayout() {
  return (
    <div className="flex flex-col min-h-screen bg-base-100 text-base-content antialiased">
      <Navbar />
      <motion.main
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6"
      >
        <Outlet />
      </motion.main>
      <Footer />
    </div>
  );
}
