import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useStore } from '../context/StoreContext';
import { PaymentMethod, Order, UserRole } from '../types';
import {
  X,
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  Coins,
  CreditCard,
  QrCode,
  IndianRupee,
  ShieldCheck,
  CheckCircle2,
  Printer,
  Sparkles,
  ArrowRight,
  Lock,
  Wallet,
  Building,
  Check,
  UserCheck,
  History
} from 'lucide-react';

interface CartCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onViewInvoice: (orderId: string) => void;
  onOpenAuth?: (role: UserRole, mode: 'login' | 'signup') => void;
  onOpenOrders?: () => void;
}

export const CartCheckoutModal: React.FC<CartCheckoutModalProps> = ({
  isOpen,
  onClose,
  onViewInvoice,
  onOpenAuth,
  onOpenOrders
}) => {
  const {
    cart,
    cartItemCount,
    orders,
    removeFromCart,
    updateCartQuantity,
    currentUser,
    createOrder,
    showToast
  } = useStore();

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Card');
  const [useCredits, setUseCredits] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Card form state
  const [cardNumber, setCardNumber] = useState('4532 •••• •••• 8812');
  const [cardHolder, setCardHolder] = useState(currentUser?.name || 'Elena Vance');
  const [cardExpiry, setCardExpiry] = useState('08/28');
  const [cardCvv, setCardCvv] = useState('782');

  // UPI & Wallet states
  const [upiId, setUpiId] = useState('elena.vance@okhdfcbank');
  const [qrScanned, setQrScanned] = useState(false);

  // Counter Pickup
  const [pickupDesk, setPickupDesk] = useState('College Street Main Counter · Floor 1');
  const [cashNote, setCashNote] = useState('Hold for pickup in 2 hours');

  // Reset confirmation view whenever modal closes or new items are added to cart
  useEffect(() => {
    if (!isOpen) {
      setCompletedOrder(null);
      setUseCredits(false);
      setQrScanned(false);
      setIsProcessing(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (cart.length > 0 && completedOrder) {
      setCompletedOrder(null);
    }
  }, [cart.length, completedOrder]);

  // Keep payment defaults synced with active user
  useEffect(() => {
    if (currentUser?.role === 'customer') {
      setCardHolder(currentUser.name || 'Valued Patron');
      const handle = (currentUser.email || 'patron').split('@')[0];
      setUpiId(`${handle}@okhdfcbank`);
    }
  }, [currentUser]);

  const handleCloseModal = () => {
    setCompletedOrder(null);
    setUseCredits(false);
    onClose();
  };

  if (!isOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.book.price * item.quantity, 0);
  const userCredits = currentUser?.role === 'customer' ? currentUser.membershipCredits : 0;
  const maxCreditsApplicable = Math.min(userCredits, subtotal);
  const creditsDiscount = useCredits ? maxCreditsApplicable : 0;
  const tax = Number((subtotal * 0.05).toFixed(2));
  const finalTotal = Math.max(0, Number((subtotal - creditsDiscount + tax).toFixed(2)));
  const creditsEarned = Number((subtotal * 0.05).toFixed(2));
  const projectedBalance = Number((userCredits - creditsDiscount + creditsEarned).toFixed(2));

  const handleCompleteCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    setIsProcessing(true);

    let paymentDetailStr = '';
    if (paymentMethod === 'Card') {
      paymentDetailStr = `Card ending in ${cardNumber.replace(/\s+/g, '').slice(-4) || '8812'} (${cardHolder})`;
    } else if (paymentMethod === 'UPI/Digital Wallet') {
      paymentDetailStr = `UPI VPA: ${upiId} (Authorized)`;
    } else {
      paymentDetailStr = `Desk Pickup: ${pickupDesk} (${cashNote})`;
    }

    const isCustomer = currentUser?.role === 'customer';
    const order = await createOrder({
      customerId: isCustomer && currentUser ? currentUser.id : 'GUEST-CUST',
      customerName: isCustomer && currentUser ? currentUser.name : cardHolder || 'Valued Patron',
      customerEmail: isCustomer && currentUser ? currentUser.email : 'patron@alexandriabooks.com',
      items: cart.map((item) => ({
        bookId: item.book.id,
        title: item.book.title,
        author: item.book.author,
        isbn: item.book.isbn,
        price: item.book.price,
        quantity: item.quantity
      })),
      subtotal,
      creditsUsed: creditsDiscount,
      tax,
      total: finalTotal,
      creditsEarned,
      paymentMethod,
      paymentDetails: paymentDetailStr,
      handledByRole: 'Customer Self-Checkout'
    });

    setIsProcessing(false);
    if (order) {
      setCompletedOrder(order);
      showToast(`Purchase order #${order.id} confirmed! Stock updated.`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto transition-colors">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ duration: 0.2 }}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-2xl w-full p-5 sm:p-8 shadow-2xl relative text-slate-900 dark:text-slate-100 my-8 space-y-6"
      >
        <button
          onClick={handleCloseModal}
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* State A: Order Confirmation View */}
        {completedOrder ? (
          <div className="text-center py-6 space-y-5">
            <div className="w-16 h-16 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <span className="text-xs font-mono uppercase text-emerald-600 dark:text-emerald-400 font-bold">
                Order #{completedOrder.id} Placed &amp; Paid Successfully
              </span>
              <h2 className="text-2xl font-serif font-black text-slate-900 dark:text-white">
                Purchase Order Confirmed
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 max-w-md mx-auto">
                Stock counts have been deducted in real time. We have dispatched your official receipt to{' '}
                <strong className="text-slate-900 dark:text-white">{completedOrder.customerEmail}</strong>.
              </p>
            </div>

            {/* Loyalty bonus accrued card */}
            <div className="p-4 bg-amber-50 dark:bg-slate-950 rounded-2xl border border-amber-300 dark:border-amber-400/30 max-w-md mx-auto flex items-center justify-between text-xs shadow-sm">
              <div className="flex items-center gap-3 text-left">
                <div className="w-9 h-9 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center font-bold">
                  <Coins className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-slate-900 dark:text-white">Loyalty Credits Earned</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Credited to Customer ID: <strong className="font-mono text-amber-700 dark:text-amber-400">{completedOrder.customerId}</strong>
                  </div>
                </div>
              </div>
              <span className="text-lg font-serif font-black text-emerald-600 dark:text-emerald-400">
                +₹{completedOrder.creditsEarned.toFixed(2)}
              </span>
            </div>

            {/* Purchased Items List */}
            <div className="max-w-md mx-auto p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 text-left text-xs space-y-2">
              <div className="font-mono text-[10px] text-slate-400 uppercase tracking-wider">Purchased Titles</div>
              {completedOrder.items.map((it, idx) => (
                <div key={idx} className="flex justify-between items-center py-1 border-b border-slate-100 dark:border-slate-800/80 last:border-none">
                  <div>
                    <span className="font-semibold text-slate-900 dark:text-white">{it.title}</span>
                    <span className="text-slate-500 text-[11px] block">{it.author} · {it.quantity} copy/copies</span>
                  </div>
                  <span className="font-mono font-bold">₹{(it.price * it.quantity).toFixed(2)}</span>
                </div>
              ))}
              <div className="flex justify-between items-center pt-2 font-bold text-slate-900 dark:text-white border-t border-slate-200 dark:border-slate-800">
                <span>Total Paid ({completedOrder.paymentMethod}):</span>
                <span className="font-mono text-amber-600 dark:text-amber-400 text-sm">₹{completedOrder.total.toFixed(2)}</span>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2 flex-wrap">
              <button
                onClick={() => {
                  const id = completedOrder.id;
                  handleCloseModal();
                  onViewInvoice(id);
                }}
                className="w-full sm:w-auto px-5 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>View &amp; Print Official Invoice</span>
              </button>

              {onOpenOrders && (
                <button
                  onClick={() => {
                    handleCloseModal();
                    onOpenOrders();
                  }}
                  className="w-full sm:w-auto px-5 py-2.5 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-700 dark:text-emerald-300 font-bold text-xs rounded-xl border border-emerald-500/30 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <History className="w-4 h-4" />
                  <span>View All Purchases</span>
                </button>
              )}

              <button
                onClick={handleCloseModal}
                className="w-full sm:w-auto px-5 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold text-xs rounded-xl transition-colors cursor-pointer"
              >
                Done / Back to Catalog
              </button>
            </div>
          </div>
        ) : (
          /* State B: Active Checkout Form */
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-4 pr-8">
              <div>
                <span className="text-[11px] font-mono uppercase text-amber-700 dark:text-amber-400 font-bold tracking-wider">
                  Alexandria Booksellers Checkout
                </span>
                <h2 className="text-xl font-serif font-black text-slate-900 dark:text-white">
                  Place Book Purchase Order
                </h2>
              </div>
              <div className="flex items-center gap-2">
                {onOpenOrders && currentUser?.role === 'customer' && (
                  <button
                    type="button"
                    onClick={() => {
                      handleCloseModal();
                      onOpenOrders();
                    }}
                    className="px-3 py-1 rounded-full bg-amber-400/15 hover:bg-amber-400/25 text-amber-800 dark:text-amber-300 border border-amber-400/30 text-xs font-mono font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <History className="w-3.5 h-3.5" />
                    <span>
                      My Purchases (
                      {
                        orders.filter(
                          (o) =>
                            o.customerId === currentUser.id ||
                            o.customerEmail.toLowerCase() === currentUser.email.toLowerCase()
                        ).length
                      }
                      )
                    </span>
                  </button>
                )}
                <span className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-mono font-bold text-slate-700 dark:text-slate-300">
                  {cartItemCount} {cartItemCount === 1 ? 'copy' : 'copies'} · {cart.length} title(s)
                </span>
              </div>
            </div>

            {cart.length === 0 ? (
              <div className="py-12 text-center text-slate-500 dark:text-slate-400 text-xs space-y-4">
                <ShoppingBag className="w-10 h-10 text-slate-400 mx-auto" />
                <p>Your bag is empty. Select books from our curated catalog.</p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="px-4 py-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-xl text-xs cursor-pointer"
                  >
                    Browse Books
                  </button>
                  {onOpenOrders && (
                    <button
                      type="button"
                      onClick={() => {
                        handleCloseModal();
                        onOpenOrders();
                      }}
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <History className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      <span>View Purchase History</span>
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <form onSubmit={handleCompleteCheckout} className="space-y-5">
                {/* Customer ID & Account Status Box */}
                <div className="rounded-2xl border text-xs overflow-hidden shadow-sm">
                  {currentUser && currentUser.role === 'customer' ? (
                    <div className="p-3 bg-amber-50/70 dark:bg-amber-400/5 border border-amber-300/60 dark:border-amber-400/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={currentUser.avatar}
                          alt={currentUser.name}
                          className="w-10 h-10 rounded-xl object-cover border-2 border-amber-400 shadow-sm shrink-0"
                        />
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-slate-900 dark:text-white text-xs">{currentUser.name}</span>
                            <span className="px-2 py-0.5 rounded-md bg-amber-400 text-slate-950 font-mono text-[10px] font-bold">
                              ID: {currentUser.id}
                            </span>
                            <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold bg-emerald-50 dark:bg-emerald-950/40 px-1.5 py-0.5 rounded">
                              Verified Patron
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            {currentUser.email} · Available Credits: <strong className="text-amber-700 dark:text-amber-400 font-mono">₹{currentUser.membershipCredits.toFixed(2)}</strong>
                          </p>
                        </div>
                      </div>

                      {onOpenAuth && (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onOpenAuth('customer', 'login');
                          }}
                          className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono text-[11px] font-semibold border border-slate-200 dark:border-slate-800 transition-colors cursor-pointer self-start sm:self-center shadow-xs"
                          title="Sign in with another customer account"
                        >
                          Switch Customer ID
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="p-3.5 bg-amber-500/10 dark:bg-amber-400/10 border border-amber-400/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                          <strong className="text-amber-800 dark:text-amber-300 font-serif text-xs">
                            No Customer ID Linked to this Bag
                          </strong>
                        </div>
                        <p className="text-slate-600 dark:text-slate-400 text-[11px]">
                          Sign in or register with your email to earn +₹{creditsEarned.toFixed(2)} in patron rewards and track invoices.
                        </p>
                      </div>

                      {onOpenAuth && (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onOpenAuth('customer', 'signup');
                          }}
                          className="px-3.5 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl shadow-md transition-colors cursor-pointer whitespace-nowrap self-start sm:self-center"
                        >
                          Sign In / Sign Up for Customer ID
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Cart Items List */}
                <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 pr-1 space-y-2">
                  {cart.map((item) => (
                    <div key={item.book.id} className="pt-2 first:pt-0 flex items-center justify-between gap-3 text-xs">
                      <img
                        src={item.book.cover}
                        alt={item.book.title}
                        className="w-10 h-14 object-cover rounded-lg shrink-0 border border-slate-200 dark:border-slate-800"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold text-slate-900 dark:text-white truncate">{item.book.title}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">{item.book.author}</div>
                        <div className="text-[10px] font-mono text-amber-700 dark:text-amber-400 font-medium">
                          ₹{item.book.price.toFixed(2)} each · {item.book.stock} in stock
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <div className="flex items-center bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.book.id, item.quantity - 1)}
                            className="p-1 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-6 text-center font-mono font-bold text-slate-900 dark:text-white text-xs">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.book.id, item.quantity + 1)}
                            disabled={item.quantity >= item.book.stock}
                            className="p-1 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white disabled:opacity-40 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <span className="font-mono font-bold text-slate-900 dark:text-white w-16 text-right">
                          ₹{(item.book.price * item.quantity).toFixed(2)}
                        </span>

                        <button
                          type="button"
                          onClick={() => removeFromCart(item.book.id)}
                          className="p-1 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
                          title="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Membership Points / Credits Redemption Card */}
                {userCredits > 0 && (
                  <div className="p-3.5 bg-amber-50/80 dark:bg-slate-950 rounded-2xl border border-amber-300 dark:border-amber-400/30 flex items-center justify-between text-xs shadow-sm">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-amber-400 text-slate-950 flex items-center justify-center font-bold">
                        <Coins className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-slate-900 dark:text-white font-bold block">
                          Redeem Alexandria Patron Credits
                        </span>
                        <span className="text-[11px] text-slate-600 dark:text-slate-400 font-mono">
                          Balance: <strong className="text-amber-700 dark:text-amber-400">₹{userCredits.toFixed(2)}</strong> (Max applicable: ₹{maxCreditsApplicable.toFixed(2)})
                        </span>
                      </div>
                    </div>

                    <label className="flex items-center gap-2 cursor-pointer bg-white dark:bg-slate-900 px-3 py-1.5 rounded-xl border border-amber-300 dark:border-amber-400/40">
                      <input
                        type="checkbox"
                        checked={useCredits}
                        onChange={(e) => setUseCredits(e.target.checked)}
                        className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
                      />
                      <span className="text-xs font-mono font-bold text-amber-700 dark:text-amber-400">
                        Apply -₹{maxCreditsApplicable.toFixed(2)}
                      </span>
                    </label>
                  </div>
                )}

                {/* Interactive Payment Interface */}
                <div className="space-y-3 pt-1">
                  <div className="flex items-center justify-between">
                    <label className="block text-[11px] font-mono uppercase text-slate-600 dark:text-slate-400 font-semibold">
                      Payment Interface Channel
                    </label>
                    <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                      <Lock className="w-3 h-3" />
                      <span>256-Bit SSL Encrypted</span>
                    </span>
                  </div>

                  {/* Channel Switcher */}
                  <div className="grid grid-cols-3 gap-2">
                    {(['Card', 'UPI/Digital Wallet', 'Cash'] as const).map((method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method)}
                        className={`p-3 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                          paymentMethod === method
                            ? 'bg-amber-400 text-slate-950 font-bold border-amber-400 shadow-md'
                            : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-amber-400/40'
                        }`}
                      >
                        {method === 'Card' && <CreditCard className="w-4 h-4" />}
                        {method === 'UPI/Digital Wallet' && <QrCode className="w-4 h-4" />}
                        {method === 'Cash' && <IndianRupee className="w-4 h-4" />}
                        <span>{method}</span>
                      </button>
                    ))}
                  </div>

                  {/* Channel 1: Credit / Debit Card Interactive View */}
                  {paymentMethod === 'Card' && (
                    <div className="space-y-3">
                      {/* Virtual Card Mockup */}
                      <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-tr from-slate-900 via-slate-800 to-amber-950 border border-amber-500/30 text-white shadow-xl space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-5 rounded bg-gradient-to-r from-amber-400 to-amber-300 flex items-center justify-center shadow-inner">
                              <div className="w-4 h-3 border border-amber-900/40 rounded-xs" />
                            </div>
                            <span className="text-[10px] font-mono tracking-widest text-amber-400/90 uppercase">Alexandria Kolkata Guild</span>
                          </div>
                          <span className="font-serif font-black text-sm tracking-wider text-amber-300">RuPay / VISA</span>
                        </div>

                        <div className="font-mono text-base sm:text-lg tracking-widest text-slate-100 font-bold">
                          {cardNumber || '•••• •••• •••• ••••'}
                        </div>

                        <div className="flex items-end justify-between text-xs font-mono">
                          <div>
                            <span className="text-[9px] uppercase text-slate-400 block">Cardholder</span>
                            <span className="font-semibold text-slate-200 truncate max-w-[180px] block">{cardHolder}</span>
                          </div>
                          <div>
                            <span className="text-[9px] uppercase text-slate-400 block">Expires</span>
                            <span className="font-semibold text-slate-200">{cardExpiry}</span>
                          </div>
                        </div>
                      </div>

                      {/* Card Input Fields */}
                      <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2 text-xs shadow-sm">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[10px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-1 font-semibold">
                              Card Number
                            </label>
                            <input
                              type="text"
                              value={cardNumber}
                              onChange={(e) => setCardNumber(e.target.value)}
                              placeholder="4532 0000 0000 8812"
                              className="w-full px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white font-mono"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-1 font-semibold">
                              Name on Card
                            </label>
                            <input
                              type="text"
                              value={cardHolder}
                              onChange={(e) => setCardHolder(e.target.value)}
                              placeholder="Full Name"
                              className="w-full px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white font-medium"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[10px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-1 font-semibold">
                              Expiry Date
                            </label>
                            <input
                              type="text"
                              value={cardExpiry}
                              onChange={(e) => setCardExpiry(e.target.value)}
                              placeholder="MM/YY"
                              className="w-full px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white font-mono text-center"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-1 font-semibold">
                              Security Code (CVV)
                            </label>
                            <input
                              type="password"
                              value={cardCvv}
                              onChange={(e) => setCardCvv(e.target.value)}
                              placeholder="CVV"
                              maxLength={4}
                              className="w-full px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white font-mono text-center"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Channel 2: UPI / QR Code & Digital Wallets */}
                  {paymentMethod === 'UPI/Digital Wallet' && (
                    <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3 text-xs shadow-sm">
                      <div className="flex flex-col sm:flex-row items-center gap-4">
                        {/* Interactive QR Code */}
                        <div className="w-24 h-24 bg-white p-2 rounded-xl shrink-0 flex items-center justify-center border border-slate-200 shadow-md">
                          <QrCode className="w-full h-full text-slate-950" />
                        </div>
                        <div className="space-y-1.5 flex-1 text-center sm:text-left">
                          <span className="text-xs font-bold text-slate-900 dark:text-white block">
                            Scan with Any UPI App (Google Pay, PhonePe, Paytm, BHIM UPI)
                          </span>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            Instant scan and payment gateway verification in Indian Rupees (₹).
                          </p>
                          <div className="flex items-center gap-1.5 pt-1 justify-center sm:justify-start">
                            <span className="text-[10px] font-mono bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400 px-2 py-0.5 rounded border border-emerald-300 dark:border-emerald-700">
                              ● UPI Gateway Live
                            </span>
                            <span className="text-[10px] text-slate-400">NPCI Connected</span>
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-1 font-semibold">
                          Or Enter UPI VPA ID
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={upiId}
                            onChange={(e) => setUpiId(e.target.value)}
                            className="px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white font-mono text-xs flex-1"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setQrScanned(true);
                              showToast('UPI VPA Verified successfully');
                            }}
                            className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-lg text-xs cursor-pointer"
                          >
                            Verify VPA
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Channel 3: Cash at Circulation Desk */}
                  {paymentMethod === 'Cash' && (
                    <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3 text-xs shadow-sm">
                      <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 font-semibold">
                        <IndianRupee className="w-4 h-4" />
                        <span>Reserve Books &amp; Pay at Boi Para Desk / Cash on Delivery (COD)</span>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400">
                        Your copies will be immediately set aside under your Patron Name and held for up to 48 hours at our College Street store.
                      </p>

                      <div>
                        <label className="block text-[10px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-1 font-semibold">
                          Pickup Station
                        </label>
                        <select
                          value={pickupDesk}
                          onChange={(e) => setPickupDesk(e.target.value)}
                          className="w-full px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white text-xs cursor-pointer"
                        >
                          <option value="College Street Main Counter · Floor 1">College Street Main Counter · Floor 1</option>
                          <option value="Coffee House Wing Vault Desk · Floor 2">Coffee House Wing Vault Desk · Floor 2</option>
                          <option value="Boi Para Express Locker #4">Boi Para Express Locker #4</option>
                          <option value="Curbside Book Porter Pickup (College St)">Curbside Book Porter Pickup (College St)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-1 font-semibold">
                          Pickup Instructions / Notes
                        </label>
                        <input
                          type="text"
                          value={cashNote}
                          onChange={(e) => setCashNote(e.target.value)}
                          placeholder="e.g. Will collect after 5 PM, gift wrap if possible"
                          className="w-full px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white text-xs"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Membership Points Accrual & Financial Breakdown */}
                <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2 text-xs shadow-sm">
                  <div className="flex justify-between text-slate-600 dark:text-slate-400">
                    <span>Books Subtotal ({cart.reduce((s, i) => s + i.quantity, 0)} items)</span>
                    <span className="font-mono text-slate-900 dark:text-white font-bold">₹{subtotal.toFixed(2)}</span>
                  </div>

                  {creditsDiscount > 0 && (
                    <div className="flex justify-between text-amber-700 dark:text-amber-400 font-semibold">
                      <span>Alexandria Patron Credits Redeemed</span>
                      <span className="font-mono">-₹{creditsDiscount.toFixed(2)}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-slate-600 dark:text-slate-400">
                    <span>Applicable GST (5%)</span>
                    <span className="font-mono text-slate-900 dark:text-white">₹{tax.toFixed(2)}</span>
                  </div>

                  <div className="flex justify-between text-slate-900 dark:text-white font-bold text-sm pt-2 border-t border-slate-200 dark:border-slate-800">
                    <span>Total Amount Charged</span>
                    <span className="font-mono text-amber-700 dark:text-amber-400 text-base">₹{finalTotal.toFixed(2)}</span>
                  </div>

                  {/* Points Earned Preview */}
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] font-mono">
                    <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Membership Credits to Earn (+5%):</span>
                    </span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">+₹{creditsEarned.toFixed(2)}</span>
                  </div>

                  {currentUser?.role === 'customer' && (
                    <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 pt-0.5">
                      New membership credits balance after order: <strong className="text-amber-700 dark:text-amber-400">₹{projectedBalance.toFixed(2)}</strong>
                    </div>
                  )}
                </div>

                {/* Primary Action Button */}
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="w-full py-3.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs sm:text-sm rounded-xl shadow-lg shadow-amber-400/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>
                    {isProcessing
                      ? 'Processing Secure Authorization...'
                      : `Authorize & Place Purchase Order (₹${finalTotal.toFixed(2)})`}
                  </span>
                </button>
              </form>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
};
