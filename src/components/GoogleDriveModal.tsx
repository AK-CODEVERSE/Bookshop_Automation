import React from 'react';
import { motion } from 'motion/react';
import { X, Cloud } from 'lucide-react';
import { GoogleDriveWorkspace } from './GoogleDriveWorkspace';

interface GoogleDriveModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GoogleDriveModal: React.FC<GoogleDriveModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto transition-colors">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 15 }}
        transition={{ duration: 0.2 }}
        className="bg-[#faf8f5] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-4xl w-full p-6 sm:p-8 shadow-2xl relative text-slate-900 dark:text-slate-100 my-8 space-y-5 max-h-[90vh] overflow-y-auto"
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-1 pr-10">
          <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 font-mono text-[10px] uppercase tracking-widest font-bold">
            <Cloud className="w-3.5 h-3.5" />
            <span>Google Drive Cloud Integration</span>
          </div>
          <h2 className="text-2xl font-serif font-black text-slate-900 dark:text-white">
            Alexandria Drive Archive &amp; File Manager
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Browse Drive files, back up store catalogs &amp; ledgers, and manage archived records securely with your Google account.
          </p>
        </div>

        <GoogleDriveWorkspace />
      </motion.div>
    </div>
  );
};
