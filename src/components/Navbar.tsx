import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useStore } from '../context/StoreContext';
import { UserRole } from '../types';
import { ThemeToggle } from './ThemeToggle';
import {
  BookOpen,
  ShoppingBag,
  UserCheck,
  Store,
  Truck,
  ShieldCheck,
  ChevronDown,
  Sparkles,
  Coins,
  LogIn,
  Layers,
  Cloud
} from 'lucide-react';

interface NavbarProps {
  onOpenCart: () => void;
  onOpenPortal: () => void;
  onOpenAuth: (role?: UserRole, mode?: 'login' | 'signup') => void;
  onOpenDrive: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenCart,
  onOpenPortal,
  onOpenAuth,
  onOpenDrive
}) => {
  const { currentUser, switchRole, cartItemCount, cartTotal } = useStore();
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);

  const roleIcons = {
    customer: UserCheck,
    shopkeeper: Store,
    vendor: Truck,
    manager: ShieldCheck
  };

  const ActiveRoleIcon = currentUser ? roleIcons[currentUser.role] : UserCheck;

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#faf8f5]/90 dark:bg-slate-950/90 backdrop-blur-md border-b border-amber-900/10 dark:border-slate-800/80 transition-colors duration-200 shadow-sm dark:shadow-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <div
          onClick={() => scrollToSection('hero')}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-500 text-slate-950 flex items-center justify-center font-black shadow-lg shadow-amber-400/20 group-hover:scale-105 transition-transform">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-serif font-black text-xl tracking-tight text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                ALEXANDRIA
              </span>
              <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-amber-400/15 dark:bg-amber-400/10 text-amber-700 dark:text-amber-400 border border-amber-400/30 dark:border-amber-400/20 font-bold">
                Guild
              </span>
            </div>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 block tracking-widest uppercase font-mono">
              Booksellers &amp; Fine Literature
            </span>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-600 dark:text-slate-300">
          <button
            onClick={() => scrollToSection('hero')}
            className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors cursor-pointer"
          >
            Home
          </button>
          <button
            onClick={() => scrollToSection('catalog')}
            className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors cursor-pointer"
          >
            Book Catalog
          </button>
          <button
            onClick={() => scrollToSection('membership')}
            className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors cursor-pointer"
          >
            Membership Perks
          </button>
          <button
            onClick={() => scrollToSection('reviews')}
            className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors cursor-pointer"
          >
            Reader Reviews
          </button>
          <button
            onClick={() => scrollToSection('faq')}
            className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors cursor-pointer"
          >
            FAQ
          </button>
        </nav>

        {/* Right Actions: Theme Toggle, Role Switcher, Cart & Portal */}
        <div className="flex items-center gap-2.5">
          {/* Light / Dark Mode Toggle */}
          <ThemeToggle />

          {/* Active Role Portal Switcher & Badge */}
          {currentUser ? (
            <div className="relative">
              <button
                onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
                className="flex items-center gap-2 p-1.5 pl-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-amber-400/50 dark:hover:border-slate-700 text-xs text-slate-800 dark:text-white transition-all cursor-pointer shadow-sm"
              >
                <ActiveRoleIcon className="w-4 h-4 text-amber-500 dark:text-amber-400" />
                <div className="text-left hidden sm:block">
                  <div className="text-[11px] font-bold capitalize leading-tight flex items-center gap-1">
                    <span>{currentUser.role}</span>
                    <span className="text-slate-500 dark:text-slate-400 font-normal">({currentUser.name.split(' ')[0]})</span>
                  </div>
                  {currentUser.role === 'customer' && (
                    <div className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5">
                      <Coins className="w-2.5 h-2.5" />
                      <span>₹{currentUser.membershipCredits.toFixed(2)}</span>
                    </div>
                  )}
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 ml-0.5" />
              </button>

              {/* Role Dropdown */}
              <AnimatePresence>
                {roleDropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-56 p-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl z-50 space-y-1"
                  >
                    <div className="px-3 py-1.5 text-[10px] font-mono uppercase text-slate-400 dark:text-slate-500 border-b border-slate-100 dark:border-slate-800 font-semibold">
                      Switch Role Portal (1-Click)
                    </div>

                    {(['customer', 'shopkeeper', 'vendor', 'manager'] as const).map((r) => {
                      const Icon = roleIcons[r];
                      const isSelected = currentUser.role === r;
                      return (
                        <button
                          key={r}
                          onClick={() => {
                            switchRole(r);
                            setRoleDropdownOpen(false);
                          }}
                          className={`w-full p-2 rounded-xl text-left text-xs flex items-center justify-between transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-amber-400 text-slate-950 font-bold'
                              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <Icon className="w-3.5 h-3.5" />
                            <span className="capitalize">{r}</span>
                          </div>
                          {isSelected && <span className="text-[10px]">Active</span>}
                        </button>
                      );
                    })}

                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1">
                      <button
                        onClick={() => {
                          setRoleDropdownOpen(false);
                          onOpenPortal();
                        }}
                        className="w-full py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-white rounded-xl text-xs font-semibold text-center transition-colors cursor-pointer"
                      >
                        Open Full Dashboard
                      </button>
                      <button
                        onClick={() => {
                          setRoleDropdownOpen(false);
                          onOpenAuth('customer', 'login');
                        }}
                        className="w-full py-1 text-[11px] text-amber-700 dark:text-amber-400 hover:underline text-center font-medium cursor-pointer block"
                      >
                        Switch Account / Email Login
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <button
              onClick={() => onOpenAuth('customer', 'login')}
              className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-amber-400 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-amber-600 dark:hover:text-white transition-colors flex items-center gap-1.5 shadow-sm"
            >
              <LogIn className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
              <span>Sign In</span>
            </button>
          )}

          {/* Google Drive Trigger Button */}
          <button
            onClick={onOpenDrive}
            className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 hover:border-amber-400/40 text-xs font-semibold text-slate-800 dark:text-white transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
            title="Google Drive Archive & Sync"
          >
            <Cloud className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
            <span className="hidden lg:inline">Drive</span>
          </button>

          {/* Role Portal Trigger Button */}
          <button
            onClick={onOpenPortal}
            className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 hover:border-amber-400/40 text-xs font-semibold text-slate-800 dark:text-white transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
            <span className="hidden sm:inline">Role Portal</span>
          </button>

          {/* Shopping Cart Button */}
          <button
            onClick={onOpenCart}
            className="relative px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 transition-all shadow-md shadow-amber-400/20 flex items-center gap-2 cursor-pointer font-bold"
            title={cartItemCount > 0 ? `${cartItemCount} item(s) · ₹${cartTotal.toFixed(2)}` : 'Open Shopping Cart'}
          >
            <ShoppingBag className="w-4 h-4" />
            {cartItemCount > 0 && (
              <span className="text-xs font-mono font-black flex items-center gap-1.5">
                <span>{cartItemCount}</span>
                <span className="hidden lg:inline text-[11px] font-semibold">· ₹{cartTotal.toFixed(0)}</span>
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
