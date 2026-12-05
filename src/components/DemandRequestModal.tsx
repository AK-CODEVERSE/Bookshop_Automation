import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useStore } from '../context/StoreContext';
import { CustomerDemand } from '../types';
import { DEMO_USERS } from '../data/initialData';
import { X, BookPlus, Send } from 'lucide-react';

interface DemandRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  prefillTitle?: string;
  prefillAuthor?: string;
  prefillIsbn?: string;
}

export const DemandRequestModal: React.FC<DemandRequestModalProps> = ({
  isOpen,
  onClose,
  prefillTitle = '',
  prefillAuthor = '',
  prefillIsbn = ''
}) => {
  const { currentUser, addCustomerDemand, showToast } = useStore();

  const [bookTitle, setBookTitle] = useState(prefillTitle);
  const [bookAuthor, setBookAuthor] = useState(prefillAuthor);
  const [isbn, setIsbn] = useState(prefillIsbn);
  const [urgency, setUrgency] = useState<CustomerDemand['urgency']>('Standard');
  const [notes, setNotes] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookTitle.trim() || !bookAuthor.trim()) {
      showToast('Please provide both book title and author.');
      return;
    }

    const patron = currentUser || DEMO_USERS.customer;

    addCustomerDemand({
      customerId: patron.id,
      customerName: patron.name,
      customerEmail: patron.email,
      customerPhone: patron.phone,
      bookTitle: bookTitle.trim(),
      bookAuthor: bookAuthor.trim(),
      isbn: isbn.trim() || undefined,
      urgency,
      notes: notes.trim() || undefined
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto transition-colors">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ duration: 0.2 }}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative text-slate-900 dark:text-slate-100 my-8 space-y-5"
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400/15 dark:bg-amber-400/10 text-amber-800 dark:text-amber-400 text-[10px] font-mono border border-amber-400/30 dark:border-amber-400/20 font-bold">
            <BookPlus className="w-3 h-3 text-amber-600 dark:text-amber-400" />
            <span>Demand Procurement Network</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-serif font-black text-slate-900 dark:text-white">
            Request an Out-of-Stock Edition
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Your request directly notifies our bookstore curators and authorized university distributors
            to schedule a replenishment batch.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-[11px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-1 font-semibold">
              Book Title *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Cosmos: A Personal Voyage"
              value={bookTitle}
              onChange={(e) => setBookTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:border-amber-500 dark:focus:border-amber-400 outline-none shadow-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-1 font-semibold">
                Author *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Carl Sagan"
                value={bookAuthor}
                onChange={(e) => setBookAuthor(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:border-amber-500 dark:focus:border-amber-400 outline-none shadow-sm"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-1 font-semibold">
                ISBN (Optional)
              </label>
              <input
                type="text"
                placeholder="978-0345539434"
                value={isbn}
                onChange={(e) => setIsbn(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 font-mono focus:border-amber-500 dark:focus:border-amber-400 outline-none shadow-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-1 font-semibold">
              Urgency Level
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['Standard', 'Urgent Priority', 'Collector Edition'] as const).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setUrgency(level)}
                  className={`py-2 px-2 rounded-xl text-center font-semibold text-[11px] border transition-all cursor-pointer ${
                    urgency === level
                      ? 'bg-amber-400 text-slate-950 font-bold border-amber-400 shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-amber-400/40'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-1 font-semibold">
              Special Instructions / Edition Notes
            </label>
            <textarea
              rows={3}
              placeholder="e.g. Looking for illustrated hardcover, or needed for syllabus by next week..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:border-amber-500 dark:focus:border-amber-400 outline-none resize-none shadow-sm"
            />
          </div>

          {/* Patron ID notice */}
          <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-850 flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400 font-mono shadow-sm">
            <span>Linked Patron ID:</span>
            <span className="text-amber-700 dark:text-amber-400 font-bold">
              {currentUser?.id || DEMO_USERS.customer.id}
            </span>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-amber-400/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>Submit Customer Demand to Store Network</span>
          </button>
        </form>
      </motion.div>
    </div>
  );
};
