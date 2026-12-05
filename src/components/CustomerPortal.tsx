import React, { useState, useMemo, useEffect } from 'react';
import { motion } from 'motion/react';
import { useStore } from '../context/StoreContext';
import { Book } from '../types';
import poetryDreamAvatar from '../assets/images/poetry_dream_avatar_1794836646373.jpg';
import {
  Coins,
  ShoppingBag,
  Clock,
  FileText,
  PlusCircle,
  Copy,
  Check,
  MessageSquare,
  Star,
  Search,
  Zap,
  Award,
  Calculator,
  Gift,
  CheckCircle2,
  UserCog,
  Mail,
  Phone,
  MapPin,
  Save,
  RotateCcw,
  BookMarked,
  ShieldCheck,
  Target,
  Sparkles,
  Bell,
  Lock,
  Camera,
  Heart
} from 'lucide-react';

interface CustomerPortalProps {
  onOpenDemandModal: (prefillTitle?: string, prefillAuthor?: string, prefillIsbn?: string) => void;
  onOpenCheckout: () => void;
  onViewInvoice: (orderId: string) => void;
  onOpenPreview?: (book: Book) => void;
  onBuyNow?: (book: Book, quantity: number) => void;
}

const AVATAR_PRESETS = [
  {
    label: 'Scholar',
    url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80'
  },
  {
    label: 'Bibliophile',
    url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=250&q=80'
  },
  {
    label: 'Archivist',
    url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80'
  },
  {
    label: 'Literary Critic',
    url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=250&q=80'
  },
  {
    label: 'Philosopher',
    url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=250&q=80'
  },
  {
    label: 'Modern Poet',
    url: poetryDreamAvatar
  }
];

const GENRE_OPTIONS = [
  'Fiction',
  'Philosophy',
  'Science & Tech',
  'History & Biography',
  'Poetry & Art',
  'Classics',
  'Mystery & Noir',
  'Sci-Fi & Fantasy'
];

