import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Book, UserRole } from '../types';
import { useStore } from '../context/StoreContext';
import {
  X,
  ShoppingBag,
  Star,
  BookOpen,
  AlertCircle,
  Plus,
  Minus,
  Zap,
  ShieldCheck,
  Truck,
  MapPin,
  Coins,
  UserCheck,
  Sparkles
} from 'lucide-react';

interface BookPreviewModalProps {
  book: Book | null;
  onClose: () => void;
  onOpenDemandModal: (title: string, author: string, isbn: string) => void;
  onAddToCart?: (book: Book, quantity: number) => void;
  onBuyNow?: (book: Book, quantity: number) => void;
  onOpenAuth?: (role: UserRole, mode: 'login' | 'signup') => void;
}

export const BookPreviewModal: React.FC<BookPreviewModalProps> = ({
  book,
  onClose,
  onOpenDemandModal,
  onAddToCart,
  onBuyNow,
  onOpenAuth
}) => {
  const { addToCart, showToast, currentUser } = useStore();
  const [selectedQty, setSelectedQty] = useState(1);

  useEffect(() => {
    setSelectedQty(1);
  }, [book]);

  if (!book) return null;

  const isOutOfStock = book.stock <= 0;
  const isLowStock = book.stock > 0 && book.stock <= 3;
  const itemTotal = Number((book.price * selectedQty).toFixed(2));
  const memberCreditsEarned = Number((itemTotal * 0.05).toFixed(2));

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto transition-colors">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ duration: 0.2 }}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl relative text-slate-900 dark:text-slate-100 my-8 space-y-6"
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Top Book Header & Availability Telemetry */}
        <div className="flex flex-col sm:flex-row gap-5 items-start">
          <img
            src={book.cover}
            alt={book.title}
            className="w-28 sm:w-32 h-40 sm:h-48 object-cover rounded-xl border border-slate-200 dark:border-slate-800 shadow-xl shrink-0 mx-auto sm:mx-0"
          />
          <div className="space-y-1.5 flex-1 min-w-0 pr-6">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-mono text-amber-700 dark:text-amber-400 font-bold uppercase tracking-wider">
                {book.genre} · {book.format}
              </span>
              <span
                className={`text-[10px] font-mono px-2 py-0.5 rounded-full border font-bold ${
                  isOutOfStock
                    ? 'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20'
                    : isLowStock
                    ? 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20'
                    : 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20'
                }`}
              >
                {isOutOfStock
                  ? '● Out of Stock'
                  : isLowStock
                  ? `● Low Stock (${book.stock} left)`
                  : `● ${book.stock} Available In Store`}
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-serif font-black text-slate-900 dark:text-white leading-snug">
              {book.title}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">by {book.author}</p>

            <div className="flex items-center gap-3 pt-1 text-xs">
              <div className="flex items-center gap-1 text-amber-500 dark:text-amber-400">
                <Star className="w-3.5 h-3.5 fill-amber-400" />
                <span className="font-bold text-slate-900 dark:text-slate-100">{book.rating.toFixed(1)}</span>
                <span className="text-slate-500 dark:text-slate-400">({book.reviewCount} verified reader reviews)</span>
              </div>
            </div>

            {/* Price & Member Credits calculation */}
            <div className="pt-2 flex items-baseline gap-3 flex-wrap">
              <span className="text-2xl sm:text-3xl font-serif font-black text-amber-600 dark:text-amber-400">
                ₹{book.price.toFixed(2)}
              </span>
              {book.originalPrice && (
                <span className="text-sm text-slate-400 line-through">
                  ₹{book.originalPrice.toFixed(2)}
                </span>
              )}
              <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400 font-semibold bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
                +₹{memberCreditsEarned.toFixed(2)} Member Credits
              </span>
            </div>
          </div>
        </div>

        {/* Excerpt Reader Box */}
        <div className="p-4 sm:p-5 rounded-2xl bg-amber-50/60 dark:bg-slate-950 border border-amber-200/80 dark:border-slate-850 space-y-2 shadow-sm">
          <div className="flex items-center gap-1.5 text-xs font-mono text-amber-800 dark:text-amber-400 uppercase tracking-wider font-bold">
            <BookOpen className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>Sample Chapter Excerpt</span>
          </div>
          <p className="font-serif italic text-sm text-slate-800 dark:text-slate-200 leading-relaxed border-l-2 border-amber-500/70 dark:border-amber-400/60 pl-4 py-1">
            {book.sampleExcerpt}
          </p>
        </div>

        {/* Editorial Synopsis */}
        <div className="space-y-1.5">
          <h4 className="text-xs font-mono uppercase text-slate-500 dark:text-slate-400 font-semibold">
            Editorial Synopsis &amp; Book Details
          </h4>
          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
            {book.synopsis}
          </p>
        </div>

        {/* Technical Specification Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800 text-[11px] font-mono text-slate-500 dark:text-slate-400">
          <div>
            <span className="block text-slate-400 dark:text-slate-500">ISBN</span>
            <span className="text-slate-800 dark:text-slate-200 font-medium">{book.isbn}</span>
          </div>
          <div>
            <span className="block text-slate-400 dark:text-slate-500">Publisher</span>
            <span className="text-slate-800 dark:text-slate-200 font-medium truncate block">{book.publisher}</span>
          </div>
          <div>
            <span className="block text-slate-400 dark:text-slate-500">Physical Shelf</span>
            <span className="text-amber-700 dark:text-amber-400 font-semibold">{book.shelfLocation}</span>
          </div>
          <div>
            <span className="block text-slate-400 dark:text-slate-500">In-Store Stock</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-bold">{book.stock} Units</span>
          </div>
        </div>

        {/* Quantity Selection & Purchase Actions */}
        <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-3">
          {isOutOfStock ? (
            <button
              onClick={() => {
                onClose();
                onOpenDemandModal(book.title, book.author, book.isbn);
              }}
              className="w-full py-3 bg-amber-50 dark:bg-slate-800 hover:bg-amber-100 dark:hover:bg-slate-750 text-amber-800 dark:text-amber-400 font-bold text-xs rounded-xl border border-amber-300 dark:border-amber-400/40 transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
            >
              <AlertCircle className="w-4 h-4" />
              <span>Book is Out of Stock · Place Customer Demand Request</span>
            </button>
          ) : (
            <div className="space-y-3">
              {/* Quantity bar & subtotal */}
              <div className="flex items-center justify-between p-2.5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-slate-500">Copies to purchase:</span>
                  <div className="flex items-center bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => setSelectedQty((q) => Math.max(1, q - 1))}
                      disabled={selectedQty <= 1}
                      className="p-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white disabled:opacity-40 cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-8 text-center font-mono font-bold text-slate-900 dark:text-white">
                      {selectedQty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedQty((q) => Math.min(book.stock, q + 1))}
                      disabled={selectedQty >= book.stock}
                      className="p-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white disabled:opacity-40 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[11px] text-slate-500 block font-mono">Calculated Total</span>
                  <span className="text-base font-serif font-black text-slate-900 dark:text-white">
                    ₹{itemTotal.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Customer ID & Account Status Banner */}
              <div className="p-3.5 rounded-2xl border text-xs">
                {currentUser && currentUser.role === 'customer' ? (
                  <div className="flex items-center justify-between bg-amber-50/60 dark:bg-amber-400/5 -m-3.5 p-3 rounded-2xl border border-amber-300/40 dark:border-amber-400/20">
                    <div className="flex items-center gap-2.5">
                      <UserCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <div>
                        <span className="text-slate-900 dark:text-white font-bold block text-xs">
                          Linked to Patron ID: <span className="font-mono text-amber-700 dark:text-amber-400">{currentUser.id}</span>
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono">
                          {currentUser.name} · Available Balance: ₹{currentUser.membershipCredits.toFixed(2)}
                        </span>
                      </div>
                    </div>
                    {onOpenAuth && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenAuth('customer', 'login');
                        }}
                        className="text-amber-700 dark:text-amber-400 hover:underline font-mono text-[11px] font-semibold cursor-pointer shrink-0"
                      >
                        Switch ID
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-amber-500/10 -m-3.5 p-3 rounded-2xl border border-amber-400/30">
                    <div>
                      <span className="text-amber-800 dark:text-amber-300 font-bold block text-xs flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                        <span>No Customer ID Linked Yet</span>
                      </span>
                      <span className="text-[11px] text-slate-600 dark:text-slate-400 block mt-0.5">
                        Sign in or register with email to earn +₹{memberCreditsEarned.toFixed(2)} credits and track this order.
                      </span>
                    </div>
                    {onOpenAuth && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenAuth('customer', 'signup');
                        }}
                        className="px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-[11px] rounded-xl transition-colors cursor-pointer self-start sm:self-center shadow-sm whitespace-nowrap"
                      >
                        Get Customer ID
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Order Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  onClick={() => {
                    if (onAddToCart) {
                      onAddToCart(book, selectedQty);
                    } else {
                      addToCart(book, selectedQty);
                    }
                    onClose();
                  }}
                  className="py-3 px-4 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-900 dark:text-slate-100 font-bold text-xs rounded-xl border border-slate-200 dark:border-slate-700 transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                  title="Add to cart linked to Customer ID"
                >
                  <ShoppingBag className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  <span>Add {selectedQty} to Cart</span>
                </button>

                <button
                  onClick={() => {
                    if (onBuyNow) {
                      onBuyNow(book, selectedQty);
                    } else {
                      addToCart(book, selectedQty);
                    }
                    onClose();
                  }}
                  className="py-3 px-4 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-amber-400/20 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  title="Instant checkout with Customer ID"
                >
                  <Zap className="w-4 h-4 fill-slate-950" />
                  <span>Buy Now &amp; Pay (₹{itemTotal.toFixed(2)})</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
