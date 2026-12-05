import React from 'react';
import { motion } from 'motion/react';
import { useStore } from '../context/StoreContext';
import { Star, MessageSquare, CheckCircle2, BookOpen, PenLine } from 'lucide-react';

interface ReviewsSectionProps {
  onOpenPortal: () => void;
}

export const ReviewsSection: React.FC<ReviewsSectionProps> = ({ onOpenPortal }) => {
  const { reviews } = useStore();

  return (
    <section id="reviews" className="py-20 bg-amber-50/10 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-850 relative transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/15 dark:bg-amber-400/10 text-amber-800 dark:text-amber-400 text-xs font-mono border border-amber-400/30 dark:border-amber-400/20 font-medium shadow-sm">
              <MessageSquare className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>Verified Patron Feedback</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-serif font-black text-slate-900 dark:text-white">
              Reader Reflections &amp; Reviews
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm max-w-xl">
              Authentic perspectives from our community of booklovers, scholars, and lifelong collectors.
            </p>
          </div>

          <button
            onClick={onOpenPortal}
            className="px-5 py-2.5 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-850 text-amber-700 dark:text-amber-400 border border-slate-200 dark:border-amber-400/30 font-bold text-xs rounded-xl transition-all flex items-center gap-2 self-start md:self-auto cursor-pointer shadow-sm"
          >
            <PenLine className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span>Leave a Reader Review</span>
          </button>
        </div>

        {/* Reviews Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {reviews.map((rev, idx) => (
            <motion.div
              key={rev.id}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.3, delay: idx * 0.1 }}
              className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between space-y-4 hover:border-amber-400/40 dark:hover:border-slate-700 transition-colors shadow-sm dark:shadow-none"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-amber-500 dark:text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < rev.rating ? 'fill-amber-400' : 'text-slate-300 dark:text-slate-700'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500">{rev.createdAt}</span>
                </div>

                {rev.bookTitle && (
                  <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-950 text-slate-700 dark:text-slate-300 text-[11px] font-mono border border-slate-200 dark:border-slate-800">
                    <BookOpen className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                    <span className="truncate max-w-[200px]">{rev.bookTitle}</span>
                  </div>
                )}

                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed italic">
                  "{rev.comment}"
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-850 flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-slate-900 dark:text-white">{rev.customerName}</div>
                  <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500">ID: {rev.customerId}</span>
                </div>

                {rev.verifiedPurchase && (
                  <span className="flex items-center gap-1 text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-medium">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Verified Reader</span>
                  </span>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