export const CustomerPortal: React.FC<CustomerPortalProps> = ({
  onOpenDemandModal,
  onOpenCheckout,
  onViewInvoice,
  onOpenPreview,
  onBuyNow
}) => {
  const {
    currentUser,
    orders,
    demands,
    books,
    addToCart,
    addReview,
    showToast,
    cartItemCount,
    updateUserProfile,
    cancelOrder
  } = useStore();

  const [copiedId, setCopiedId] = useState(false);
  const [activeTab, setActiveTab] = useState<'orders' | 'search' | 'credits' | 'demands' | 'review' | 'profile'>('orders');

  // Search & Query state
  const [queryTerm, setQueryTerm] = useState('');
  const [queryStockFilter, setQueryStockFilter] = useState<'all' | 'in_stock' | 'low_stock' | 'out_of_stock'>('all');
  const [queryGenre, setQueryGenre] = useState<string>('All');

  // Points calculator
  const [calcBookPrice, setCalcBookPrice] = useState<number>(24.99);

  // Review form
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewBookTitle, setReviewBookTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');

  // Profile Edit Form State
  const [profileName, setProfileName] = useState('');
  const [profileEmail, setProfileEmail] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileAddress, setProfileAddress] = useState('');
  const [profileCity, setProfileCity] = useState('');
  const [profileZip, setProfileZip] = useState('');
  const [profileBio, setProfileBio] = useState('');
  const [profileAvatar, setProfileAvatar] = useState('');
  const [profileGoal, setProfileGoal] = useState<number>(25);
  const [profileGenres, setProfileGenres] = useState<string[]>([]);
  const [profilePassword, setProfilePassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [notifyRestock, setNotifyRestock] = useState(true);
  const [notifyDigest, setNotifyDigest] = useState(true);

  // Synchronize profile state when currentUser updates
  useEffect(() => {
    if (currentUser) {
      setProfileName(currentUser.name || '');
      setProfileEmail(currentUser.email || '');
      setProfilePhone(currentUser.phone || '');
      setProfileAddress(currentUser.address || '');
      setProfileCity(currentUser.city || '');
      setProfileZip(currentUser.zipCode || '');
      setProfileBio(currentUser.bio || '');
      setProfileAvatar(currentUser.avatar || '');
      setProfileGoal(currentUser.readingGoal || 25);
      setProfileGenres(currentUser.favoriteGenres || ['Fiction', 'Philosophy', 'Classics']);
      setProfilePassword(currentUser.password || '');
    }
  }, [currentUser]);

  if (!currentUser) return null;

  const handleCopyId = () => {
    navigator.clipboard.writeText(currentUser.id);
    setCopiedId(true);
    showToast(`Copied Customer ID: ${currentUser.id}`);
    setTimeout(() => setCopiedId(false), 2500);
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;

    addReview({
      customerId: currentUser.id,
      customerName: currentUser.name,
      bookTitle: reviewBookTitle.trim() || undefined,
      rating: reviewRating,
      comment: reviewComment.trim(),
      verifiedPurchase: true
    });

    setReviewComment('');
    setReviewBookTitle('');
    showToast('Thank you! Your verified reader feedback was submitted.');
  };

  const handleToggleGenre = (genre: string) => {
    setProfileGenres((prev) =>
      prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre]
    );
  };

  const handleResetProfile = () => {
    setProfileName(currentUser.name || '');
    setProfileEmail(currentUser.email || '');
    setProfilePhone(currentUser.phone || '');
    setProfileAddress(currentUser.address || '');
    setProfileCity(currentUser.city || '');
    setProfileZip(currentUser.zipCode || '');
    setProfileBio(currentUser.bio || '');
    setProfileAvatar(currentUser.avatar || '');
    setProfileGoal(currentUser.readingGoal || 25);
    setProfileGenres(currentUser.favoriteGenres || ['Fiction', 'Philosophy', 'Classics']);
    setProfilePassword(currentUser.password || '');
    showToast('Reverted profile form to saved values.');
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = profileEmail.trim().toLowerCase();

    if (!profileName.trim()) {
      showToast('Name cannot be empty.');
      return;
    }
    if (!cleanEmail || !cleanEmail.includes('@')) {
      showToast('Please enter a valid personal email address.');
      return;
    }

    updateUserProfile({
      name: profileName.trim(),
      email: cleanEmail,
      phone: profilePhone.trim(),
      address: profileAddress.trim(),
      city: profileCity.trim(),
      zipCode: profileZip.trim(),
      bio: profileBio.trim(),
      avatar: profileAvatar,
      readingGoal: Number(profileGoal) || 20,
      favoriteGenres: profileGenres,
      password: profilePassword
    });
  };

  const myOrders = orders.filter(
    (o) =>
      o.customerId === currentUser.id ||
      o.customerEmail.toLowerCase() === currentUser.email.toLowerCase()
  );
  const myDemands = demands.filter((d) => d.customerId === currentUser.id);

  // Lifetime loyalty statistics
  const lifetimeCreditsEarned = useMemo(() => {
    const fromOrders = myOrders.reduce((sum, o) => sum + (o.creditsEarned || 0), 0);
    return Number((250.0 + fromOrders).toFixed(2)); // ₹250 welcome credit + orders
  }, [myOrders]);

  const lifetimeCreditsRedeemed = useMemo(() => {
    return Number(myOrders.reduce((sum, o) => sum + (o.creditsUsed || 0), 0).toFixed(2));
  }, [myOrders]);

  // Membership Tier calculation
  const totalPoints = Math.round(lifetimeCreditsEarned); // 1 credit rupee = 1 loyalty point
  const getTierInfo = (pts: number) => {
    if (pts >= 300) {
      return {
        name: 'Alexandria Fellow',
        badge: 'Diamond Tier',
        nextTier: 'Max Tier Achieved',
        pointsNeeded: 0,
        progress: 100,
        perks: ['8% Cash-Back on purchases', 'Complimentary Curated Gift Boxing', 'Exclusive First-Edition Previews', 'Personal Book Concierge']
      };
    } else if (pts >= 150) {
      return {
        name: 'Gold Scholar',
        badge: 'Gold Tier',
        nextTier: 'Alexandria Fellow',
        pointsNeeded: 300 - pts,
        progress: Math.min(100, Math.round(((pts - 150) / 150) * 100)),
        perks: ['6% Cash-Back on purchases', 'Priority Vendor Requisition', 'Annual Birthday Folio Voucher', 'Invites to Author Evenings']
      };
    } else if (pts >= 50) {
      return {
        name: 'Silver Bibliophile',
        badge: 'Silver Tier',
        nextTier: 'Gold Scholar',
        pointsNeeded: 150 - pts,
        progress: Math.min(100, Math.round(((pts - 50) / 100) * 100)),
        perks: ['5% Cash-Back on purchases', 'Free Standard Courier Delivery', 'Priority Restock Reservation']
      };
    } else {
      return {
        name: 'Bronze Reader',
        badge: 'Bronze Tier',
        nextTier: 'Silver Bibliophile',
        pointsNeeded: 50 - pts,
        progress: Math.min(100, Math.round((pts / 50) * 100)),
        perks: ['5% Cash-Back on all books', 'Exclusive Out-of-Stock Demand Access', 'Digital Invoice Archival']
      };
    }
  };

  const tier = getTierInfo(totalPoints);

  // Filtered books for Portal Query tab
  const queriedBooks = useMemo(() => {
    return books.filter((b) => {
      const q = queryTerm.toLowerCase().trim();
      const matchesTerm =
        !q ||
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.isbn.includes(q) ||
        b.shelfLocation.toLowerCase().includes(q);

      const matchesGenre = queryGenre === 'All' || b.genre === queryGenre;

      let matchesStock = true;
      if (queryStockFilter === 'in_stock') matchesStock = b.stock > 0;
      else if (queryStockFilter === 'low_stock') matchesStock = b.stock > 0 && b.stock <= 3;
      else if (queryStockFilter === 'out_of_stock') matchesStock = b.stock === 0;

      return matchesTerm && matchesGenre && matchesStock;
    });
  }, [books, queryTerm, queryStockFilter, queryGenre]);

  return (
    <div className="space-y-6">
      {/* Top Customer ID & Membership Card */}
      <div className="p-6 rounded-2xl bg-amber-50/80 dark:bg-gradient-to-r dark:from-slate-900 dark:via-slate-850 dark:to-slate-900 border border-amber-200/80 dark:border-slate-800 shadow-md dark:shadow-xl relative overflow-hidden transition-colors">
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 dark:bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-4">
            <div className="relative group">
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-16 h-16 rounded-2xl object-cover border-2 border-amber-400 shadow-md shrink-0"
              />
              <button
                onClick={() => setActiveTab('profile')}
                className="absolute inset-0 bg-slate-950/50 rounded-2xl opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity cursor-pointer"
                title="Change Avatar & Edit Profile"
              >
                <Camera className="w-5 h-5" />
              </button>
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl font-serif font-black text-slate-900 dark:text-white">{currentUser.name}</h2>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-amber-400/20 text-amber-800 dark:text-amber-400 border border-amber-400/30 font-bold">
                  {tier.name} ({tier.badge})
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{currentUser.email}</p>

              {/* Customer ID & Edit Profile Button */}
              <div className="mt-2 flex items-center gap-2 flex-wrap">
                <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-mono shadow-sm">
                  <span className="text-slate-500">Customer ID:</span>
                  <span className="text-amber-700 dark:text-amber-400 font-bold tracking-wider">{currentUser.id}</span>
                  <button
                    onClick={handleCopyId}
                    className="p-1 hover:text-slate-950 dark:hover:text-white text-slate-400 transition-colors cursor-pointer"
                    title="Copy Customer ID"
                  >
                    {copiedId ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                {/* Edit Profile Action Link */}
                <button
                  onClick={() => setActiveTab('profile')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-amber-900 dark:text-amber-400 text-xs font-semibold border border-amber-300/50 dark:border-slate-700 transition-colors cursor-pointer shadow-sm"
                >
                  <UserCog className="w-3.5 h-3.5" />
                  <span>Edit Profile</span>
                </button>
              </div>
            </div>
          </div>

          {/* Credits Balance Display */}
          <div className="flex items-center gap-5 bg-white dark:bg-slate-950/80 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm shrink-0">
            <div>
              <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 uppercase tracking-wider block font-semibold">
                Available Credits Balance
              </span>
              <div className="text-2xl font-serif font-black text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
                <Coins className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                <span>₹{currentUser.membershipCredits.toFixed(2)}</span>
              </div>
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 block mt-0.5 font-medium">
                {totalPoints} Loyalty Points Accumulated
              </span>
            </div>

            <div className="border-l border-slate-200 dark:border-slate-800 pl-4 space-y-2">
              <button
                onClick={() => onOpenDemandModal()}
                className="w-full text-xs font-semibold px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-lg border border-slate-200 dark:border-slate-700 transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
              >
                <PlusCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span>Request Title</span>
              </button>

              {cartItemCount > 0 && (
                <button
                  onClick={onOpenCheckout}
                  className="w-full text-xs font-bold px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 rounded-lg shadow-sm transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Checkout ({cartItemCount})</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs navigation */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-1 sm:gap-2 flex-wrap text-xs">
        <button
          onClick={() => setActiveTab('orders')}
          className={`pb-3 px-3 sm:px-4 font-semibold transition-colors relative cursor-pointer ${
            activeTab === 'orders' ? 'text-amber-700 dark:text-amber-400' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <span>Purchase History ({myOrders.length})</span>
          {activeTab === 'orders' && (
            <motion.div
              layoutId="customerTabUnderline"
              className="absolute bottom-0 inset-x-0 h-0.5 bg-amber-500 dark:bg-amber-400"
            />
          )}
        </button>

        <button
          onClick={() => setActiveTab('search')}
          className={`pb-3 px-3 sm:px-4 font-semibold transition-colors relative cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'search' ? 'text-amber-700 dark:text-amber-400' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Search className="w-3.5 h-3.5" />
          <span>Stock &amp; Book Availability</span>
          {activeTab === 'search' && (
            <motion.div
              layoutId="customerTabUnderline"
              className="absolute bottom-0 inset-x-0 h-0.5 bg-amber-500 dark:bg-amber-400"
            />
          )}
        </button>

        <button
          onClick={() => setActiveTab('credits')}
          className={`pb-3 px-3 sm:px-4 font-semibold transition-colors relative cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'credits' ? 'text-amber-700 dark:text-amber-400' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Coins className="w-3.5 h-3.5" />
          <span>Loyalty Points &amp; Tier Ledger</span>
          {activeTab === 'credits' && (
            <motion.div
              layoutId="customerTabUnderline"
              className="absolute bottom-0 inset-x-0 h-0.5 bg-amber-500 dark:bg-amber-400"
            />
          )}
        </button>

        <button
          onClick={() => setActiveTab('demands')}
          className={`pb-3 px-3 sm:px-4 font-semibold transition-colors relative cursor-pointer ${
            activeTab === 'demands' ? 'text-amber-700 dark:text-amber-400' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <span>My Demands ({myDemands.length})</span>
          {activeTab === 'demands' && (
            <motion.div
              layoutId="customerTabUnderline"
              className="absolute bottom-0 inset-x-0 h-0.5 bg-amber-500 dark:bg-amber-400"
            />
          )}
        </button>

        <button
          onClick={() => setActiveTab('profile')}
          className={`pb-3 px-3 sm:px-4 font-semibold transition-colors relative cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'profile' ? 'text-amber-700 dark:text-amber-400 font-bold' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <UserCog className="w-3.5 h-3.5 text-amber-500" />
          <span>My Profile &amp; Settings</span>
          {activeTab === 'profile' && (
            <motion.div
              layoutId="customerTabUnderline"
              className="absolute bottom-0 inset-x-0 h-0.5 bg-amber-500 dark:bg-amber-400"
            />
          )}
        </button>

        <button
          onClick={() => setActiveTab('review')}
          className={`pb-3 px-3 sm:px-4 font-semibold transition-colors relative cursor-pointer ${
            activeTab === 'review' ? 'text-amber-700 dark:text-amber-400' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <span>Submit Review</span>
          {activeTab === 'review' && (
            <motion.div
              layoutId="customerTabUnderline"
              className="absolute bottom-0 inset-x-0 h-0.5 bg-amber-500 dark:bg-amber-400"
            />
          )}
        </button>
      </div>

      {/* Tab 1: Orders History */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          {cartItemCount > 0 && (
            <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-400/10 border border-amber-300 dark:border-amber-400/30 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>
                  You currently have <strong className="font-mono text-amber-800 dark:text-amber-300">{cartItemCount}</strong> copy/copies waiting in your Shopping Bag.
                </span>
              </div>
              <button
                onClick={onOpenCheckout}
                className="px-3.5 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-lg shadow-sm transition-colors cursor-pointer"
              >
                Open Cart &amp; Checkout →
              </button>
            </div>
          )}

          {myOrders.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                <span className="text-[10px] font-mono uppercase text-slate-500 block">Total Purchases</span>
                <span className="text-lg font-serif font-black text-slate-900 dark:text-white">
                  {myOrders.length} Order(s)
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                <span className="text-[10px] font-mono uppercase text-slate-500 block">Books Purchased</span>
                <span className="text-lg font-serif font-black text-amber-700 dark:text-amber-400">
                  {myOrders.reduce(
                    (sum, o) => sum + (o.status === 'Cancelled' ? 0 : o.items.reduce((s, it) => s + it.quantity, 0)),
                    0
                  )}{' '}
                  Copies
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                <span className="text-[10px] font-mono uppercase text-slate-500 block">Total Spent</span>
                <span className="text-lg font-serif font-black text-emerald-700 dark:text-emerald-400">
                  ₹{myOrders
                    .filter((o) => o.status !== 'Cancelled')
                    .reduce((sum, o) => sum + o.total, 0)
                    .toFixed(2)}
                </span>
              </div>
            </div>
          )}

          {myOrders.length === 0 ? (
            <div className="p-8 text-center bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-xs space-y-2">
              <ShoppingBag className="w-8 h-8 text-slate-400 dark:text-slate-600 mx-auto" />
              <p>You haven't placed any book purchase orders yet.</p>
              <button
                onClick={() => setActiveTab('search')}
                className="px-4 py-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-lg text-xs transition-colors cursor-pointer"
              >
                Search &amp; Query Book Stock Now
              </button>
            </div>
          ) : (
            myOrders.map((order) => (
              <div
                key={order.id}
                className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-colors space-y-3 shadow-sm dark:shadow-none"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-bold text-amber-700 dark:text-amber-400">{order.id}</span>
                    <span className="text-slate-500 dark:text-slate-400 text-xs">{order.createdAt}</span>
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded border font-medium ${
                        order.status === 'Cancelled'
                          ? 'bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30'
                          : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30'
                      }`}
                    >
                      ● {order.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">Paid: {order.paymentMethod}</span>
                    <button
                      onClick={() => onViewInvoice(order.id)}
                      className="inline-flex items-center gap-1 px-3 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-medium rounded-lg transition-colors cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      <span>Print Invoice</span>
                    </button>
                    {order.status !== 'Cancelled' && (
                      <button
                        onClick={() => cancelOrder(order.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/50 text-rose-700 dark:text-rose-400 text-xs font-medium rounded-lg border border-rose-200 dark:border-rose-800/50 transition-colors cursor-pointer"
                        title="Cancel order and restore stock"
                      >
                        <span>Cancel</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Items List */}
                <div className="space-y-1.5">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-xs text-slate-700 dark:text-slate-300">
                      <span>
                        {item.quantity}x <strong className="text-slate-900 dark:text-white">{item.title}</strong>{' '}
                        <span className="text-slate-500 dark:text-slate-400">by {item.author}</span>
                      </span>
                      <span className="font-mono font-medium text-slate-900 dark:text-white">
                        ₹{(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Financial Summary */}
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800/60 flex flex-wrap items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <div className="flex items-center gap-4">
                    {order.creditsUsed > 0 && (
                      <span className="text-amber-700 dark:text-amber-400 font-mono font-semibold">
                        Credits Redeemed: -₹{order.creditsUsed.toFixed(2)}
                      </span>
                    )}
                    <span className="text-emerald-600 dark:text-emerald-400 font-mono font-medium">
                      Accrued 5% Reward: +₹{order.creditsEarned.toFixed(2)}
                    </span>
                  </div>
                  <div className="font-mono font-bold text-slate-900 dark:text-white text-sm">
                    Total Paid: ₹{order.total.toFixed(2)}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 2: Stock Availability & Catalog Query */}
      {activeTab === 'search' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h3 className="font-serif font-bold text-slate-900 dark:text-white text-base">
                Query Book Availability, Details &amp; Price in Stock
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Inspect physical shelf locations, exact copies in store, retail price, and cash-back rewards.
              </p>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search title, author, aisle..."
                value={queryTerm}
                onChange={(e) => setQueryTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs text-slate-900 dark:text-white outline-none focus:border-amber-400"
              />
            </div>
          </div>

          {/* Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800">
              <button
                onClick={() => setQueryStockFilter('all')}
                className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                  queryStockFilter === 'all'
                    ? 'bg-amber-400 text-slate-950 font-bold'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                All Titles ({books.length})
              </button>
              <button
                onClick={() => setQueryStockFilter('in_stock')}
                className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                  queryStockFilter === 'in_stock'
                    ? 'bg-emerald-500 text-slate-950 font-bold'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                In Stock Only
              </button>
              <button
                onClick={() => setQueryStockFilter('low_stock')}
                className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                  queryStockFilter === 'low_stock'
                    ? 'bg-amber-500 text-slate-950 font-bold'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Low Stock (≤3)
              </button>
              <button
                onClick={() => setQueryStockFilter('out_of_stock')}
                className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                  queryStockFilter === 'out_of_stock'
                    ? 'bg-rose-500 text-white font-bold'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Out of Stock
              </button>
            </div>

            <span className="font-mono text-slate-500 text-[11px]">
              Found {queriedBooks.length} book(s)
            </span>
          </div>

          {/* Results Table / Cards */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
              <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 uppercase font-mono text-[10px] border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="p-3">Book Title / Author</th>
                  <th className="p-3">Shelf Coordinate</th>
                  <th className="p-3">Stock Units</th>
                  <th className="p-3">Price &amp; Reward</th>
                  <th className="p-3 text-right">Purchase Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {queriedBooks.map((book) => {
                  const isOut = book.stock <= 0;
                  const isLow = book.stock > 0 && book.stock <= 3;
                  const earnedCredits = (book.price * 0.05).toFixed(2);

                  return (
                    <tr key={book.id} className="hover:bg-slate-50 dark:hover:bg-slate-850/60 transition-colors">
                      <td className="p-3">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={book.cover}
                            alt={book.title}
                            className="w-8 h-12 object-cover rounded shrink-0 border border-slate-200 dark:border-slate-800"
                          />
                          <div>
                            <div className="font-semibold text-slate-900 dark:text-white line-clamp-1">{book.title}</div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">{book.author} · {book.genre}</div>
                          </div>
                        </div>
                      </td>

                      <td className="p-3">
                        <span className="font-mono text-amber-700 dark:text-amber-400 font-bold bg-amber-400/10 px-2 py-0.5 rounded border border-amber-400/20 text-[11px]">
                          {book.shelfLocation}
                        </span>
                      </td>

                      <td className="p-3 font-mono">
                        <span
                          className={`font-bold ${
                            isOut
                              ? 'text-rose-600 dark:text-rose-400'
                              : isLow
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-emerald-600 dark:text-emerald-400'
                          }`}
                        >
                          {isOut ? '0 (Out of Stock)' : `${book.stock} Available`}
                        </span>
                      </td>

                      <td className="p-3 font-mono">
                        <div className="font-bold text-slate-900 dark:text-white text-sm">₹{book.price.toFixed(2)}</div>
                        <div className="text-[10px] text-emerald-600 dark:text-emerald-400">+₹{earnedCredits} credits</div>
                      </td>

                      <td className="p-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {onOpenPreview && (
                            <button
                              onClick={() => onOpenPreview(book)}
                              className="px-2 py-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs rounded-lg transition-colors cursor-pointer"
                              title="Inspect book excerpt and full details"
                            >
                              Details
                            </button>
                          )}

                          {isOut ? (
                            <button
                              onClick={() => onOpenDemandModal(book.title, book.author, book.isbn)}
                              className="px-2.5 py-1 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 font-bold text-xs rounded-lg border border-rose-300 dark:border-rose-800 cursor-pointer"
                            >
                              Request Restock
                            </button>
                          ) : (
                            <>
                              <button
                                onClick={() => {
                                  addToCart(book, 1);
                                }}
                                className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold text-xs rounded-lg transition-colors cursor-pointer"
                              >
                                + Bag
                              </button>

                              <button
                                onClick={() => {
                                  if (onBuyNow) {
                                    onBuyNow(book, 1);
                                  } else {
                                    addToCart(book, 1);
                                    onOpenCheckout();
                                  }
                                }}
                                className="px-2.5 py-1 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-lg shadow-sm transition-all cursor-pointer inline-flex items-center gap-1"
                              >
                                <Zap className="w-3 h-3 fill-slate-950" />
                                <span>Order</span>
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Membership Ledger & Points Tracker */}
      {activeTab === 'credits' && (
        <div className="space-y-6">
          {/* Tier Progression Hero Card */}
          <div className="p-6 rounded-2xl bg-gradient-to-br from-amber-500/10 via-amber-400/5 to-slate-900 border border-amber-400/30 text-slate-900 dark:text-white space-y-4 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-amber-500" />
                  <span className="font-mono text-xs uppercase tracking-widest text-amber-700 dark:text-amber-400 font-bold">
                    Membership Tier Level
                  </span>
                </div>
                <h3 className="text-2xl font-serif font-black">{tier.name}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {tier.pointsNeeded > 0
                    ? `${tier.pointsNeeded} more points needed to unlock ${tier.nextTier}`
                    : 'Congratulations! You hold the highest Alexandria Literary Guild honor.'}
                </p>
              </div>

              <div className="text-right font-mono shrink-0">
                <span className="text-[10px] uppercase text-slate-500 dark:text-slate-400 block">Total Loyalty Points</span>
                <span className="text-3xl font-black text-amber-600 dark:text-amber-400">{totalPoints} pts</span>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="space-y-1.5">
              <div className="w-full h-3 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden p-0.5">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${tier.progress}%` }}
                  transition={{ duration: 0.8 }}
                  className="h-full rounded-full bg-gradient-to-r from-amber-400 to-amber-500"
                />
              </div>
              <div className="flex justify-between text-[10px] font-mono text-slate-500">
                <span>Bronze (0 pts)</span>
                <span>Silver (50 pts)</span>
                <span>Gold (150 pts)</span>
                <span>Fellow (300+ pts)</span>
              </div>
            </div>

            {/* Tier Perks Badges */}
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800/80">
              <span className="text-[10px] font-mono text-slate-500 uppercase block mb-1.5 font-bold">Active Tier Privileges</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {tier.perks.map((p, idx) => (
                  <div key={idx} className="flex items-center gap-2 p-2 rounded-lg bg-white/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span className="font-medium text-slate-800 dark:text-slate-200">{p}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 3 Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1 shadow-sm">
              <span className="text-[10px] font-mono text-slate-500 uppercase font-semibold">Available Credits</span>
              <div className="text-2xl font-serif font-black text-amber-700 dark:text-amber-400">
                ₹{currentUser.membershipCredits.toFixed(2)}
              </div>
              <p className="text-[11px] text-slate-500">Redeemable on next book checkout</p>
            </div>

            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1 shadow-sm">
              <span className="text-[10px] font-mono text-slate-500 uppercase font-semibold">Lifetime Earned</span>
              <div className="text-2xl font-serif font-black text-emerald-600 dark:text-emerald-400">
                ₹{lifetimeCreditsEarned.toFixed(2)}
              </div>
              <p className="text-[11px] text-slate-500">From purchases &amp; member bonus</p>
            </div>

            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1 shadow-sm">
              <span className="text-[10px] font-mono text-slate-500 uppercase font-semibold">Credits Redeemed</span>
              <div className="text-2xl font-serif font-black text-cyan-600 dark:text-cyan-400">
                ₹{lifetimeCreditsRedeemed.toFixed(2)}
              </div>
              <p className="text-[11px] text-slate-500">Total savings applied to date</p>
            </div>
          </div>

          {/* Interactive Points Calculator */}
          <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3 shadow-sm text-xs">
            <div className="flex items-center gap-2">
              <Calculator className="w-4 h-4 text-amber-500" />
              <h4 className="font-serif font-bold text-slate-900 dark:text-white text-sm">
                Points &amp; Cash-Back Estimator
              </h4>
            </div>
            <p className="text-slate-600 dark:text-slate-400">
              Calculate how many membership points and store credits you will receive for any book purchase.
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-3">
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <span className="font-mono text-slate-500">Book Price: ₹</span>
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  value={calcBookPrice}
                  onChange={(e) => setCalcBookPrice(Number(e.target.value) || 0)}
                  className="px-3 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white font-mono w-28"
                />
              </div>

              <div className="flex items-center gap-4 p-2 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 w-full sm:w-auto font-mono">
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase">Earned Credits</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold">+₹{(calcBookPrice * 0.05).toFixed(2)}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase">Loyalty Points</span>
                  <span className="text-amber-600 dark:text-amber-400 font-bold">+{Math.round(calcBookPrice)} pts</span>
                </div>
              </div>
            </div>
          </div>

          {/* Chronological Transaction History Ledger */}
          <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3 shadow-sm text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h4 className="font-serif font-bold text-slate-900 dark:text-white text-sm">
                Points &amp; Credits Activity Ledger
              </h4>
              <span className="font-mono text-[10px] text-slate-400 uppercase">Audit Records</span>
            </div>

            <div className="space-y-2">
              {/* Welcome Bonus Entry */}
              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/15 text-emerald-600 flex items-center justify-center font-bold">
                    <Gift className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <span className="font-semibold text-slate-900 dark:text-white block">Alexandria Welcome Patron Credit</span>
                    <span className="text-[10px] text-slate-400 font-mono">Sign-up Welcome Gift</span>
                  </div>
                </div>
                <div className="font-mono text-right">
                  <span className="text-emerald-600 font-bold block">+₹250.00</span>
                  <span className="text-[10px] text-slate-400">+200 pts</span>
                </div>
              </div>

              {/* Order Entries */}
              {myOrders.map((ord) => (
                <div key={ord.id} className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-amber-500/15 text-amber-600 flex items-center justify-center font-bold">
                      <ShoppingBag className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <span className="font-semibold text-slate-900 dark:text-white block">Purchase Order #{ord.id}</span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {ord.createdAt} · {ord.items.length} book(s)
                        {ord.creditsUsed > 0 ? ` · Redeemed ₹${ord.creditsUsed.toFixed(2)}` : ''}
                      </span>
                    </div>
                  </div>
                  <div className="font-mono text-right">
                    <span className="text-emerald-600 font-bold block">+₹{ord.creditsEarned.toFixed(2)}</span>
                    <span className="text-[10px] text-slate-400">+{Math.round(ord.creditsEarned * 20)} pts</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Book Demands */}
      {activeTab === 'demands' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-xs text-slate-600 dark:text-slate-400">
              When a requested book is accepted or arrives from a publisher, our storekeepers update this pipeline.
            </p>
            <button
              onClick={() => onOpenDemandModal()}
              className="px-3.5 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-lg shadow-sm flex items-center gap-1.5 cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>New Book Demand</span>
            </button>
          </div>

          {myDemands.length === 0 ? (
            <div className="p-8 text-center bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-xs space-y-3">
              <Clock className="w-8 h-8 text-slate-400 dark:text-slate-600 mx-auto" />
              <p>You have not logged any out-of-stock demands yet.</p>
              <button
                onClick={() => onOpenDemandModal()}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold rounded-lg inline-block cursor-pointer shadow-sm"
              >
                Submit Your First Demand
              </button>
            </div>
          ) : (
            myDemands.map((demand) => (
              <div
                key={demand.id}
                className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 shadow-sm dark:shadow-none"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-mono font-bold text-amber-700 dark:text-amber-400 mr-2">
                      {demand.id}
                    </span>
                    <strong className="text-sm text-slate-900 dark:text-white">{demand.bookTitle}</strong>
                    <span className="text-xs text-slate-500 dark:text-slate-400 ml-1">by {demand.bookAuthor}</span>
                  </div>
                  <span
                    className={`text-[10px] font-mono px-2.5 py-1 rounded-full border ${
                      demand.status === 'Arrived in Stock'
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30'
                        : demand.status === 'Order Placed with Vendor'
                        ? 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-400 border-cyan-500/30'
                        : 'bg-amber-400/15 text-amber-800 dark:text-amber-400 border-amber-400/30'
                    }`}
                  >
                    ● {demand.status}
                  </span>
                </div>

                {demand.notes && (
                  <p className="text-xs text-slate-600 dark:text-slate-400 italic">“{demand.notes}”</p>
                )}

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800/60 text-[11px] font-mono text-slate-500 dark:text-slate-500">
                  <span>Urgency: {demand.urgency}</span>
                  <span>Requested on: {demand.createdAt}</span>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 5: Customer Profile & Settings Page */}
      {activeTab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="space-y-6">
          {/* Header Card */}
          <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <h3 className="text-lg font-serif font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <UserCog className="w-5 h-5 text-amber-500" />
                  <span>Edit Patron Profile &amp; Preferences</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Update your contact details, personal email, shipping address, reading goals, and account security.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetProfile}
                  className="px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>

                <button
                  type="submit"
                  className="px-5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold shadow-md shadow-amber-400/20 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Changes</span>
                </button>
              </div>
            </div>

            {/* Avatar Selection Section */}
            <div className="space-y-3">
              <label className="block text-xs font-mono uppercase text-slate-600 dark:text-slate-400 font-bold">
                Profile Avatar &amp; Reader Portrait
              </label>

              <div className="flex flex-col md:flex-row items-start md:items-center gap-5">
                <div className="relative shrink-0">
                  <img
                    src={profileAvatar || currentUser.avatar}
                    alt={profileName}
                    className="w-20 h-20 rounded-2xl object-cover border-2 border-amber-400 shadow-md"
                  />
                  <span className="absolute -bottom-2 -right-2 p-1.5 rounded-full bg-amber-400 text-slate-950 shadow">
                    <Sparkles className="w-3.5 h-3.5" />
                  </span>
                </div>

                <div className="space-y-2 flex-1 w-full">
                  <div className="flex flex-wrap gap-2">
                    {AVATAR_PRESETS.map((preset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setProfileAvatar(preset.url)}
                        className={`px-3 py-1.5 rounded-xl border text-xs font-medium flex items-center gap-2 transition-all cursor-pointer ${
                          profileAvatar === preset.url
                            ? 'border-amber-400 bg-amber-50 dark:bg-amber-400/10 text-amber-800 dark:text-amber-400 ring-1 ring-amber-400'
                            : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:border-slate-300'
                        }`}
                      >
                        <img src={preset.url} alt={preset.label} referrerPolicy="no-referrer" className="w-4 h-4 rounded-full object-cover" />
                        <span>{preset.label}</span>
                      </button>
                    ))}
                  </div>

                  <div className="relative mt-2">
                    <Camera className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Or enter custom avatar image URL (https://...)"
                      value={profileAvatar}
                      onChange={(e) => setProfileAvatar(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:border-amber-400 outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Personal Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-[11px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-1 font-semibold">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <UserCog className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:border-amber-400 outline-none shadow-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-1 font-semibold">
                  Personal Email ID <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={profileEmail}
                    onChange={(e) => setProfileEmail(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:border-amber-400 outline-none shadow-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-1 font-semibold">
                  Mobile / Phone Number
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                    placeholder="+1 (555) 234-5678"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:border-amber-400 outline-none shadow-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-1 font-semibold">
                  Customer ID (Fixed)
                </label>
                <div className="relative">
                  <ShieldCheck className="w-4 h-4 text-amber-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    disabled
                    value={currentUser.id}
                    className="w-full pl-10 pr-3.5 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono text-amber-700 dark:text-amber-400 font-bold outline-none cursor-not-allowed"
                  />
                </div>
              </div>
            </div>

            {/* Shipping & Delivery Address */}
            <div className="space-y-3 pt-2">
              <h4 className="text-xs font-mono uppercase text-slate-600 dark:text-slate-400 font-bold flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-amber-500" />
                <span>Primary Book Delivery &amp; Billing Address</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-mono text-slate-500 mb-1">Street Address</label>
                  <input
                    type="text"
                    placeholder="e.g. 742 Evergreen Terrace, Apt 4B"
                    value={profileAddress}
                    onChange={(e) => setProfileAddress(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-slate-500 mb-1">City</label>
                  <input
                    type="text"
                    placeholder="e.g. Alexandria"
                    value={profileCity}
                    onChange={(e) => setProfileCity(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-slate-500 mb-1">PIN / Postal Code</label>
                  <input
                    type="text"
                    placeholder="e.g. 700073"
                    value={profileZip}
                    onChange={(e) => setProfileZip(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white outline-none focus:border-amber-400"
                  />
                </div>
              </div>
            </div>

            {/* Reading Goal & Bio */}
            <div className="space-y-4 pt-2">
              <h4 className="text-xs font-mono uppercase text-slate-600 dark:text-slate-400 font-bold flex items-center gap-1.5">
                <BookMarked className="w-4 h-4 text-amber-500" />
                <span>Literary Interests &amp; Reading Profile</span>
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-1 font-semibold flex items-center gap-1">
                    <Target className="w-3.5 h-3.5 text-amber-500" />
                    <span>Annual Reading Goal (Books/Year)</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="365"
                    value={profileGoal}
                    onChange={(e) => setProfileGoal(Number(e.target.value) || 1)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-mono text-slate-900 dark:text-white outline-none focus:border-amber-400"
                  />
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    You've ordered {myOrders.reduce((sum, o) => sum + o.items.reduce((s, it) => s + it.quantity, 0), 0)} book copy/copies towards your target.
                  </span>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-[11px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-1 font-semibold">
                    Reader Bio &amp; Literary Manifesto
                  </label>
                  <textarea
                    rows={2}
                    value={profileBio}
                    onChange={(e) => setProfileBio(e.target.value)}
                    placeholder="Tell our curators and community what genres and periods you enjoy exploring..."
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white outline-none focus:border-amber-400 resize-none shadow-sm"
                  />
                </div>
              </div>

              {/* Genre Preferences */}
              <div>
                <label className="block text-[11px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-2 font-semibold flex items-center gap-1.5">
                  <Heart className="w-3.5 h-3.5 text-rose-500" />
                  <span>Favorite Genres for Tailored Catalog Recommendations</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {GENRE_OPTIONS.map((genre) => {
                    const isSelected = profileGenres.includes(genre);
                    return (
                      <button
                        key={genre}
                        type="button"
                        onClick={() => handleToggleGenre(genre)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                          isSelected
                            ? 'bg-amber-400 text-slate-950 shadow-sm'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3" />}
                        <span>{genre}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Account Password & Security */}
            <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <h4 className="text-xs font-mono uppercase text-slate-600 dark:text-slate-400 font-bold flex items-center gap-1.5">
                <Lock className="w-4 h-4 text-amber-500" />
                <span>Account Password &amp; Credentials</span>
              </h4>

              <div className="max-w-md">
                <label className="block text-[11px] font-mono text-slate-500 mb-1">
                  Update Account Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter new password"
                    value={profilePassword}
                    onChange={(e) => setProfilePassword(e.target.value)}
                    className="w-full pl-10 pr-10 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white outline-none focus:border-amber-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                  >
                    {showPassword ? <EyeOffIcon className="w-4 h-4" /> : <EyeIcon className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Notification Preferences */}
            <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <h4 className="text-xs font-mono uppercase text-slate-600 dark:text-slate-400 font-bold flex items-center gap-1.5">
                <Bell className="w-4 h-4 text-amber-500" />
                <span>Patron Alerts &amp; Digest Settings</span>
              </h4>

              <div className="space-y-2">
                <label className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifyRestock}
                    onChange={(e) => setNotifyRestock(e.target.checked)}
                    className="rounded text-amber-500 focus:ring-amber-400"
                  />
                  <div>
                    <span className="text-xs font-semibold text-slate-900 dark:text-white block">
                      Immediate Demanded Book Restock SMS &amp; Email
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Alert me the exact moment an out-of-stock book I demanded arrives in our store intake.
                    </span>
                  </div>
                </label>

                <label className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifyDigest}
                    onChange={(e) => setNotifyDigest(e.target.checked)}
                    className="rounded text-amber-500 focus:ring-amber-400"
                  />
                  <div>
                    <span className="text-xs font-semibold text-slate-900 dark:text-white block">
                      Weekly Curatorial Folio &amp; Member 5% Cashback Summary
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Receive weekly rare book recommendations and loyalty credit balance updates.
                    </span>
                  </div>
                </label>
              </div>
            </div>

            {/* Bottom Save Action */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
              <button
                type="button"
                onClick={handleResetProfile}
                className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Cancel / Reset
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold shadow-md shadow-amber-400/20 transition-all flex items-center gap-2 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Save Profile Changes</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Tab 6: Review & Feedback */}
      {activeTab === 'review' && (
        <form onSubmit={handleReviewSubmit} className="p-6 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 space-y-4 shadow-sm dark:shadow-none">
          <div className="space-y-1">
            <h3 className="text-base font-serif font-bold text-slate-900 dark:text-white">
              Submit Reader Review &amp; Store Feedback
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Your verified review helps fellow book lovers discover outstanding literature.
            </p>
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-1 font-semibold">
              Star Rating
            </label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewRating(star)}
                  className="p-1 text-amber-500 dark:text-amber-400 hover:scale-110 transition-transform cursor-pointer"
                >
                  <Star
                    className={`w-6 h-6 ${
                      star <= reviewRating ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-700'
                    }`}
                  />
                </button>
              ))}
              <span className="text-xs font-mono text-amber-700 dark:text-amber-400 font-semibold ml-2">
                {reviewRating} of 5 Stars
              </span>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-1 font-semibold">
              Book Title or Department (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. The Shadow of the Wind, or General Store Experience"
              value={reviewBookTitle}
              onChange={(e) => setReviewBookTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:border-amber-500 dark:focus:border-amber-400 outline-none shadow-sm"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-1 font-semibold">
              Your Written Impressions
            </label>
            <textarea
              rows={4}
              required
              placeholder="Share your thoughts on the edition, customer service, or catalog selection..."
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              className="w-full p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:border-amber-500 dark:focus:border-amber-400 outline-none resize-none shadow-sm"
            />
          </div>

          <button
            type="submit"
            className="px-6 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl shadow-md transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Publish Reader Review</span>
          </button>
        </form>
      )}
    </div>
  );
};

// Simple eye icon components for clean inline toggle without extra dependencies
const EyeIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const EyeOffIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
    <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
    <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
    <line x1="2" x2="22" y1="2" y2="22" />
  </svg>
);
