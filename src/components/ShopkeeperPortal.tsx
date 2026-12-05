import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { Book, PaymentMethod, User, CustomerDemand } from '../types';
import { DEMO_USERS } from '../data/initialData';
import {
  Store,
  Receipt,
  Search,
  Plus,
  Minus,
  CreditCard,
  QrCode,
  DollarSign,
  IndianRupee,
  PackageCheck,
  Truck,
  Clock,
  Printer
} from 'lucide-react';

interface ShopkeeperPortalProps {
  onViewInvoice: (orderId: string) => void;
}

export const ShopkeeperPortal: React.FC<ShopkeeperPortalProps> = ({ onViewInvoice }) => {
  const {
    currentUser,
    registeredUsers,
    books,
    shipments,
    acceptShipmentIntoInventory,
    acceptVendorOrderIntoInventory,
    acceptAllPendingShipments,
    demands,
    vendorOrders,
    createVendorOrder,
    updateDemandStatus,
    createOrder,
    lookupCustomer,
    showToast
  } = useStore();

  const [activeTab, setActiveTab] = useState<'pos' | 'intake' | 'inventory_query' | 'demands'>('pos');

  // POS State
  const [posSearch, setPosSearch] = useState('');
  const [posCart, setPosCart] = useState<{ book: Book; quantity: number }[]>([]);
  const [customerIdInput, setCustomerIdInput] = useState('CUST-8421');
  const [attachedCustomer, setAttachedCustomer] = useState<User | null>(DEMO_USERS.customer);
  const [applyCredits, setApplyCredits] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash');
  const [cashTendered, setCashTendered] = useState('');
  const [lastCompletedOrder, setLastCompletedOrder] = useState<string | null>(null);

  // Item Query State
  const [querySearch, setQuerySearch] = useState('');

  // Keep POS cart items synced with live book stock & price updates
  useEffect(() => {
    setPosCart((prev) => {
      if (prev.length === 0) return prev;
      return prev
        .map((item) => {
          const live = books.find((b) => b.id === item.book.id);
          if (!live || live.stock <= 0) return null;
          return { book: live, quantity: Math.min(live.stock, item.quantity) };
        })
        .filter(Boolean) as { book: Book; quantity: number }[];
    });
  }, [books]);

  // Keep attached customer's credit balance synced with registeredUsers
  useEffect(() => {
    if (!attachedCustomer) return;
    const liveCustomer = registeredUsers.find((u) => u.id === attachedCustomer.id);
    if (liveCustomer && liveCustomer.membershipCredits !== attachedCustomer.membershipCredits) {
      setAttachedCustomer(liveCustomer);
    }
  }, [registeredUsers, attachedCustomer]);

  const handleShopkeeperDemandPO = (demand: CustomerDemand) => {
    const titleLower = demand.bookTitle.trim().toLowerCase();
    const matchingBook =
      (demand.isbn &&
        books.find((b) => b.isbn.trim().toLowerCase() === demand.isbn!.trim().toLowerCase())) ||
      books.find(
        (b) =>
          b.title.trim().toLowerCase() === titleLower ||
          b.title.trim().toLowerCase().includes(titleLower) ||
          titleLower.includes(b.title.trim().toLowerCase())
      );

    const unitCost = matchingBook?.supplierCost || 450;

    createVendorOrder({
      placedByRole: 'Shopkeeper',
      placedByName: currentUser?.name || 'Arthur Pendelton',
      placedById: currentUser?.id || 'STF-102',
      vendorId: 'VND-501',
      vendorCompany: 'Apex Literary & University Distributors',
      items: [
        {
          bookId: matchingBook?.id || 'book-custom',
          title: matchingBook?.title || demand.bookTitle,
          author: matchingBook?.author || demand.bookAuthor,
          isbn: matchingBook?.isbn || demand.isbn || 'N/A',
          quantity: 15,
          unitWholesalePrice: unitCost,
          totalPrice: Number((15 * unitCost).toFixed(2))
        }
      ],
      totalQuantity: 15,
      totalAmount: Number((15 * unitCost).toFixed(2)),
      priority: demand.urgency === 'Urgent Priority' ? 'Urgent Priority' : 'Standard',
      notes: `Shopkeeper restock requisition for customer demand #${demand.id}`,
      linkedDemandId: demand.id
    });
  };

  const handleQuickReorder = (book: Book) => {
    createVendorOrder({
      placedByRole: 'Shopkeeper',
      placedByName: currentUser?.name || 'Arthur Pendelton',
      placedById: currentUser?.id || 'STF-102',
      vendorId: 'VND-501',
      vendorCompany: 'Apex Literary & University Distributors',
      items: [
        {
          bookId: book.id,
          title: book.title,
          author: book.author,
          isbn: book.isbn,
          quantity: 15,
          unitWholesalePrice: book.supplierCost,
          totalPrice: Number((15 * book.supplierCost).toFixed(2))
        }
      ],
      totalQuantity: 15,
      totalAmount: Number((15 * book.supplierCost).toFixed(2)),
      priority: book.stock === 0 ? 'Urgent Priority' : 'Standard',
      notes: `Routine shopkeeper low-stock reorder for shelf ${book.shelfLocation}`
    });
    showToast(`Placed PO for 15 copies of "${book.title}" with vendor!`);
  };

  // POS Actions
  const handleAddToPos = (book: Book) => {
    if (book.stock <= 0) {
      showToast(`Cannot add "${book.title}" - Stock count is 0!`);
      return;
    }
    setPosCart((prev) => {
      const existing = prev.find((item) => item.book.id === book.id);
      if (existing) {
        if (existing.quantity >= book.stock) {
          showToast(`Maximum physical stock of ${book.stock} reached.`);
          return prev;
        }
        return prev.map((item) =>
          item.book.id === book.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { book, quantity: 1 }];
    });
  };

  const handleUpdatePosQty = (bookId: string, delta: number) => {
    setPosCart((prev) =>
      prev
        .map((item) => {
          if (item.book.id === bookId) {
            const next = item.quantity + delta;
            if (next > item.book.stock) {
              showToast(`Exceeds store stock (${item.book.stock})`);
              return item;
            }
            return next > 0 ? { ...item, quantity: next } : null;
          }
          return item;
        })
        .filter(Boolean) as { book: Book; quantity: number }[]
    );
  };

  const handleLookupCustomer = async () => {
    const term = customerIdInput.trim();
    if (!term) {
      showToast('Enter Customer ID or Email (e.g. CUST-8421)');
      return;
    }
    const found = await lookupCustomer(term);
    if (found) {
      setAttachedCustomer(found);
      showToast(`Linked Patron: ${found.name} (Credits: ₹${found.membershipCredits.toFixed(2)})`);
    } else if (term.length > 3) {
      const upper = term.toUpperCase();
      const syntheticCustomer: User = {
        id: upper,
        name: `Guild Patron (${upper})`,
        email: `${upper.toLowerCase()}@client.alexandria.org`,
        role: 'customer',
        membershipCredits: 0,
        joinedDate: 'Walk-in Patron',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
      };
      setAttachedCustomer(syntheticCustomer);
      showToast(`Attached Walk-in Patron: ${syntheticCustomer.name}`);
    } else {
      showToast('Enter valid Customer ID like CUST-8421');
    }
  };

  // Calculations
  const subtotal = posCart.reduce((sum, item) => sum + item.book.price * item.quantity, 0);
  const tax = subtotal * 0.05;
  const grossTotal = subtotal + tax;

  const maxCreditsAllowed = attachedCustomer ? Math.min(attachedCustomer.membershipCredits, subtotal) : 0;
  const creditsUsed = applyCredits ? maxCreditsAllowed : 0;
  const finalTotal = Math.max(0, grossTotal - creditsUsed);
  const creditsEarned = subtotal * 0.05;

  const tenderedNum = parseFloat(cashTendered) || 0;
  const changeDue = Math.max(0, tenderedNum - finalTotal);

  const handleCompletePosSale = async () => {
    if (posCart.length === 0) {
      showToast('No books in the current register cart.');
      return;
    }

    if (paymentMethod === 'Cash' && tenderedNum < finalTotal) {
      showToast(`Tendered amount (₹${tenderedNum.toFixed(2)}) is less than total due (₹${finalTotal.toFixed(2)})`);
      return;
    }

    const order = await createOrder({
      customerId: attachedCustomer ? attachedCustomer.id : 'WALK-IN',
      customerName: attachedCustomer ? attachedCustomer.name : 'Walk-in Patron',
      customerEmail: attachedCustomer ? attachedCustomer.email : 'counter@alexandria.org',
      items: posCart.map((it) => ({
        bookId: it.book.id,
        title: it.book.title,
        author: it.book.author,
        isbn: it.book.isbn,
        price: it.book.price,
        quantity: it.quantity
      })),
      subtotal,
      creditsUsed,
      tax,
      total: finalTotal,
      creditsEarned,
      paymentMethod,
      paymentDetails:
        paymentMethod === 'Cash'
          ? `Cash Tendered: ₹${tenderedNum.toFixed(2)} · Change: ₹${changeDue.toFixed(2)}`
          : paymentMethod === 'Card'
          ? 'Card Terminal Chip Authorization'
          : 'Instant Store QR / UPI Verification',
      handledByRole: 'Shopkeeper POS Terminal'
    });

    if (order) {
      setLastCompletedOrder(order.id);
      setPosCart([]);
      setCashTendered('');
      setApplyCredits(false);
      showToast(`POS Sale Completed! Bill #${order.id} generated & stock decremented.`);
    }
  };

  const filteredBooksForPos = books.filter(
    (b) =>
      b.title.toLowerCase().includes(posSearch.toLowerCase()) ||
      b.author.toLowerCase().includes(posSearch.toLowerCase()) ||
      b.isbn.includes(posSearch)
  );

  const pendingShipments = shipments.filter((s) => s.status !== 'Accepted into Stock');

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="p-6 rounded-2xl bg-amber-50/80 dark:bg-gradient-to-r dark:from-slate-900 dark:via-slate-850 dark:to-slate-900 border border-amber-200/80 dark:border-slate-800 shadow-md dark:shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center font-bold shadow-sm">
            <Store className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-serif font-black text-slate-900 dark:text-white">
                Shopkeeper Front-Desk &amp; Inventory Terminal
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 font-semibold">
                Register #01 Active
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Process customer bills, scan barcodes, check shelf locations, and accept fresh vendor stock.
            </p>
          </div>
        </div>

        {/* Quick Tab Switcher */}
        <div className="flex flex-wrap gap-1 p-1 bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <button
            onClick={() => setActiveTab('pos')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'pos'
                ? 'bg-amber-400 text-slate-950 font-bold shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Receipt className="w-3.5 h-3.5" />
            <span>POS Register</span>
          </button>

          <button
            onClick={() => setActiveTab('intake')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'intake'
                ? 'bg-amber-400 text-slate-950 font-bold shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <PackageCheck className="w-3.5 h-3.5" />
            <span>Fresh Supply Intake</span>
            {pendingShipments.length > 0 && (
              <span className="w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] flex items-center justify-center font-bold">
                {pendingShipments.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('inventory_query')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'inventory_query'
                ? 'bg-amber-400 text-slate-950 font-bold shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            <span>Shelf Query</span>
          </button>

          <button
            onClick={() => setActiveTab('demands')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'demands'
                ? 'bg-amber-400 text-slate-950 font-bold shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Demand Queue ({demands.length})</span>
          </button>
        </div>
      </div>

      {/* Tab 1: Point-of-Sale Register */}
      {activeTab === 'pos' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 7 cols: Catalog quick-pick */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4 shadow-sm dark:shadow-none">
            <div className="flex items-center justify-between gap-4">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Scan ISBN or search title/author..."
                  value={posSearch}
                  onChange={(e) => setPosSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:border-amber-500 dark:focus:border-amber-400 outline-none shadow-sm"
                />
              </div>
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 shrink-0">
                {filteredBooksForPos.length} Titles
              </span>
            </div>

            {/* Quick Catalog Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[500px] overflow-y-auto pr-1">
              {filteredBooksForPos.map((book) => (
                <div
                  key={book.id}
                  onClick={() => handleAddToPos(book)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer flex gap-3 ${
                    book.stock <= 0
                      ? 'bg-slate-50 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800/60 opacity-60'
                      : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:border-amber-400 dark:hover:border-amber-400/50 hover:bg-amber-50/40 dark:hover:bg-slate-850 shadow-sm'
                  }`}
                >
                  <img
                    src={book.cover}
                    alt={book.title}
                    className="w-12 h-16 object-cover rounded-lg shrink-0 border border-slate-200 dark:border-slate-800"
                  />
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <h4 className="font-serif font-bold text-xs text-slate-900 dark:text-white truncate">
                        {book.title}
                      </h4>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 truncate">{book.author}</p>
                      <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500 block truncate">
                        ISBN: {book.isbn}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-1 border-t border-slate-200 dark:border-slate-800/60 mt-1">
                      <span className="font-mono font-bold text-amber-700 dark:text-amber-400 text-xs">
                        ₹{book.price.toFixed(2)}
                      </span>
                      <span
                        className={`text-[10px] font-mono px-1.5 py-0.5 rounded font-medium ${
                          book.stock <= 0
                            ? 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300'
                            : book.stock < 4
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-400/20 dark:text-amber-300'
                            : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300'
                        }`}
                      >
                        Stock: {book.stock}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right 5 cols: Active POS Cart & Billing Counter */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4 shadow-sm dark:shadow-none">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Receipt className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <h3 className="font-serif font-bold text-sm text-slate-900 dark:text-white">Cashier Register Bill</h3>
              </div>
              <button
                onClick={() => setPosCart([])}
                className="text-[11px] text-slate-500 dark:text-slate-400 hover:text-rose-500 transition-colors cursor-pointer"
              >
                Clear Cart
              </button>
            </div>

            {/* Customer ID Lookup */}
            <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2 shadow-sm">
              <label className="block text-[10px] font-mono uppercase text-slate-600 dark:text-slate-400 font-semibold">
                Attach Customer for 5% Member Credits
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter Customer ID (e.g. CUST-8421)"
                  value={customerIdInput}
                  onChange={(e) => setCustomerIdInput(e.target.value)}
                  className="flex-1 px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:border-amber-500 dark:focus:border-amber-400 font-mono shadow-sm"
                />
                <button
                  onClick={handleLookupCustomer}
                  className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold rounded-lg transition-colors shrink-0 cursor-pointer"
                >
                  Link
                </button>
              </div>

              {attachedCustomer && (
                <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-200 dark:border-slate-855">
                  <span className="text-slate-700 dark:text-slate-300">
                    Linked: <strong className="text-slate-900 dark:text-white">{attachedCustomer.name}</strong>
                  </span>
                  <span className="font-mono text-amber-700 dark:text-amber-400 text-[11px] font-semibold">
                    Credits: ₹{attachedCustomer.membershipCredits.toFixed(2)}
                  </span>
                </div>
              )}
            </div>

            {/* Cart Items */}
            <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
              {posCart.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400 dark:text-slate-500">
                  Click any book from the left catalog to add to bill
                </div>
              ) : (
                posCart.map((item) => (
                  <div
                    key={item.book.id}
                    className="p-2.5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800/80 flex items-center justify-between gap-2 text-xs shadow-sm"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-slate-900 dark:text-white truncate">{item.book.title}</div>
                      <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        ₹{item.book.price.toFixed(2)} each
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => handleUpdatePosQty(item.book.id, -1)}
                        className="w-6 h-6 rounded bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-300 cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-mono font-bold text-slate-900 dark:text-white w-4 text-center">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => handleUpdatePosQty(item.book.id, 1)}
                        className="w-6 h-6 rounded bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-300 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                      <span className="font-mono font-bold text-amber-700 dark:text-amber-400 w-14 text-right">
                        ₹{(item.book.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Bill Summary & Credits */}
            {posCart.length > 0 && (
              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2 text-xs shadow-sm">
                {attachedCustomer && attachedCustomer.membershipCredits > 0 && (
                  <label className="flex items-center justify-between cursor-pointer border-b border-slate-200 dark:border-slate-850 pb-2">
                    <span className="text-slate-700 dark:text-slate-300 font-medium">
                      Redeem Customer Credits (Max ₹{maxCreditsAllowed.toFixed(2)})
                    </span>
                    <input
                      type="checkbox"
                      checked={applyCredits}
                      onChange={(e) => setApplyCredits(e.target.checked)}
                      className="accent-amber-400 rounded w-4 h-4 cursor-pointer"
                    />
                  </label>
                )}

                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>Subtotal</span>
                  <span className="font-mono text-slate-900 dark:text-white font-medium">₹{subtotal.toFixed(2)}</span>
                </div>
                {creditsUsed > 0 && (
                  <div className="flex justify-between text-amber-700 dark:text-amber-400 font-semibold">
                    <span>Applied Credits</span>
                    <span className="font-mono">-₹{creditsUsed.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>GST (5%)</span>
                  <span className="font-mono text-slate-900 dark:text-white font-medium">₹{tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-900 dark:text-white font-bold text-sm pt-1 border-t border-slate-200 dark:border-slate-800">
                  <span>Total Amount Due</span>
                  <span className="font-mono text-amber-700 dark:text-amber-400">₹{finalTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">
                  <span>Patron Accrues (5%)</span>
                  <span className="font-mono">+₹{creditsEarned.toFixed(2)} Credits</span>
                </div>
              </div>
            )}

            {/* Payment Method Selector */}
            {posCart.length > 0 && (
              <div className="space-y-3 pt-1">
                <label className="block text-[10px] font-mono uppercase text-slate-600 dark:text-slate-400 font-semibold">
                  Payment Interface Channel
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['Cash', 'Card', 'UPI/Digital Wallet'] as const).map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`p-2 rounded-lg text-xs font-semibold flex flex-col items-center gap-1 transition-all cursor-pointer ${
                        paymentMethod === method
                          ? 'bg-amber-400 text-slate-950 font-bold shadow-sm'
                          : 'bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-850'
                      }`}
                    >
                      {method === 'Cash' && <IndianRupee className="w-3.5 h-3.5" />}
                      {method === 'Card' && <CreditCard className="w-3.5 h-3.5" />}
                      {method === 'UPI/Digital Wallet' && <QrCode className="w-3.5 h-3.5" />}
                      <span>{method === 'UPI/Digital Wallet' ? 'UPI / QR' : method}</span>
                    </button>
                  ))}
                </div>

                {/* If Cash, calculate Change Due */}
                {paymentMethod === 'Cash' && (
                  <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2 shadow-sm">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-600 dark:text-slate-400 font-medium">Cash Received (₹):</span>
                      <input
                        type="number"
                        step="0.5"
                        placeholder={finalTotal.toFixed(2)}
                        value={cashTendered}
                        onChange={(e) => setCashTendered(e.target.value)}
                        className="w-28 px-2 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-right font-mono font-bold text-slate-900 dark:text-white outline-none focus:border-amber-500 dark:focus:border-amber-400 text-xs shadow-sm"
                      />
                    </div>
                    {tenderedNum >= finalTotal && (
                      <div className="flex justify-between items-center text-xs pt-1 border-t border-slate-200 dark:border-slate-850 text-emerald-700 dark:text-emerald-400 font-mono font-bold">
                        <span>Change Due to Patron:</span>
                        <span>₹{changeDue.toFixed(2)}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Complete Sale Button */}
                <button
                  onClick={handleCompletePosSale}
                  className="w-full py-3 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-amber-400/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Receipt className="w-4 h-4" />
                  <span>Generate Bill &amp; Update Stock (₹{finalTotal.toFixed(2)})</span>
                </button>
              </div>
            )}

            {lastCompletedOrder && (
              <div className="p-3 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-300 dark:border-emerald-500/30 rounded-xl text-xs text-emerald-800 dark:text-emerald-300 flex items-center justify-between shadow-sm">
                <span>Sale recorded: {lastCompletedOrder}</span>
                <button
                  onClick={() => onViewInvoice(lastCompletedOrder)}
                  className="inline-flex items-center gap-1 font-bold underline cursor-pointer"
                >
                  <Printer className="w-3 h-3" />
                  <span>Print Bill</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Fresh Supply Intake (Automatic Stock Update!) */}
      {activeTab === 'intake' && (
        <div className="space-y-6">
          {/* Arrived Shipments Intake (Shown First for Immediate Action) */}
          <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-sm dark:shadow-none">
            <div>
              <h3 className="font-serif font-bold text-slate-900 dark:text-white text-sm">
                Physical Receiving Dock (Accept Stock into Inventory)
              </h3>
              <p className="text-slate-600 dark:text-slate-400">
                When physical parcels arrive at the store door, click &ldquo;Accept Stock into Inventory&rdquo;.
                The system instantly updates catalog quantities in real time.
              </p>
            </div>
            {pendingShipments.length > 0 && (
              <button
                onClick={() => acceptAllPendingShipments()}
                className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <PackageCheck className="w-4 h-4" />
                <span>Accept All Pending ({pendingShipments.length})</span>
              </button>
            )}
          </div>

          <div className="space-y-4">
            {[...shipments]
              .sort((a, b) => {
                const aAcc = a.status === 'Accepted into Stock' ? 1 : 0;
                const bAcc = b.status === 'Accepted into Stock' ? 1 : 0;
                return aAcc - bAcc;
              })
              .map((shipment) => {
                const isAccepted = shipment.status === 'Accepted into Stock';
                return (
                  <div
                    key={shipment.id}
                    className={`p-6 rounded-2xl border transition-all ${
                      isAccepted
                        ? 'bg-slate-50 dark:bg-slate-950/60 border-slate-200 dark:border-slate-850 opacity-80'
                        : 'bg-white dark:bg-slate-900 border-amber-400 shadow-md dark:shadow-xl'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4 mb-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-sm ${
                            isAccepted
                              ? 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                              : 'bg-amber-400 text-slate-950 font-bold'
                          }`}
                        >
                          <Truck className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-amber-700 dark:text-amber-400 text-sm">
                              {shipment.id}
                            </span>
                            {shipment.purchaseOrderId && (
                              <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-mono text-slate-600 dark:text-slate-300">
                                {shipment.purchaseOrderId}
                              </span>
                            )}
                            <span className="text-xs text-slate-900 dark:text-white font-semibold">
                              {shipment.vendorCompany}
                            </span>
                          </div>
                          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                            Tracking: {shipment.trackingNumber} · Dispatched: {shipment.dispatchDate}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span
                          className={`text-xs font-mono px-3 py-1 rounded-full border font-semibold ${
                            isAccepted
                              ? 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20'
                              : 'bg-cyan-100 text-cyan-800 border-cyan-300 dark:bg-cyan-500/10 dark:text-cyan-300 dark:border-cyan-500/30 animate-pulse'
                          }`}
                        >
                          ● {shipment.status}
                        </span>

                        {!isAccepted && (
                          <button
                            onClick={() => acceptShipmentIntoInventory(shipment.id)}
                            className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
                          >
                            <PackageCheck className="w-4 h-4" />
                            <span>Accept Stock into Inventory</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Items in this shipment */}
                    <div className="space-y-2">
                      <span className="text-[11px] font-mono text-slate-600 dark:text-slate-400 uppercase tracking-wider block font-semibold">
                        Enclosed Book Batches:
                      </span>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {shipment.items.map((item, idx) => (
                          <div
                            key={idx}
                            className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs shadow-sm"
                          >
                            <div>
                              <div className="font-bold text-slate-900 dark:text-white">{item.bookTitle}</div>
                              <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                                ISBN: {item.isbn}
                              </span>
                            </div>
                            <div className="text-right font-mono">
                              <span className="text-amber-700 dark:text-amber-400 font-bold text-sm block">
                                +{item.quantity} units
                              </span>
                              <span className="text-[10px] text-slate-500">
                                @ ₹{item.unitWholesaleCost.toFixed(2)} wholesale
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {shipment.notes && (
                      <p className="text-xs text-slate-600 dark:text-slate-400 italic mt-3">
                        Vendor Memo: “{shipment.notes}”
                      </p>
                    )}
                  </div>
                );
              })}
          </div>

          {/* Vendor PO Status Tracker */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
              <div>
                <h3 className="font-serif font-bold text-slate-900 dark:text-white text-sm">
                  Vendor Supply &amp; Delivery Tracker
                </h3>
                <p className="text-slate-600 dark:text-slate-400 text-xs">
                  Monitor purchase orders placed with distributors, including confirmed quantities, wholesale price, courier tracking, and transit ETA.
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-amber-400/15 text-amber-800 dark:text-amber-400 text-xs font-mono font-bold border border-amber-400/30 shrink-0">
                {vendorOrders.length} Tracked Orders
              </span>
            </div>

            <div className="space-y-3">
              {vendorOrders.map((order) => (
                <div
                  key={order.id}
                  className="p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-amber-700 dark:text-amber-400">
                        {order.orderNumber}
                      </span>
                      <span className="text-slate-900 dark:text-white font-medium">
                        {order.vendorCompany}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-100 text-cyan-800 dark:bg-cyan-500/15 dark:text-cyan-300 border border-cyan-300 dark:border-cyan-500/30">
                        ● {order.status}
                      </span>
                    </div>
                    <div className="text-[11px] font-mono text-slate-500">
                      Placed by {order.placedByName} ({order.placedByRole})
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 py-1">
                    {order.items.map((it, idx) => (
                      <div key={idx} className="p-2 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800/80">
                        <div className="font-semibold text-slate-900 dark:text-white truncate">{it.title}</div>
                        <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono mt-0.5">
                          <span className="text-amber-700 dark:text-amber-400 font-bold">{it.quantity} Copies</span>
                          <span>₹{it.unitWholesalePrice.toFixed(2)}/unit</span>
                          <span className="font-semibold text-slate-700 dark:text-slate-300">₹{it.totalPrice.toFixed(2)}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-500">
                    <div className="flex items-center gap-3">
                      <span>Carrier: <strong className="text-slate-800 dark:text-slate-200">{order.carrier || 'Apex Express'}</strong></span>
                      {order.trackingNumber && (
                        <span>Tracking: <strong className="font-mono text-amber-700 dark:text-amber-400">{order.trackingNumber}</strong></span>
                      )}
                      {order.expectedDeliveryDate && (
                        <span>ETA: <strong className="text-slate-700 dark:text-slate-300">{order.expectedDeliveryDate}</strong></span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 font-mono">
                      <span>
                        Total: <strong className="text-slate-900 dark:text-white">{order.totalQuantity} units</strong> (₹{order.totalAmount.toFixed(2)})
                      </span>
                      {order.status === 'Delivered to Store' && (
                        <button
                          onClick={() => acceptVendorOrderIntoInventory(order.id)}
                          className="px-3 py-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-lg text-[11px] cursor-pointer"
                        >
                          Accept into Stock
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Shelf & Stock Query */}
      {activeTab === 'inventory_query' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-sm dark:shadow-none">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-serif font-bold text-slate-900 dark:text-white text-base">
                Physical Inventory &amp; Shelf Location Index
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Instant look up of shelf coordinates, current stock levels, wholesale cost, and retail price.
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by title, ISBN, or shelf..."
                value={querySearch}
                onChange={(e) => setQuerySearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:border-amber-500 dark:focus:border-amber-400 shadow-sm"
              />
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
              <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 uppercase font-mono text-[10px] border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="p-3">Book Title / Author</th>
                  <th className="p-3">ISBN</th>
                  <th className="p-3">Shelf Location</th>
                  <th className="p-3">Stock Units</th>
                  <th className="p-3">Wholesale / Retail</th>
                  <th className="p-3">Margin</th>
                  <th className="p-3 text-right">Vendor Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {books
                  .filter(
                    (b) =>
                      b.title.toLowerCase().includes(querySearch.toLowerCase()) ||
                      b.isbn.includes(querySearch) ||
                      b.shelfLocation.toLowerCase().includes(querySearch.toLowerCase())
                  )
                  .map((book) => {
                    const margin = (((book.price - book.supplierCost) / book.price) * 100).toFixed(0);
                    return (
                      <tr key={book.id} className="hover:bg-slate-50 dark:hover:bg-slate-850/60 transition-colors">
                        <td className="p-3">
                          <div className="font-semibold text-slate-900 dark:text-white">{book.title}</div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">{book.author}</div>
                        </td>
                        <td className="p-3 font-mono text-slate-500 dark:text-slate-400">{book.isbn}</td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-amber-800 dark:text-amber-300 font-mono text-[11px] font-medium border border-slate-200 dark:border-slate-700">
                            {book.shelfLocation}
                          </span>
                        </td>
                        <td className="p-3 font-mono">
                          <span
                            className={`font-bold ${
                              book.stock === 0
                                ? 'text-rose-600 dark:text-rose-400'
                                : book.stock < 4
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-emerald-600 dark:text-emerald-400'
                            }`}
                          >
                            {book.stock} units
                          </span>
                        </td>
                        <td className="p-3 font-mono">
                          <span className="text-slate-500 dark:text-slate-400">₹{book.supplierCost.toFixed(2)}</span> /{' '}
                          <span className="text-slate-900 dark:text-white font-bold">₹{book.price.toFixed(2)}</span>
                        </td>
                        <td className="p-3 font-mono text-emerald-600 dark:text-emerald-400 font-semibold">{margin}%</td>
                        <td className="p-3 text-right">
                          <button
                            onClick={() => handleQuickReorder(book)}
                            className="px-2.5 py-1 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-lg text-[11px] shadow-sm transition-all cursor-pointer inline-flex items-center gap-1"
                          >
                            <Truck className="w-3 h-3" />
                            <span>Order 15 Units</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: Customer Demands Queue */}
      {activeTab === 'demands' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-sm dark:shadow-none">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-serif font-bold text-slate-900 dark:text-white text-base">
                Customer Demands &amp; Out-of-Stock Backlog
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Customer requests submitted online or in person. Issue purchase orders to the vendor or notify patrons.
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-amber-400/15 dark:bg-amber-400/10 text-amber-800 dark:text-amber-400 text-xs font-mono font-bold border border-amber-400/30">
              {demands.length} Backlog Demands
            </span>
          </div>

          <div className="space-y-3">
            {demands.map((demand) => (
              <div
                key={demand.id}
                className="p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs shadow-sm"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono font-bold text-amber-700 dark:text-amber-400">{demand.id}</span>
                    <strong className="text-slate-900 dark:text-white text-sm">{demand.bookTitle}</strong>
                    <span className="text-slate-600 dark:text-slate-400">by {demand.bookAuthor}</span>
                    <span className="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-[10px] font-mono text-slate-700 dark:text-slate-300 font-medium">
                      {demand.urgency}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Patron: <strong className="text-slate-800 dark:text-slate-300">{demand.customerName}</strong> (
                    <span className="font-mono">{demand.customerId}</span>) · Email:{' '}
                    {demand.customerEmail}
                  </div>
                  {demand.notes && (
                    <p className="text-[11px] text-slate-500 italic">“{demand.notes}”</p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`font-mono text-[11px] px-2.5 py-1 rounded-full border font-semibold ${
                      demand.status === 'Arrived in Stock'
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/30'
                        : demand.status === 'Order Placed with Vendor'
                        ? 'bg-cyan-100 text-cyan-800 border-cyan-300 dark:bg-cyan-500/10 dark:text-cyan-400 dark:border-cyan-500/30'
                        : 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-400/10 dark:text-amber-400 dark:border-amber-400/30'
                    }`}
                  >
                    ● {demand.status}
                  </span>

                  {demand.status === 'Pending Review' && (
                    <button
                      onClick={() => handleShopkeeperDemandPO(demand)}
                      className="px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-lg text-[11px] shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <Truck className="w-3.5 h-3.5" />
                      <span>Transmit Vendor PO (15 Units)</span>
                    </button>
                  )}

                  {demand.status === 'Order Placed with Vendor' && (
                    <button
                      onClick={() => updateDemandStatus(demand.id, 'Customer Notified')}
                      className="px-3 py-1.5 bg-emerald-100 hover:bg-emerald-200 dark:bg-emerald-500/20 dark:hover:bg-emerald-500/30 text-emerald-900 dark:text-emerald-300 rounded-lg font-semibold text-[11px] transition-colors cursor-pointer"
                    >
                      Notify Patron
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
