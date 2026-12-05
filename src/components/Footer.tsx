import React, { useState } from 'react';
import { Send, CheckCircle2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { UserRole } from '../types';

interface FooterProps {
  onOpenPortal: () => void;
  onOpenAuth: (role: UserRole) => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenPortal, onOpenAuth }) => {
  const { switchRole, showToast } = useStore();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribed(true);
    showToast('Subscribed! Use code LITERARY15 for 15% off your next purchase.');
  };

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#faf8f5] dark:bg-slate-950 border-t border-slate-200 dark:border-slate-850 pt-16 pb-12 text-slate-600 dark:text-slate-400 text-xs transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Newsletter Section */}
        <div className="p-8 rounded-3xl bg-amber-50/80 dark:bg-gradient-to-r dark:from-slate-900 dark:via-slate-850 dark:to-slate-900 border border-amber-200/80 dark:border-slate-800 shadow-md dark:shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center md:text-left">
            <span className="text-[10px] font-mono uppercase tracking-widest text-amber-700 dark:text-amber-400 font-bold">
              The Alexandria Gazette Dispatch
            </span>
            <h3 className="text-xl sm:text-2xl font-serif font-black text-slate-900 dark:text-white">
              Subscribe for First-Edition Notices &amp; Literary Treatises
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Receive rare volume announcements, curator essays, and a 15% promotional gift code.
            </p>
          </div>

          <form onSubmit={handleSubscribe} className="w-full md:w-auto flex items-center gap-2">
            {subscribed ? (
              <div className="px-4 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 font-bold text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>Code: LITERARY15 Active!</span>
              </div>
            ) : (
              <>
                <input
                  type="email"
                  required
                  placeholder="reader@domain.com"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  className="px-3.5 py-2.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:border-amber-500 dark:focus:border-amber-400 w-full sm:w-64 shadow-sm"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl shadow-md transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Join</span>
                </button>
              </>
            )}
          </form>
        </div>

        {/* 4 Column links grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand Col */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center font-black shadow-sm">
                A
              </div>
              <span className="font-serif font-black text-lg text-slate-900 dark:text-white">ALEXANDRIA</span>
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-xs">
              A bespoke bookselling, marketing, and inventory platform connecting readers,
              shopkeepers, and publishers.
            </p>
            <div className="text-[11px] text-slate-500 font-mono">
              Established MMXXIV · Alexandria Vault
            </div>
          </div>

          {/* Quick Navigation */}
          <div className="space-y-2">
            <h4 className="font-serif font-bold text-sm text-slate-900 dark:text-white">Curated Sections</h4>
            <ul className="space-y-1.5">
              <li>
                <button onClick={() => scrollTo('hero')} className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors cursor-pointer">
                  Frontispiece &amp; Gala
                </button>
              </li>
              <li>
                <button onClick={() => scrollTo('catalog')} className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors cursor-pointer">
                  Book Catalog &amp; Shelf Locator
                </button>
              </li>
              <li>
                <button onClick={() => scrollTo('membership')} className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors cursor-pointer">
                  Membership Perks &amp; Credits
                </button>
              </li>
              <li>
                <button onClick={() => scrollTo('reviews')} className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors cursor-pointer">
                  Reader Reviews
                </button>
              </li>
              <li>
                <button onClick={() => scrollTo('faq')} className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors cursor-pointer">
                  Operational FAQ
                </button>
              </li>
            </ul>
          </div>

          {/* Dedicated Portals */}
          <div className="space-y-2">
            <h4 className="font-serif font-bold text-sm text-slate-900 dark:text-white">Role Portals</h4>
            <ul className="space-y-1.5">
              <li>
                <button
                  onClick={() => {
                    switchRole('customer');
                    onOpenPortal();
                  }}
                  className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors cursor-pointer"
                >
                  Customer ID &amp; Orders Portal
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    switchRole('shopkeeper');
                    onOpenPortal();
                  }}
                  className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors cursor-pointer"
                >
                  Shopkeeper POS &amp; Stock Intake
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    switchRole('vendor');
                    onOpenPortal();
                  }}
                  className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors cursor-pointer"
                >
                  Vendor Supply Dispatches
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    switchRole('manager');
                    onOpenPortal();
                  }}
                  className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors cursor-pointer"
                >
                  Manager Sales Analytics &amp; POs
                </button>
              </li>
            </ul>
          </div>

          {/* Payment & Security badge */}
          <div className="space-y-2">
            <h4 className="font-serif font-bold text-sm text-slate-900 dark:text-white">Channels &amp; Security</h4>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              Real-time synchronization across in-store register counters and web orders.
            </p>
            <div className="pt-2 flex flex-wrap gap-2 text-[10px] font-mono text-slate-700 dark:text-slate-300">
              <span className="px-2 py-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded">Cards (Visa/MC/Amex)</span>
              <span className="px-2 py-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded">UPI &amp; QR Pay</span>
              <span className="px-2 py-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded">Counter Cash</span>
              <span className="px-2 py-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded">Patron Credits</span>
            </div>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="pt-8 border-t border-slate-200 dark:border-slate-850 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <p>© {new Date().getFullYear()} Alexandria Booksellers &amp; Commerce Platform. All rights reserved.</p>
          <div className="flex items-center gap-1">
            <span>Crafted for literary patrons, curators &amp; guild publishers</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
