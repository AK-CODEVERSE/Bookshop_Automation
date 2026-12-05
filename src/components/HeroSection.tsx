import React from 'react';
import { motion } from 'motion/react';
import { BookOpen, Sparkles, ArrowRight, Star, Coins } from 'lucide-react';
import { useStore } from '../context/StoreContext';

interface HeroSectionProps {
  onOpenCatalog: () => void;
  onOpenPortal: () => void;
  onOpenAuth: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onOpenCatalog,
  onOpenPortal,
  onOpenAuth
}) => {
  const { currentUser, switchRole } = useStore();

  return (
    <section id="hero" className="relative pt-10 pb-20 overflow-hidden transition-colors duration-200">
      {/* Ambient background glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-amber-500/10 dark:bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 left-10 w-72 h-72 bg-amber-600/5 dark:bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Promotional Fair Banner */}
        <motion.div
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-3xl mx-auto mb-8 p-1 rounded-2xl bg-gradient-to-r from-amber-500/25 via-amber-400/40 to-amber-500/25 border border-amber-500/30 shadow-md"
        >
          <div className="bg-white/95 dark:bg-slate-950/90 rounded-xl px-4 py-2.5 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left shadow-sm">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-mono font-black uppercase">
                Literary Gala
              </span>
              <span className="text-xs text-slate-700 dark:text-slate-200">
                Autumn Book Fair: <strong className="text-amber-600 dark:text-amber-400">15% Off</strong> all hardcover editions + <strong>2x Patron Credits</strong>!
              </span>
            </div>
            <button
              onClick={onOpenCatalog}
              className="text-xs text-amber-700 dark:text-amber-400 font-bold hover:underline flex items-center gap-1 shrink-0"
            >
              <span>Explore Deals</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Editorial Copy */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 dark:bg-slate-900 border border-amber-200 dark:border-slate-800 text-xs font-mono text-amber-800 dark:text-amber-400 shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>The Premier Literary &amp; Fine Books Guild</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-black tracking-tight text-slate-900 dark:text-white leading-[1.15]">
              Where Forgotten Words Meet <span className="text-amber-600 dark:text-amber-400 italic">Curious Minds.</span>
            </h1>

            <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed max-w-2xl font-sans">
              Discover immortal classics, philosophical treatises, and cutting-edge science.
              Every purchase earns <strong className="text-slate-900 dark:text-white">5% cash credits</strong> linked to your
              unique Patron ID, with multi-channel checkout across <strong>Cash, Cards, and Instant UPI</strong>.
            </p>

            {/* CTA Group */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={onOpenCatalog}
                className="px-6 py-3.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-amber-400/25 transition-all flex items-center gap-2 cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                <span>Browse Store Catalog</span>
              </button>

              <button
                onClick={onOpenPortal}
                className="px-6 py-3.5 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-850 text-slate-800 dark:text-white border border-slate-200 dark:border-slate-800 hover:border-amber-400/40 font-semibold text-xs sm:text-sm rounded-xl transition-all flex items-center gap-2 cursor-pointer shadow-sm"
              >
                <span>Launch Role Portal</span>
                <span className="capitalize text-amber-700 dark:text-amber-400 font-mono text-xs">
                  ({currentUser?.role || 'Guest'})
                </span>
              </button>
            </div>

            {/* Fast 4-Role Demo Switcher */}
            <div className="p-4 bg-white/90 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800/80 rounded-2xl max-w-xl space-y-2 shadow-sm">
              <span className="text-[10px] font-mono uppercase text-slate-500 dark:text-slate-400 tracking-wider block font-semibold">
                Quick Portal Switcher (Test all 4 roles immediately):
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { role: 'customer', label: 'Customer', desc: 'Shop & Credits' },
                  { role: 'shopkeeper', label: 'Shopkeeper', desc: 'Cashier POS' },
                  { role: 'vendor', label: 'Vendor', desc: 'Distributor' },
                  { role: 'manager', label: 'Manager', desc: 'Sales Analytics' }
                ].map((item) => (
                  <button
                    key={item.role}
                    onClick={() => {
                      switchRole(item.role as any);
                      onOpenPortal();
                    }}
                    className={`p-2 rounded-xl text-left border text-xs transition-all cursor-pointer ${
                      currentUser?.role === item.role
                        ? 'bg-amber-100/70 dark:bg-amber-400/10 border-amber-400 text-amber-900 dark:text-white shadow-sm'
                        : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="font-bold text-xs capitalize text-slate-900 dark:text-white">{item.label}</div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">{item.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Right Visual Book Stack */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-5 relative"
          >
            <div className="relative mx-auto max-w-sm">
              {/* Decorative Book Card 1 */}
              <div className="relative z-20 rounded-2xl overflow-hidden shadow-2xl border border-amber-400/30 bg-white dark:bg-slate-900 group">
                <img
                  src="https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80"
                  alt="The Shadow of the Wind"
                  className="w-full h-80 object-cover object-center group-hover:scale-105 transition-transform duration-500"
                />
                <div className="p-5 bg-gradient-to-t from-slate-950 via-slate-950/90 to-transparent">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-mono text-amber-400 uppercase tracking-widest font-semibold">
                      Bestseller Edition
                    </span>
                    <div className="flex items-center gap-1 text-amber-400 text-xs">
                      <Star className="w-3.5 h-3.5 fill-amber-400" />
                      <span className="font-bold">4.9</span>
                    </div>
                  </div>
                  <h3 className="font-serif font-black text-lg text-white">The Shadow of the Wind</h3>
                  <p className="text-xs text-slate-300">Carlos Ruiz Zafón · Hardcover</p>

                  <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="text-lg font-serif font-black text-amber-400">₹799.00</span>
                      <span className="text-xs text-slate-400 line-through ml-2">₹950.00</span>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[11px] font-mono">
                      ● In Stock
                    </span>
                  </div>
                </div>
              </div>

              {/* Floating perk card */}
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -bottom-6 -left-6 z-30 p-4 rounded-2xl bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 shadow-xl backdrop-blur-md flex items-center gap-3"
              >
                <div className="w-10 h-10 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center font-bold shadow-sm">
                  <Coins className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">5% Loyalty Credits</div>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">Awarded automatically per order</p>
                </div>
              </motion.div>

              {/* Floating stock update indicator */}
              <motion.div
                animate={{ y: [0, 6, 0] }}
                transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -top-4 -right-4 z-30 p-3 rounded-2xl bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 shadow-xl backdrop-blur-md flex items-center gap-2"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-ping" />
                <span className="text-xs font-mono font-medium text-slate-800 dark:text-slate-200">Real-Time Stock Sync</span>
              </motion.div>
            </div>
          </motion.div>
        </div>

        {/* Feature stats strip */}
        <div className="mt-16 pt-8 border-t border-slate-200 dark:border-slate-800/80 grid grid-cols-2 md:grid-cols-4 gap-6 text-center sm:text-left">
          <div className="space-y-1">
            <span className="text-2xl font-serif font-black text-amber-600 dark:text-amber-400">10,000+</span>
            <div className="text-xs font-semibold text-slate-900 dark:text-white">Curated Volumes</div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Rare prints, classics, and treatises</p>
          </div>
          <div className="space-y-1">
            <span className="text-2xl font-serif font-black text-amber-600 dark:text-amber-400">5% Cashback</span>
            <div className="text-xs font-semibold text-slate-900 dark:text-white">Member Credits</div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Accrued automatically on checkout</p>
          </div>
          <div className="space-y-1">
            <span className="text-2xl font-serif font-black text-amber-600 dark:text-amber-400">4 Channels</span>
            <div className="text-xs font-semibold text-slate-900 dark:text-white">Instant Payment</div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Cash, Cards, UPI, and Digital Wallets</p>
          </div>
          <div className="space-y-1">
            <span className="text-2xl font-serif font-black text-amber-600 dark:text-amber-400">Direct Restock</span>
            <div className="text-xs font-semibold text-slate-900 dark:text-white">Vendor Integration</div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Out-of-stock demands routed to suppliers</p>
          </div>
        </div>
      </div>
    </section>
  );
};
