import React from 'react';
import { motion } from 'motion/react';
import { Coins, UserCheck, Sparkles, Clock, ShieldCheck, ArrowRight } from 'lucide-react';

interface MembershipPerksSectionProps {
  onOpenAuth: () => void;
  onOpenDemandModal: () => void;
}

export const MembershipPerksSection: React.FC<MembershipPerksSectionProps> = ({
  onOpenAuth,
  onOpenDemandModal
}) => {
  const perks = [
    {
      icon: Coins,
      title: '5% Lifetime Cash Credits',
      desc: 'Accrue 5% cashback in dollar credits on every print, rare, or collectible edition purchase automatically.'
    },
    {
      icon: UserCheck,
      title: 'Unique Patron Customer ID',
      desc: 'Every registered reader receives a permanent Customer ID (e.g., CUST-8421) to track order history and accrued points.'
    },
    {
      icon: Clock,
      title: 'Priority Out-of-Stock Demand',
      desc: 'When a desired title is out of stock, your demand request immediately notifies our operations director and vendor network.'
    },
    {
      icon: ShieldCheck,
      title: 'Multi-Channel Checkout Flexibility',
      desc: 'Seamlessly pay via instant UPI QR, all credit/debit cards, or Cash on Counter reservation with member credits applied.'
    }
  ];

  return (
    <section id="membership" className="py-20 bg-slate-100/60 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-850 relative overflow-hidden transition-colors duration-200">
      <div className="absolute -top-32 right-10 w-96 h-96 bg-amber-500/10 dark:bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/15 dark:bg-amber-400/10 text-amber-800 dark:text-amber-400 text-xs font-mono border border-amber-400/30 dark:border-amber-400/20 font-medium shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>The Alexandria Patron Society</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-serif font-black text-slate-900 dark:text-white">
            Privileges of the Alexandria Guild
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
            Built to celebrate lifelong readers, collectors, and researchers.
            Enjoy perpetual rewards with every volume you bring home.
          </p>
        </div>

        {/* 4 Perk Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {perks.map((perk, idx) => {
            const Icon = perk.icon;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
                className="p-6 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-amber-400/60 dark:hover:border-amber-400/40 transition-all space-y-3 group shadow-sm dark:shadow-none"
              >
                <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-400/10 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-400/20 flex items-center justify-center group-hover:bg-amber-400 group-hover:text-slate-950 transition-colors">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-serif font-bold text-base text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                  {perk.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {perk.desc}
                </p>
              </motion.div>
            );
          })}
        </div>

        {/* Action strip */}
        <div className="mt-12 p-6 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
          <div className="space-y-0.5 text-center sm:text-left">
            <div className="text-sm font-bold text-slate-900 dark:text-white">Not yet registered with a Patron ID?</div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Sign up today and receive an immediate <strong className="text-amber-600 dark:text-amber-400">₹250.00 Welcome Credit</strong> to use on your first book order!
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={onOpenAuth}
              className="px-5 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl shadow-md transition-colors flex items-center gap-1.5"
            >
              <span>Join Alexandria Free</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
