import React from 'react';
import { motion } from 'motion/react';
import { useStore } from '../context/StoreContext';
import { UserRole, Book } from '../types';
import { CustomerPortal } from './CustomerPortal';
import { ShopkeeperPortal } from './ShopkeeperPortal';
import { VendorPortal } from './VendorPortal';
import { ManagerPortal } from './ManagerPortal';
import { ThemeToggle } from './ThemeToggle';
import {
  X,
  UserCheck,
  Store,
  Truck,
  ShieldCheck,
  LogOut
} from 'lucide-react';

interface RolePortalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenDemandModal: () => void;
  onOpenCheckout: () => void;
  onViewInvoice: (orderId: string) => void;
  onOpenAuth: () => void;
  onOpenPreview?: (book: Book) => void;
  onBuyNow?: (book: Book, quantity: number) => void;
}

export const RolePortalModal: React.FC<RolePortalModalProps> = ({
  isOpen,
  onClose,
  onOpenDemandModal,
  onOpenCheckout,
  onViewInvoice,
  onOpenAuth,
  onOpenPreview,
  onBuyNow
}) => {
  const { currentUser, switchRole, logout } = useStore();

  if (!isOpen) return null;

  const roles = [
    { id: 'customer' as UserRole, label: 'Customer', icon: UserCheck },
    { id: 'shopkeeper' as UserRole, label: 'Shopkeeper', icon: Store },
    { id: 'vendor' as UserRole, label: 'Vendor', icon: Truck },
    { id: 'manager' as UserRole, label: 'Manager', icon: ShieldCheck }
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-slate-950/85 backdrop-blur-md flex items-start justify-center p-3 sm:p-6 overflow-y-auto transition-colors">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 20 }}
        transition={{ duration: 0.25 }}
        className="bg-[#fcfbf9] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-6xl w-full p-4 sm:p-8 shadow-2xl relative text-slate-900 dark:text-slate-100 my-6 space-y-6"
      >
        {/* Top Control Bar with 1-Click Role Switcher */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center font-black shadow-sm">
              A
            </div>
            <div>
              <span className="text-[11px] font-mono text-amber-700 dark:text-amber-400 uppercase tracking-wider font-semibold">
                Alexandria Literary Guild Operations
              </span>
              <h1 className="text-xl font-serif font-black text-slate-900 dark:text-white">
                Active Role Portal:{' '}
                <span className="capitalize text-amber-600 dark:text-amber-400">
                  {currentUser?.role || 'Guest'}
                </span>
              </h1>
            </div>
          </div>

          {/* Quick 1-click Role Switcher Buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex p-1 bg-slate-100 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
              {roles.map((r) => {
                const Icon = r.icon;
                const isActive = currentUser?.role === r.id;
                return (
                  <button
                    key={r.id}
                    onClick={() => switchRole(r.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                      isActive
                        ? 'bg-amber-400 text-slate-950 font-bold shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{r.label}</span>
                  </button>
                );
              })}
            </div>

            <ThemeToggle />

            <button
              onClick={() => {
                logout();
                onOpenAuth();
              }}
              className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-amber-400 text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white transition-colors cursor-pointer shadow-sm"
              title="Switch Account / Sign In"
            >
              <LogOut className="w-4 h-4" />
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white transition-colors cursor-pointer shadow-sm"
              title="Close Portal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Portal Body based on active role */}
        <div className="pt-2">
          {currentUser?.role === 'customer' && (
            <CustomerPortal
              onOpenDemandModal={onOpenDemandModal}
              onOpenCheckout={onOpenCheckout}
              onViewInvoice={onViewInvoice}
              onOpenPreview={onOpenPreview}
              onBuyNow={onBuyNow}
            />
          )}

          {currentUser?.role === 'shopkeeper' && (
            <ShopkeeperPortal onViewInvoice={onViewInvoice} />
          )}

          {currentUser?.role === 'vendor' && <VendorPortal />}

          {currentUser?.role === 'manager' && <ManagerPortal />}
        </div>
      </motion.div>
    </div>
  );
};
