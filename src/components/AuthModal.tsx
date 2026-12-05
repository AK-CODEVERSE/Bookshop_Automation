import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UserRole, Book, User } from '../types';
import { useStore } from '../context/StoreContext';
import { DEMO_USERS } from '../data/initialData';
import {
  X,
  UserCheck,
  Store,
  Truck,
  ShieldCheck,
  LogIn,
  UserPlus,
  KeyRound,
  Mail,
  User as UserIcon,
  Phone,
  MapPin,
  Eye,
  EyeOff,
  Sparkles,
  Gift,
  CheckCircle2,
  Users,
  ShoppingBag,
  Zap
} from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultRole?: UserRole;
  initialMode?: 'login' | 'signup';
  pendingCartItem?: {
    book: Book;
    quantity: number;
    isBuyNow?: boolean;
  } | null;
  onAuthSuccess?: (user: User) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  defaultRole = 'customer',
  initialMode = 'login',
  pendingCartItem,
  onAuthSuccess
}) => {
  const { login, signUp, showToast, registeredUsers } = useStore();
  const [activeRole, setActiveRole] = useState<UserRole>(defaultRole);
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode);

  // Form fields for personal email login & registration
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [vendorCompany, setVendorCompany] = useState('');

  // Sync when props change
  useEffect(() => {
    setActiveRole(defaultRole);
    setMode(initialMode);
    if (initialMode === 'login' && defaultRole === 'customer') {
      setEmail('');
    }
  }, [defaultRole, initialMode, isOpen]);

  if (!isOpen) return null;

  const handleRoleSelect = (role: UserRole) => {
    setActiveRole(role);
    if (role !== 'customer') {
      setEmail(DEMO_USERS[role]?.email || '');
    } else {
      setEmail('');
    }
  };

  const handleQuickDemo = async (role: UserRole) => {
    const demo = DEMO_USERS[role];
    const user = await login(demo.email, role);
    if (user) {
      onAuthSuccess?.(user);
      onClose();
    }
  };

  const handleSelectExistingAccount = async (userEmail: string, role: UserRole) => {
    const user = await login(userEmail, role);
    if (user) {
      onAuthSuccess?.(user);
      onClose();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !cleanEmail.includes('@')) {
      showToast('Please enter a valid personal email address (e.g. name@domain.com)');
      return;
    }

    if (mode === 'login') {
      const user = await login(cleanEmail, activeRole, password);
      if (user) {
        onAuthSuccess?.(user);
        onClose();
      }
    } else {
      if (!name.trim()) {
        showToast('Please enter your full name');
        return;
      }
      const newUser = await signUp({
        name: name.trim(),
        email: cleanEmail,
        role: activeRole,
        password: password || undefined,
        phone: phone.trim() || undefined,
        address: address.trim() || undefined,
        vendorCompany: activeRole === 'vendor' ? vendorCompany.trim() || 'Independent Press' : undefined
      });
      if (newUser) {
        onAuthSuccess?.(newUser);
        onClose();
      }
    }
  };

  const rolesConfig = [
    {
      role: 'customer' as UserRole,
      title: 'Customer',
      icon: UserCheck,
      badge: 'Patron',
      description: 'Sign up with your personal email, earn 5% member credits, browse book availability, and order.'
    },
    {
      role: 'shopkeeper' as UserRole,
      title: 'Shopkeeper',
      icon: Store,
      badge: 'Staff',
      description: 'Point-of-Sale cashier billing, receive shipments into inventory, and manage stock.'
    },
    {
      role: 'vendor' as UserRole,
      title: 'Vendor',
      icon: Truck,
      badge: 'Supplier',
      description: 'Fulfill store procurement orders, manage wholesale catalog, and track dispatches.'
    },
    {
      role: 'manager' as UserRole,
      title: 'Manager',
      icon: ShieldCheck,
      badge: 'Operations',
      description: 'Store revenue analytics, purchase order budgets, and demand backlog intelligence.'
    }
  ];

  // Registered customers list for fast access if desired
  const registeredCustomers = registeredUsers.filter((u) => u.role === activeRole);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto transition-colors">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ duration: 0.25 }}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-xl w-full p-6 sm:p-8 shadow-2xl relative text-slate-900 dark:text-slate-100 my-8"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="space-y-1 mb-5">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" />
            <span className="text-[10px] font-mono tracking-widest uppercase text-amber-700 dark:text-amber-400 font-bold">
              {pendingCartItem ? 'Customer Bag · Account Required' : 'Alexandria Bookstore Account Access'}
            </span>
          </div>
          <h2 className="text-2xl font-serif font-black text-slate-900 dark:text-white">
            {pendingCartItem
              ? mode === 'login'
                ? 'Sign In to Add to Bag'
                : 'Register Customer ID to Add to Bag'
              : mode === 'login'
              ? 'Sign In to Your Account'
              : 'Create Your Customer Membership'}
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {pendingCartItem
              ? 'Sign in or register with your email ID to link this item to your personal Customer ID, save your bag, and earn 5% member credits.'
              : activeRole === 'customer'
              ? mode === 'login'
                ? 'Sign in with your registered email ID to track purchase orders, view invoices, and spend credits.'
                : 'Sign up with your personal email address to receive an instant ₹250 welcome gift and 5% cash-back.'
              : `Access the operational ${activeRole} workspace and management portal.`}
          </p>
        </div>

        {/* Pending Cart Item Alert Banner */}
        {pendingCartItem && (
          <div className="p-3.5 bg-gradient-to-r from-amber-500/15 via-amber-400/10 to-amber-500/5 rounded-2xl border border-amber-400/40 mb-5 flex items-center justify-between gap-3 text-xs shadow-sm">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={pendingCartItem.book.cover}
                alt={pendingCartItem.book.title}
                className="w-12 h-16 object-cover rounded-xl border border-amber-300 dark:border-amber-500/30 shadow-md shrink-0"
              />
              <div className="min-w-0">
                <span className="text-[10px] font-mono uppercase font-bold text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
                  <ShoppingBag className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span>Adding to Cart with Customer ID</span>
                </span>
                <div className="font-serif font-bold text-slate-900 dark:text-white truncate text-sm mt-0.5">
                  {pendingCartItem.quantity}x {pendingCartItem.book.title}
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-400 font-mono mt-0.5">
                  ₹{(pendingCartItem.book.price * pendingCartItem.quantity).toFixed(2)} · Earn +₹{(pendingCartItem.book.price * pendingCartItem.quantity * 0.05).toFixed(2)} credits
                </div>
              </div>
            </div>
            <div className="text-right shrink-0">
              <span className="text-[10px] font-mono uppercase px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 font-bold shadow-sm inline-block">
                Link Customer ID
              </span>
            </div>
          </div>
        )}

        {/* Mode Switcher Tabs (Sign In / Register) */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 mb-5 gap-6 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`pb-2.5 transition-colors relative cursor-pointer flex items-center gap-1.5 ${
              mode === 'login'
                ? 'text-amber-700 dark:text-amber-400 font-bold'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Sign In with Email</span>
            {mode === 'login' && (
              <motion.div
                layoutId="authModalTabUnderline"
                className="absolute bottom-0 inset-x-0 h-0.5 bg-amber-500 dark:bg-amber-400"
              />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMode('signup')}
            className={`pb-2.5 transition-colors relative cursor-pointer flex items-center gap-1.5 ${
              mode === 'signup'
                ? 'text-amber-700 dark:text-amber-400 font-bold'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Create New Account</span>
            {mode === 'signup' && (
              <motion.div
                layoutId="authModalTabUnderline"
                className="absolute bottom-0 inset-x-0 h-0.5 bg-amber-500 dark:bg-amber-400"
              />
            )}
          </button>
        </div>

        {/* Role Selector Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
          {rolesConfig.map((r) => {
            const Icon = r.icon;
            const isSelected = activeRole === r.role;
            return (
              <button
                key={r.role}
                type="button"
                onClick={() => handleRoleSelect(r.role)}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'border-amber-400 bg-amber-50/70 dark:bg-amber-400/10 shadow-sm ring-1 ring-amber-400'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                      isSelected
                        ? 'bg-amber-400 text-slate-950 font-bold'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-slate-200/60 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-semibold">
                    {r.badge}
                  </span>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">{r.title}</h4>
                  <p className="text-[10px] text-slate-500 line-clamp-1">{r.role === 'customer' ? 'Patron reader' : 'Staff'}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Welcome Bonus Notice for Customer Signup */}
        {mode === 'signup' && activeRole === 'customer' && (
          <div className="p-3 bg-gradient-to-r from-amber-500/10 via-amber-400/5 to-transparent border border-amber-400/30 rounded-xl mb-4 flex items-center gap-3 text-xs">
            <div className="w-8 h-8 rounded-lg bg-amber-400/20 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Gift className="w-4 h-4" />
            </div>
            <div>
              <strong className="text-amber-800 dark:text-amber-300 block font-serif">
                Instant ₹250.00 Membership Welcome Gift!
              </strong>
              <p className="text-slate-600 dark:text-slate-400 text-[11px]">
                Upon completing registration, your new account is immediately credited with ₹250 and 200 Loyalty Points.
              </p>
            </div>
          </div>
        )}

        {/* Main Authentication Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'signup' && (
            <div>
              <label className="block text-[11px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-1 font-semibold">
                Full Name <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  placeholder="e.g. Julian Ross"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:border-amber-500 dark:focus:border-amber-400 outline-none transition-colors shadow-sm"
                />
              </div>
            </div>
          )}

          {/* Personal Email Address Field */}
          <div>
            <label className="block text-[11px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-1 font-semibold">
              Personal Email ID <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                placeholder={
                  activeRole === 'customer'
                    ? 'yourname@example.com (e.g. pakhirab613@gmail.com)'
                    : DEMO_USERS[activeRole]?.email
                }
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:border-amber-500 dark:focus:border-amber-400 outline-none transition-colors shadow-sm"
              />
            </div>
          </div>

          {/* Password Field */}
          <div>
            <div className="flex justify-between mb-1 text-[11px] font-mono uppercase text-slate-600 dark:text-slate-400 font-semibold">
              <span>Password</span>
              {mode === 'login' && <span className="text-amber-700 dark:text-amber-400/80">Demo: any value</span>}
            </div>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-10 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:border-amber-500 dark:focus:border-amber-400 outline-none transition-colors shadow-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Customer-specific registration fields */}
          {mode === 'signup' && activeRole === 'customer' && (
            <>
              <div>
                <label className="block text-[11px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-1 font-semibold">
                  Phone Number (for Delivery SMS)
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    placeholder="+1 (555) 234-5678"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:border-amber-500 dark:focus:border-amber-400 outline-none transition-colors shadow-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-1 font-semibold">
                  Delivery / Mailing Address
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="e.g. 742 Evergreen Terrace, Springfield"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:border-amber-500 dark:focus:border-amber-400 outline-none transition-colors shadow-sm"
                  />
                </div>
              </div>
            </>
          )}

          {/* Vendor specific registration field */}
          {mode === 'signup' && activeRole === 'vendor' && (
            <div>
              <label className="block text-[11px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-1 font-semibold">
                Publisher / Wholesale Company Name
              </label>
              <input
                type="text"
                placeholder="e.g. Oxford Academic Distributors"
                value={vendorCompany}
                onChange={(e) => setVendorCompany(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:border-amber-500 dark:focus:border-amber-400 outline-none transition-colors shadow-sm"
              />
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full py-3 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-amber-400/20 transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
          >
            {mode === 'login' ? (
              <>
                <span>Sign In as {activeRole.toUpperCase()}</span>
                <LogIn className="w-4 h-4" />
              </>
            ) : (
              <>
                <span>Register Account &amp; Claim ₹250 Credit</span>
                <UserPlus className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Existing Accounts Quick Switcher (Helpful for testing multiple customer profiles) */}
        {registeredCustomers.length > 0 && mode === 'login' && (
          <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block mb-2 flex items-center gap-1.5">
              <Users className="w-3 h-3 text-amber-500" />
              <span>Available {activeRole} Accounts</span>
            </span>
            <div className="flex flex-wrap gap-1.5">
              {registeredCustomers.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => handleSelectExistingAccount(u.email, u.role)}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-[11px] font-mono border border-slate-200 dark:border-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <img src={u.avatar} alt={u.name} className="w-3.5 h-3.5 rounded-full object-cover" />
                  <span>{u.name}</span>
                  <span className="text-slate-400 text-[9px]">({u.email})</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 1-Click Demo Shortcut */}
        <div className="mt-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-850">
          <span>Testing or reviewing?</span>
          <button
            type="button"
            onClick={() => handleQuickDemo(activeRole)}
            className="text-amber-700 dark:text-amber-400 hover:underline font-mono text-[11px] font-semibold cursor-pointer"
          >
            1-Click Demo Login as {activeRole} →
          </button>
        </div>
      </motion.div>
    </div>
  );
};
