import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { useStore } from '../context/StoreContext';
import { Book, UserRole } from '../types';
import {
  Search,
  SlidersHorizontal,
  ShoppingBag,
  BookOpen,
  Star,
  AlertCircle,
  Sparkles,
  CheckCircle2,
  X,
  Plus,
  Minus,
  Zap,
  Info,
  Layers,
  Tag,
  UserCheck
} from 'lucide-react';

interface BookCatalogSectionProps {
  onOpenPreview: (book: Book) => void;
  onOpenDemandModal: (prefillTitle?: string, prefillAuthor?: string, prefillIsbn?: string) => void;
  onAddToCart?: (book: Book, quantity: number) => void;
  onBuyNow?: (book: Book, quantity: number) => void;
  onOpenAuth?: (role: UserRole, mode: 'login' | 'signup') => void;
}

export const BookCatalogSection: React.FC<BookCatalogSectionProps> = ({
  onOpenPreview,
  onOpenDemandModal,
  onAddToCart,
  onBuyNow,
  onOpenAuth
}) => {
  const { books, addToCart, showToast, currentUser } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<string>('All');
  const [availabilityFilter, setAvailabilityFilter] = useState<'all' | 'in_stock' | 'low_stock' | 'out_of_stock'>('all');
  const [priceFilter, setPriceFilter] = useState<'all' | 'under500' | '500to1000' | 'above1000'>('all');
  const [sortBy, setSortBy] = useState<'bestseller' | 'rating' | 'price_low' | 'price_high' | 'stock'>('bestseller');
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  const genres = [
    'All',
    'Fiction',
    'Philosophy',
    'Science & Tech',
    'History & Biography',
    'Poetry & Art',
    'Classics'
  ];

  const handleQuantityChange = (bookId: string, currentVal: number, delta: number, maxStock: number) => {
    const nextVal = Math.max(1, Math.min(maxStock > 0 ? maxStock : 1, currentVal + delta));
    setQuantities((prev) => ({ ...prev, [bookId]: nextVal }));
  };

  const getBookQuantity = (bookId: string): number => {
    return quantities[bookId] || 1;
  };

  const filteredBooks = useMemo(() => {
    return books
      .filter((book) => {
        // Genre filter
        const matchesGenre = selectedGenre === 'All' || book.genre === selectedGenre;

        // Search Query filter (matches Title, Author, ISBN, Synopsis, Shelf Location)
        const q = searchQuery.toLowerCase().trim();
        const matchesQuery =
          !q ||
          book.title.toLowerCase().includes(q) ||
          book.author.toLowerCase().includes(q) ||
          book.isbn.includes(q) ||
          book.shelfLocation.toLowerCase().includes(q) ||
          book.description.toLowerCase().includes(q);

        // Availability filter
        let matchesAvailability = true;
        if (availabilityFilter === 'in_stock') matchesAvailability = book.stock > 0;
        else if (availabilityFilter === 'low_stock') matchesAvailability = book.stock > 0 && book.stock <= 3;
        else if (availabilityFilter === 'out_of_stock') matchesAvailability = book.stock === 0;

        // Price filter
        let matchesPrice = true;
        if (priceFilter === 'under500') matchesPrice = book.price < 500;
        else if (priceFilter === '500to1000') matchesPrice = book.price >= 500 && book.price <= 1000;
        else if (priceFilter === 'above1000') matchesPrice = book.price > 1000;

        return matchesGenre && matchesQuery && matchesAvailability && matchesPrice;
      })
      .sort((a, b) => {
        if (sortBy === 'rating') return b.rating - a.rating;
        if (sortBy === 'price_low') return a.price - b.price;
        if (sortBy === 'price_high') return b.price - a.price;
        if (sortBy === 'stock') return b.stock - a.stock;
        // default bestseller
        return (b.bestseller ? 1 : 0) - (a.bestseller ? 1 : 0);
      });
  }, [books, searchQuery, selectedGenre, availabilityFilter, priceFilter, sortBy]);

  const inStockCount = useMemo(() => books.filter((b) => b.stock > 0).length, [books]);
  const lowStockCount = useMemo(() => books.filter((b) => b.stock > 0 && b.stock <= 3).length, [books]);
  const outOfStockCount = useMemo(() => books.filter((b) => b.stock === 0).length, [books]);

  return (
    <section id="catalog" className="py-20 bg-amber-50/20 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-850 relative transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/15 dark:bg-amber-400/10 text-amber-800 dark:text-amber-400 text-xs font-mono border border-amber-400/30 dark:border-amber-400/20 font-medium shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>Real-Time Inventory &amp; Stock Availability Finder</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-serif font-black text-slate-900 dark:text-white">
              The Alexandria Curated Library
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm max-w-xl">
              Query title availability, in-stock unit counts, shelf coordinates, and member prices in real-time.
              Select books to place purchase orders with instant checkout or request out-of-stock titles.
            </p>
          </div>

          {/* Search bar with instant clear */}
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search title, author, shelf aisle, or ISBN..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-9 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:border-amber-500 dark:focus:border-amber-400 outline-none transition-colors shadow-sm"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-0.5"
                title="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Filter Toolbar: Availability Tabs, Price Filter & Sort */}
        <div className="bg-white dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 mb-8 shadow-sm space-y-4">
          {/* Top Row: Stock Availability Filter Tabs & Sort */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            {/* Availability Filter Buttons */}
            <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
              <button
                onClick={() => setAvailabilityFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  availabilityFilter === 'all'
                    ? 'bg-amber-400 text-slate-950 font-bold shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                All Catalog ({books.length})
              </button>

              <button
                onClick={() => setAvailabilityFilter('in_stock')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                  availabilityFilter === 'in_stock'
                    ? 'bg-emerald-500 text-slate-950 font-bold shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span>In Stock ({inStockCount})</span>
              </button>

              <button
                onClick={() => setAvailabilityFilter('low_stock')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                  availabilityFilter === 'low_stock'
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                <span>Low Stock ({lowStockCount})</span>
              </button>

              <button
                onClick={() => setAvailabilityFilter('out_of_stock')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                  availabilityFilter === 'out_of_stock'
                    ? 'bg-rose-500 text-white font-bold shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-rose-400" />
                <span>Out of Stock ({outOfStockCount})</span>
              </button>
            </div>

            {/* Price & Sort Controls */}
            <div className="flex flex-wrap items-center gap-3">
              {/* Price Filter */}
              <div className="flex items-center gap-1 text-xs">
                <span className="text-slate-500 dark:text-slate-400 font-medium">Price:</span>
                <select
                  value={priceFilter}
                  onChange={(e) => setPriceFilter(e.target.value as any)}
                  className="px-2.5 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500 cursor-pointer"
                >
                  <option value="all">Any Price</option>
                  <option value="under500">Under ₹500</option>
                  <option value="500to1000">₹500 – ₹1,000</option>
                  <option value="above1000">₹1,000 &amp; Above</option>
                </select>
              </div>

              {/* Sort Order */}
              <div className="flex items-center gap-1.5 shrink-0 text-xs">
                <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                <span className="text-slate-500 dark:text-slate-400 font-medium">Sort:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="px-2.5 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-amber-500 cursor-pointer"
                >
                  <option value="bestseller">Curated Bestsellers</option>
                  <option value="rating">Highest Reader Rating</option>
                  <option value="price_low">Price: Low to High</option>
                  <option value="price_high">Price: High to Low</option>
                  <option value="stock">Stock Availability</option>
                </select>
              </div>
            </div>
          </div>

          {/* Bottom Row: Genre Pills */}
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/80">
            <span className="text-[11px] font-mono text-slate-400 uppercase mr-1">Genre:</span>
            {genres.map((genre) => (
              <button
                key={genre}
                onClick={() => setSelectedGenre(genre)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  selectedGenre === genre
                    ? 'bg-amber-400 text-slate-950 font-bold shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {genre}
              </button>
            ))}

            <div className="ml-auto text-xs text-slate-500 dark:text-slate-400 font-mono">
              Showing <strong>{filteredBooks.length}</strong> titles
            </div>
          </div>
        </div>

        {/* Books Grid */}
        {filteredBooks.length === 0 ? (
          <div className="py-16 text-center bg-white dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 space-y-4 shadow-sm">
            <BookOpen className="w-10 h-10 text-slate-400 dark:text-slate-600 mx-auto" />
            <div className="text-slate-800 dark:text-slate-300 font-semibold text-base">
              No matching books found in our current store inventory.
            </div>
            <p className="text-slate-500 dark:text-slate-400 text-xs max-w-md mx-auto">
              Looking for a specific title, translation, or rare edition not in our active stock?
            </p>
            <button
              onClick={() => onOpenDemandModal(searchQuery)}
              className="px-5 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl shadow-md transition-colors cursor-pointer"
            >
              Submit Customer Demand for "{searchQuery || 'Custom Title'}"
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredBooks.map((book) => {
              const isOutOfStock = book.stock <= 0;
              const isLowStock = book.stock > 0 && book.stock <= 3;
              const selectedQty = getBookQuantity(book.id);

              return (
                <motion.div
                  key={book.id}
                  layout
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-md dark:shadow-xl flex flex-col justify-between hover:border-amber-400/50 dark:hover:border-slate-700 transition-all group"
                >
                  <div>
                    {/* Cover image container */}
                    <div className="relative h-64 overflow-hidden bg-slate-100 dark:bg-slate-950">
                      <img
                        src={book.cover}
                        alt={book.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />

                      {/* Stock availability badge */}
                      <div className="absolute top-3 left-3">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold tracking-wide backdrop-blur-md shadow-md border ${
                            isOutOfStock
                              ? 'bg-rose-100/90 text-rose-800 border-rose-300 dark:bg-rose-950/80 dark:text-rose-300 dark:border-rose-500/40'
                              : isLowStock
                              ? 'bg-amber-100/90 text-amber-800 border-amber-300 dark:bg-amber-950/80 dark:text-amber-300 dark:border-amber-500/40'
                              : 'bg-emerald-100/90 text-emerald-800 border-emerald-300 dark:bg-emerald-950/80 dark:text-emerald-300 dark:border-emerald-500/40'
                          }`}
                        >
                          {isOutOfStock
                            ? '● Out of Stock'
                            : isLowStock
                            ? `● Low Stock (${book.stock} left)`
                            : `● In Stock (${book.stock} units)`}
                        </span>
                      </div>

                      {/* Format tag */}
                      <div className="absolute top-3 right-3">
                        <span className="px-2 py-0.5 rounded-lg bg-white/90 text-slate-700 dark:bg-slate-950/80 dark:text-slate-300 text-[10px] font-mono border border-slate-200 dark:border-slate-800 font-medium shadow-sm">
                          {book.format}
                        </span>
                      </div>

                      {/* Quick Details & Sample overlay button */}
                      <button
                        onClick={() => onOpenPreview(book)}
                        className="absolute inset-x-4 bottom-3 py-2 bg-slate-900/90 dark:bg-slate-950/90 hover:bg-slate-900 text-white rounded-xl text-xs font-semibold backdrop-blur-md opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center gap-1.5 shadow-lg cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5 text-amber-400" />
                        <span>Inspect Details &amp; Sample</span>
                      </button>
                    </div>

                    {/* Book Information */}
                    <div className="p-4 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[11px] font-mono text-amber-700 dark:text-amber-400 font-bold">
                          {book.genre}
                        </span>
                        <div className="flex items-center gap-1 text-amber-500 dark:text-amber-400 text-xs font-semibold">
                          <Star className="w-3.5 h-3.5 fill-amber-400" />
                          <span className="text-slate-800 dark:text-slate-200">{book.rating.toFixed(1)}</span>
                          <span className="text-slate-400 dark:text-slate-500 font-normal">({book.reviewCount})</span>
                        </div>
                      </div>

                      <h3
                        onClick={() => onOpenPreview(book)}
                        className="font-serif font-bold text-sm text-slate-900 dark:text-white line-clamp-1 hover:text-amber-600 dark:hover:text-amber-400 transition-colors cursor-pointer"
                        title={book.title}
                      >
                        {book.title}
                      </h3>

                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">{book.author}</p>

                      <p className="text-[11px] text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                        {book.description}
                      </p>

                      <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800/80">
                        <span>Shelf: <strong className="text-amber-700 dark:text-amber-400">{book.shelfLocation}</strong></span>
                        <span>ISBN: {book.isbn.slice(-4)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Pricing, Quantity Selector & Purchase Actions */}
                  <div className="p-4 pt-2 border-t border-slate-100 dark:border-slate-850/60 mt-1 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-serif font-black text-amber-600 dark:text-amber-400 text-lg">
                          ₹{book.price.toFixed(2)}
                        </span>
                        {book.originalPrice && (
                          <span className="text-xs text-slate-400 line-through ml-1.5">
                            ₹{book.originalPrice.toFixed(2)}
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
                        +₹{(book.price * selectedQty * 0.05).toFixed(2)} credits
                      </span>
                    </div>

                    {isOutOfStock ? (
                      <button
                        onClick={() => onOpenDemandModal(book.title, book.author, book.isbn)}
                        className="w-full py-2.5 bg-amber-50 dark:bg-slate-800 hover:bg-amber-100 dark:hover:bg-slate-750 text-amber-800 dark:text-amber-400 font-bold text-xs rounded-xl border border-amber-300 dark:border-amber-400/30 transition-all flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                      >
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>Place Customer Demand</span>
                      </button>
                    ) : (
                      <div className="space-y-2">
                        {/* Quantity Selector */}
                        <div className="flex items-center justify-between text-xs bg-slate-50 dark:bg-slate-950 rounded-xl p-1.5 border border-slate-200 dark:border-slate-800">
                          <span className="text-[11px] font-mono text-slate-500 pl-1 font-medium">Quantity:</span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleQuantityChange(book.id, selectedQty, -1, book.stock)}
                              disabled={selectedQty <= 1}
                              className="w-6 h-6 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-6 text-center font-mono font-bold text-slate-900 dark:text-white">
                              {selectedQty}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleQuantityChange(book.id, selectedQty, 1, book.stock)}
                              disabled={selectedQty >= book.stock}
                              className="w-6 h-6 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>

                        {/* Customer ID Indicator & Pop-up Trigger on Add-to-Cart Area */}
                        <div className="pt-0.5">
                          {currentUser && currentUser.role === 'customer' ? (
                            <div className="flex items-center justify-between text-[10px] font-mono px-2 py-1 rounded-lg bg-amber-500/10 border border-amber-400/20 text-slate-700 dark:text-slate-300">
                              <span className="flex items-center gap-1 truncate">
                                <UserCheck className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                <span className="truncate">Patron ID: <strong className="text-amber-700 dark:text-amber-400 font-bold">{currentUser.id}</strong></span>
                              </span>
                              {onOpenAuth && (
                                <button
                                  type="button"
                                  onClick={() => onOpenAuth('customer', 'login')}
                                  className="text-amber-700 dark:text-amber-400 hover:underline font-semibold shrink-0 cursor-pointer ml-1"
                                  title="Switch Customer Account"
                                >
                                  Switch ID
                                </button>
                              )}
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onOpenAuth && onOpenAuth('customer', 'signup')}
                              className="w-full flex items-center justify-between text-[10px] font-mono px-2 py-1 rounded-lg bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/30 text-amber-800 dark:text-amber-300 transition-colors cursor-pointer"
                              title="Sign In or Sign Up to get your Customer ID"
                            >
                              <span className="flex items-center gap-1 font-semibold truncate">
                                <Sparkles className="w-3 h-3 text-amber-600 dark:text-amber-400 shrink-0" />
                                <span className="truncate">Get Customer ID (Sign Up)</span>
                              </span>
                              <span className="bg-amber-400 text-slate-950 font-bold px-1.5 py-0.5 rounded text-[9px] shrink-0">
                                +5% Rewards
                              </span>
                            </button>
                          )}
                        </div>

                        {/* Order Placement Buttons */}
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            onClick={() => {
                              if (onAddToCart) {
                                onAddToCart(book, selectedQty);
                              } else {
                                addToCart(book, selectedQty);
                              }
                            }}
                            className="py-2 px-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-800 dark:text-slate-200 font-semibold text-xs rounded-xl border border-slate-200 dark:border-slate-700 transition-all flex items-center justify-center gap-1 cursor-pointer"
                            title="Add book to cart linked to Customer ID"
                          >
                            <ShoppingBag className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                            <span>Add to Bag</span>
                          </button>

                          <button
                            onClick={() => {
                              if (onBuyNow) {
                                onBuyNow(book, selectedQty);
                              } else {
                                addToCart(book, selectedQty);
                              }
                            }}
                            className="py-2 px-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-1 cursor-pointer"
                            title="Instant checkout with Customer ID"
                          >
                            <Zap className="w-3.5 h-3.5 fill-slate-950" />
                            <span>Buy Now</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
