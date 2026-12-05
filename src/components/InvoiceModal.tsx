import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useStore } from '../context/StoreContext';
import { X, Printer, Cloud, ExternalLink } from 'lucide-react';
import {
  getAccessToken,
  googleSignIn,
  initGoogleAuth,
  uploadTextFileToDrive
} from '../services/googleDrive';
import { GoogleSignInButton } from './GoogleDriveWorkspace';

interface InvoiceModalProps {
  orderId: string | null;
  onClose: () => void;
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({ orderId, onClose }) => {
  const { orders, showToast } = useStore();
  const [hasDriveAuth, setHasDriveAuth] = useState<boolean>(() => !!getAccessToken());
  const [isSavingToDrive, setIsSavingToDrive] = useState(false);
  const [savedDriveLink, setSavedDriveLink] = useState<string | null>(null);

  useEffect(() => {
    setHasDriveAuth(!!getAccessToken());
    setSavedDriveLink(null);
    const unsub = initGoogleAuth(
      () => setHasDriveAuth(true),
      () => setHasDriveAuth(false)
    );
    return () => unsub();
  }, [orderId]);

  if (!orderId) return null;

  const order = orders.find((o) => o.id === orderId);
  if (!order) return null;

  const handlePrint = () => {
    window.print();
  };

  const uploadReceiptToDrive = async () => {
    setIsSavingToDrive(true);
    try {
      const payload = {
        store: 'Alexandria Books & Commerce',
        invoiceNumber: order.invoiceNumber,
        orderId: order.id,
        createdAt: order.createdAt,
        customer: {
          id: order.customerId,
          name: order.customerName,
          email: order.customerEmail
        },
        paymentMethod: order.paymentMethod,
        paymentDetails: order.paymentDetails,
        items: order.items,
        subtotal: order.subtotal,
        creditsUsed: order.creditsUsed,
        tax: order.tax,
        total: order.total,
        creditsEarned: order.creditsEarned
      };

      const created = await uploadTextFileToDrive({
        name: `invoice-${order.invoiceNumber}.json`,
        content: JSON.stringify(payload, null, 2),
        mimeType: 'application/json'
      });

      setSavedDriveLink(created.webViewLink || null);
      showToast(`Receipt "${created.name}" saved to Google Drive!`);
    } catch (err: any) {
      if (err?.message === 'AUTH_REQUIRED') {
        setHasDriveAuth(false);
        showToast('Please sign in with Google to save receipts to Google Drive.');
      } else {
        showToast(err?.message || 'Failed to save receipt to Google Drive.');
      }
    } finally {
      setIsSavingToDrive(false);
    }
  };

  const handleConnectAndSave = async () => {
    setIsSavingToDrive(true);
    try {
      await googleSignIn();
      setHasDriveAuth(true);
      await uploadReceiptToDrive();
    } catch (err: any) {
      showToast(err?.message || 'Google sign-in was cancelled.');
      setIsSavingToDrive(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto transition-colors">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ duration: 0.2 }}
        className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-xl w-full p-8 shadow-2xl relative my-8 space-y-6 print:m-0 print:p-4 print:shadow-none print:bg-white print:text-black"
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors print:hidden cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Invoice Header */}
        <div className="flex justify-between items-start border-b border-slate-200 dark:border-slate-800 pb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-7 h-7 rounded-lg bg-amber-500 text-slate-950 flex items-center justify-center font-black text-sm shadow-sm">
                A
              </div>
              <span className="font-serif font-black text-xl tracking-tight text-slate-900 dark:text-white">ALEXANDRIA</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">Fine Booksellers &amp; Literary Guild</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">14/1A College Street, Boi Para, Kolkata 700073</p>
          </div>

          <div className="text-right font-mono text-xs">
            <span className="text-amber-700 dark:text-amber-400 font-bold text-sm block">{order.invoiceNumber}</span>
            <span className="text-slate-500 dark:text-slate-400">Date: {order.createdAt}</span>
            <span className="text-slate-500 dark:text-slate-400 block">Order: {order.id}</span>
          </div>
        </div>

        {/* Customer & Transaction Meta */}
        <div className="grid grid-cols-2 gap-4 text-xs">
          <div>
            <span className="text-[10px] font-mono text-slate-400 uppercase block font-semibold">Billed To</span>
            <strong className="text-slate-900 dark:text-white block">{order.customerName}</strong>
            <span className="text-slate-600 dark:text-slate-300 font-mono">ID: {order.customerId}</span>
            <div className="text-slate-500 dark:text-slate-400">{order.customerEmail}</div>
          </div>
          <div className="text-right">
            <span className="text-[10px] font-mono text-slate-400 uppercase block font-semibold">Payment Channel</span>
            <strong className="text-slate-900 dark:text-white block">{order.paymentMethod}</strong>
            <span className="text-slate-500 dark:text-slate-400 text-[11px] block">{order.paymentDetails}</span>
            <span className="text-emerald-700 dark:text-emerald-400 font-mono text-[11px] font-semibold">Terminal: {order.handledByRole}</span>
          </div>
        </div>

        {/* Line Items Table */}
        <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 uppercase font-mono text-[10px] border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="p-3">Item / Edition</th>
                <th className="p-3 text-center">Qty</th>
                <th className="p-3 text-right">Price</th>
                <th className="p-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {order.items.map((item, idx) => (
                <tr key={idx}>
                  <td className="p-3">
                    <div className="font-bold text-slate-900 dark:text-white">{item.title}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">{item.author} · ISBN: {item.isbn}</div>
                  </td>
                  <td className="p-3 text-center font-mono text-slate-700 dark:text-slate-300">{item.quantity}</td>
                  <td className="p-3 text-right font-mono text-slate-700 dark:text-slate-300">₹{item.price.toFixed(2)}</td>
                  <td className="p-3 text-right font-mono font-bold text-slate-900 dark:text-white">
                    ₹{(item.price * item.quantity).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Calculation totals */}
        <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 font-mono pt-2">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span className="text-slate-900 dark:text-white">₹{order.subtotal.toFixed(2)}</span>
          </div>
          {order.creditsUsed > 0 && (
            <div className="flex justify-between text-amber-700 dark:text-amber-400 font-semibold">
              <span>Member Credits Applied</span>
              <span>-₹{order.creditsUsed.toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span>Applicable GST (5%)</span>
            <span className="text-slate-900 dark:text-white">₹{order.tax.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-base font-bold text-slate-900 dark:text-white pt-2 border-t border-slate-200 dark:border-slate-800">
            <span>Total Paid</span>
            <span className="text-amber-700 dark:text-amber-400">₹{order.total.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-emerald-700 dark:text-emerald-400 text-[11px] font-semibold">
            <span>Patron Loyalty Earned (+5%)</span>
            <span>+₹{order.creditsEarned.toFixed(2)} Credits</span>
          </div>
        </div>

        {/* Barcode Simulator */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center space-y-1">
          <div className="h-8 flex items-center justify-center tracking-widest font-mono text-2xl select-none text-slate-800 dark:text-slate-200">
            ||||| | |||| ||| |||||| | || |||||
          </div>
          <span className="text-[10px] font-mono text-slate-400">
            VERIFIED TRANSACTION · {order.invoiceNumber}
          </span>
        </div>

        {/* Print & Google Drive actions */}
        <div className="flex flex-wrap items-center justify-end gap-3 pt-2 print:hidden">
          {savedDriveLink && (
            <a
              href={savedDriveLink}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2.5 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25 text-xs font-semibold flex items-center gap-1.5 hover:bg-emerald-500/15 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Open in Drive</span>
            </a>
          )}

          {hasDriveAuth ? (
            <button
              type="button"
              onClick={uploadReceiptToDrive}
              disabled={isSavingToDrive}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-white font-semibold text-xs rounded-xl border border-slate-200 dark:border-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <Cloud className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
              <span>{isSavingToDrive ? 'Saving...' : 'Save to Google Drive'}</span>
            </button>
          ) : (
            <GoogleSignInButton
              onClick={handleConnectAndSave}
              disabled={isSavingToDrive}
              label={isSavingToDrive ? 'Connecting...' : 'Sign in with Google to Save'}
            />
          )}

          <button
            onClick={handlePrint}
            className="px-5 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl shadow-md transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Official Receipt</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
