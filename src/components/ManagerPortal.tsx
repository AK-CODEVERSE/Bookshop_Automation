import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { Book, CustomerDemand } from '../types';
import { ManagerAnalyticsVisualizer } from './ManagerAnalyticsVisualizer';
import { GoogleDriveWorkspace } from './GoogleDriveWorkspace';
import {
  ShieldCheck,
  BarChart3,
  Package,
  PackageCheck,
  Clock,
  PlusCircle,
  Truck,
  Users,
  DollarSign,
  IndianRupee,
  ShoppingBag,
  Coins,
  ArrowUpRight,
  Search,
  Cloud,
  AlertCircle,
  CheckCircle2
} from 'lucide-react';

export const ManagerPortal: React.FC = () => {
  const {
    currentUser,
    registeredUsers,
    books,
    orders,
    shipments,
    demands,
    vendorOrders,
    createVendorOrder,
    acceptShipmentIntoInventory,
    acceptVendorOrderIntoInventory,
    acceptAllPendingShipments,
    addBook,
    updateBook,
    deleteBook
  } = useStore();

  const [activeTab, setActiveTab] = useState<'analytics' | 'demands' | 'vendor_orders' | 'inventory_master' | 'patrons' | 'google_drive'>('analytics');

  // Search in inventory master
  const [ledgerSearch, setLedgerSearch] = useState('');

  // Requisition PO Modal/Form State
  const [isRequisitionOpen, setIsRequisitionOpen] = useState(false);
  const [poSelectedBookId, setPoSelectedBookId] = useState(books[0]?.id || '');
  const [poQuantity, setPoQuantity] = useState(20);
  const [poNotes, setPoNotes] = useState('Catalog reorder authorized by Operations Director.');

  // Add Book Modal State
  const [isAddingBook, setIsAddingBook] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newAuthor, setNewAuthor] = useState('');
  const [newIsbn, setNewIsbn] = useState('');
  const [newPrice, setNewPrice] = useState(499);
  const [newCost, setNewCost] = useState(280);
  const [newStock, setNewStock] = useState(15);
  const [newGenre, setNewGenre] = useState<Book['genre']>('Fiction');
  const [newFormat, setNewFormat] = useState<Book['format']>('Hardcover');
  const [newShelf, setNewShelf] = useState('Aisle 1 · Shelf A');
  const [newCover] = useState('https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=400&q=80');
  const [isSubmittingBook, setIsSubmittingBook] = useState(false);

  const pendingShipments = shipments.filter((s) => s.status !== 'Accepted into Stock');
  const deliveredOrdersAwaitingIntake = vendorOrders.filter((o) => o.status === 'Delivered to Store');
  const outOfStockCount = books.filter((b) => b.stock <= 0).length;

  // Sales Statistics Calculations
  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const totalBooksSold = orders.reduce(
    (sum, o) => sum + o.items.reduce((iSum, item) => iSum + item.quantity, 0),
    0
  );
  const totalCreditsIssued = orders.reduce((sum, o) => sum + o.creditsEarned, 0);
  const inventoryAssetValuation = books.reduce((sum, b) => sum + b.stock * b.price, 0);

  // Group orders by genre
  const genreCounts: Record<string, number> = {};
  orders.forEach((o) => {
    o.items.forEach((item) => {
      const b = books.find((x) => x.id === item.bookId);
      const genre = b?.genre || 'Fiction';
      genreCounts[genre] = (genreCounts[genre] || 0) + item.quantity;
    });
  });

  // Group by payment method
  const paymentCounts: Record<string, number> = {};
  orders.forEach((o) => {
    paymentCounts[o.paymentMethod] = (paymentCounts[o.paymentMethod] || 0) + o.total;
  });

  const handleOrderVendorRestock = (demand: CustomerDemand) => {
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
      placedByRole: 'Manager',
      placedByName: currentUser?.name || 'Clara Oswald',
      placedById: currentUser?.id || 'MGR-001',
      vendorId: 'VND-501',
      vendorCompany: 'Apex Literary & University Distributors',
      items: [
        {
          bookId: matchingBook?.id || 'book-custom',
          title: matchingBook?.title || demand.bookTitle,
          author: matchingBook?.author || demand.bookAuthor,
          isbn: matchingBook?.isbn || demand.isbn || 'N/A',
          quantity: 20,
          unitWholesalePrice: unitCost,
          totalPrice: Number((20 * unitCost).toFixed(2))
        }
      ],
      totalQuantity: 20,
      totalAmount: Number((20 * unitCost).toFixed(2)),
      priority: demand.urgency === 'Urgent Priority' ? 'Urgent Priority' : 'Standard',
      notes: `Restock PO authorized by Operations Director for "${demand.bookTitle}" (Patron Demand #${demand.id})`,
      linkedDemandId: demand.id
    });
  };

  const handleCreateManagerPO = (e: React.FormEvent) => {
    e.preventDefault();
    const book = books.find((b) => b.id === poSelectedBookId);
    if (!book || poQuantity <= 0) return;

    createVendorOrder({
      placedByRole: 'Manager',
      placedByName: currentUser?.name || 'Clara Oswald',
      placedById: currentUser?.id || 'MGR-001',
      vendorId: 'VND-501',
      vendorCompany: 'Apex Literary & University Distributors',
      items: [
        {
          bookId: book.id,
          title: book.title,
          author: book.author,
          isbn: book.isbn,
          quantity: poQuantity,
          unitWholesalePrice: book.supplierCost,
          totalPrice: Number((poQuantity * book.supplierCost).toFixed(2))
        }
      ],
      totalQuantity: poQuantity,
      totalAmount: Number((poQuantity * book.supplierCost).toFixed(2)),
      priority: 'Standard',
      notes: poNotes
    });

    setIsRequisitionOpen(false);
    setActiveTab('vendor_orders');
  };

  const handleCreateNewBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newAuthor.trim() || !newIsbn.trim() || isSubmittingBook) return;

    setIsSubmittingBook(true);
    try {
      const created = await addBook({
        title: newTitle.trim(),
        author: newAuthor.trim(),
        isbn: newIsbn.trim(),
        price: Math.max(0, Number(newPrice) || 0),
        supplierCost: Math.max(0, Number(newCost) || 0),
        stock: Math.max(0, Math.floor(Number(newStock) || 0)),
        genre: newGenre,
        shelfLocation: newShelf.trim() || 'Aisle 1 · Shelf A',
        cover: newCover,
        rating: 5.0,
        reviewCount: 1,
        description: 'Newly registered volume curated for the Alexandria catalog.',
        synopsis: 'Comprehensive editorial edition available in hardbound format.',
        sampleExcerpt: '“To open a book is to enter an unspoken covenant between the creator and the contemplative mind.”',
        publisher: 'Alexandria Guild Press',
        format: newFormat,
        newRelease: true
      });

      if (created) {
        setIsAddingBook(false);
        setNewTitle('');
        setNewAuthor('');
        setNewIsbn('');
        setNewStock(15);
      }
    } finally {
      setIsSubmittingBook(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="p-6 rounded-2xl bg-amber-50/80 dark:bg-gradient-to-r dark:from-slate-900 dark:via-slate-850 dark:to-slate-900 border border-amber-200/80 dark:border-slate-800 shadow-md dark:shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center font-bold shadow-sm">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-serif font-black text-slate-900 dark:text-white">
                Store Operations &amp; Executive Analytics
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-purple-500/15 text-purple-800 dark:text-purple-300 border border-purple-500/30 font-semibold">
                Director: {currentUser?.name}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Demand intelligence, sales statistics, inventory valuation, and supplier purchase orders.
            </p>
          </div>
        </div>

        {/* Tab Controls */}
        <div className="flex flex-wrap gap-1 p-1 bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <button
            onClick={() => setActiveTab('analytics')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'analytics'
                ? 'bg-amber-400 text-slate-950 font-bold shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Sales Stats</span>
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
            <span>Customer Demands ({demands.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('vendor_orders')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'vendor_orders'
                ? 'bg-amber-400 text-slate-950 font-bold shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Truck className="w-3.5 h-3.5" />
            <span>Vendor Orders ({vendorOrders.length})</span>
            {(pendingShipments.length > 0 || deliveredOrdersAwaitingIntake.length > 0) && (
              <span className="px-1.5 py-0.5 rounded-full bg-emerald-500 text-slate-950 text-[10px] font-black">
                {pendingShipments.length} Ready
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('inventory_master')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'inventory_master'
                ? 'bg-amber-400 text-slate-950 font-bold shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>Catalog Master</span>
            {outOfStockCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-bold">
                {outOfStockCount} Out
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('patrons')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'patrons'
                ? 'bg-amber-400 text-slate-950 font-bold shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Patron Registry</span>
          </button>

          <button
            onClick={() => setActiveTab('google_drive')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'google_drive'
                ? 'bg-amber-400 text-slate-950 font-bold shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Cloud className="w-3.5 h-3.5" />
            <span>Google Drive</span>
          </button>
        </div>
      </div>

      {/* Tab 1: Sales Statistics & Analytics */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          {/* Top 4 Metric KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 shadow-sm dark:shadow-none">
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-mono font-medium">
                <span>Total Gross Sales</span>
                <IndianRupee className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="text-2xl font-serif font-black text-slate-900 dark:text-white">
                ₹{totalRevenue.toFixed(2)}
              </div>
              <div className="text-[11px] text-emerald-700 dark:text-emerald-400 flex items-center gap-1 font-medium">
                <ArrowUpRight className="w-3 h-3" />
                <span>Across {orders.length} completed transactions</span>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 shadow-sm dark:shadow-none">
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-mono font-medium">
                <span>Print Units Sold</span>
                <ShoppingBag className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              </div>
              <div className="text-2xl font-serif font-black text-slate-900 dark:text-white">
                {totalBooksSold} Copies
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Avg ₹{(totalRevenue / Math.max(1, totalBooksSold)).toFixed(2)} / unit
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 shadow-sm dark:shadow-none">
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-mono font-medium">
                <span>Inventory Valuation</span>
                <Package className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              </div>
              <div className="text-2xl font-serif font-black text-slate-900 dark:text-white">
                ₹{inventoryAssetValuation.toFixed(2)}
              </div>
              <div className="text-[11px] text-cyan-700 dark:text-cyan-400 font-medium">
                {books.reduce((s, b) => s + b.stock, 0)} books on physical shelves
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 shadow-sm dark:shadow-none">
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-mono font-medium">
                <span>Member Credits Accrued</span>
                <Coins className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              </div>
              <div className="text-2xl font-serif font-black text-slate-900 dark:text-white">
                ₹{totalCreditsIssued.toFixed(2)}
              </div>
              <div className="text-[11px] text-purple-700 dark:text-purple-400 font-medium">
                5% cashback loyalty accrued
              </div>
            </div>
          </div>

          {/* Recharts Data Visualization: Inventory Levels Over Time & Top Categories */}
          <ManagerAnalyticsVisualizer
            books={books}
            orders={orders}
            shipments={shipments}
          />

          {/* Additional Operational Ledger Details */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Sales by Genre */}
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 shadow-sm dark:shadow-none">
              <h3 className="font-serif font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>Sales Volume by Literary Genre</span>
              </h3>

              <div className="space-y-3 text-xs">
                {['Fiction', 'Philosophy', 'Science & Tech', 'History & Biography', 'Poetry & Art', 'Classics'].map(
                  (genre) => {
                    const count = genreCounts[genre] || 0;
                    const pct = totalBooksSold > 0 ? (count / totalBooksSold) * 100 : 0;
                    return (
                      <div key={genre} className="space-y-1">
                        <div className="flex justify-between text-slate-700 dark:text-slate-300">
                          <span className="font-medium">{genre}</span>
                          <span className="font-mono text-amber-700 dark:text-amber-400 font-semibold">
                            {count} units ({pct.toFixed(0)}%)
                          </span>
                        </div>
                        <div className="h-2 w-full bg-slate-100 dark:bg-slate-950 rounded-full overflow-hidden border border-slate-200 dark:border-slate-800">
                          <div
                            className="h-full bg-gradient-to-r from-amber-400 to-amber-500 rounded-full"
                            style={{ width: `${Math.max(5, pct)}%` }}
                          />
                        </div>
                      </div>
                    );
                  }
                )}
              </div>
            </div>

            {/* Payment Channel Breakdown */}
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 shadow-sm dark:shadow-none">
              <h3 className="font-serif font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Revenue by Payment Channel</span>
              </h3>

              <div className="space-y-3 text-xs">
                {(['Card', 'UPI/Digital Wallet', 'Cash'] as const).map((method) => {
                  const rev = paymentCounts[method] || 0;
                  const pct = totalRevenue > 0 ? (rev / totalRevenue) * 100 : 0;
                  return (
                    <div key={method} className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between shadow-sm">
                      <div>
                        <div className="font-semibold text-slate-900 dark:text-white">{method}</div>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                          {pct.toFixed(1)}% of total volume
                        </span>
                      </div>
                      <div className="text-right font-mono">
                        <span className="text-amber-700 dark:text-amber-400 font-bold text-sm block">
                          ₹{rev.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Customer Demand Intelligence & Vendor Ordering */}
      {activeTab === 'demands' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-sm dark:shadow-none">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-serif font-bold text-slate-900 dark:text-white text-base">
                Customer Demand Pipeline &amp; Unmet Need Analysis
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Patrons requesting out-of-stock or rare editions. Issue purchase orders directly to distributors.
              </p>
            </div>
            <span className="px-3 py-1 bg-amber-400/15 dark:bg-amber-400/10 text-amber-800 dark:text-amber-400 text-xs font-mono font-bold rounded-full border border-amber-400/30">
              {demands.length} Demands Active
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

                  <div className="text-slate-600 dark:text-slate-400 text-[11px]">
                    Customer: <strong className="text-slate-900 dark:text-slate-200">{demand.customerName}</strong> ({demand.customerId})
                    {demand.customerEmail && ` · ${demand.customerEmail}`}
                  </div>

                  {demand.notes && (
                    <p className="text-slate-500 italic text-[11px]">"{demand.notes}"</p>
                  )}
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className={`font-mono text-[11px] px-2.5 py-1 rounded-full border font-semibold ${
                      demand.status === 'Arrived in Stock'
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/30'
                        : demand.status === 'Order Placed with Vendor'
                        ? 'bg-cyan-100 text-cyan-800 border-cyan-300 dark:bg-cyan-500/10 dark:text-cyan-300 dark:border-cyan-500/30'
                        : 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-400/10 dark:text-amber-400 dark:border-amber-400/30'
                    }`}
                  >
                    ● {demand.status}
                  </span>

                  {demand.status !== 'Arrived in Stock' && (
                    <button
                      onClick={() => handleOrderVendorRestock(demand)}
                      className="px-3.5 py-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl shadow-md transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <Truck className="w-3.5 h-3.5" />
                      <span>Issue Vendor PO (20 Units)</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab: Vendor Purchase Orders Ledger & Tracker */}
      {activeTab === 'vendor_orders' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-serif font-bold text-slate-900 dark:text-white text-base">
                Distributor Purchase Orders &amp; Supply Delivery Tracking
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Track status, confirmed quantities, and wholesale pricing for all book orders placed to Apex Distributors.
              </p>
            </div>

            <button
              onClick={() => setIsRequisitionOpen(true)}
              className="px-4 py-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Place Requisition PO to Vendor</span>
            </button>
          </div>

          {/* Arrived Deliveries Awaiting Stock Intake */}
          {pendingShipments.length > 0 && (
            <div className="p-4 bg-emerald-50 dark:bg-emerald-950/30 rounded-2xl border border-emerald-300 dark:border-emerald-500/40 space-y-3 text-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <PackageCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-serif font-bold text-sm text-emerald-950 dark:text-emerald-200">
                      {pendingShipments.length} Delivered Consignment{pendingShipments.length > 1 ? 's' : ''} Ready for Stock Acceptance
                    </h4>
                    <p className="text-emerald-800 dark:text-emerald-300/90 text-[11px]">
                      Vendor deliveries stay in &ldquo;Delivered to Store&rdquo; until accepted into inventory. Accept below to update store catalog stock counts immediately.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => acceptAllPendingShipments()}
                  className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <PackageCheck className="w-4 h-4" />
                  <span>Accept All Into Stock ({pendingShipments.length})</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {pendingShipments.map((shipment) => (
                  <div
                    key={shipment.id}
                    className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-emerald-200 dark:border-emerald-800/60 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 font-mono font-bold text-slate-900 dark:text-white">
                        <span className="text-amber-700 dark:text-amber-400">{shipment.id}</span>
                        {shipment.purchaseOrderId && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                            {shipment.purchaseOrderId}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-400 truncate">
                        {shipment.items.map((it) => `${it.bookTitle} (+${it.quantity})`).join(', ')}
                      </div>
                    </div>
                    <button
                      onClick={() => acceptShipmentIntoInventory(shipment.id)}
                      className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-lg text-[11px] shrink-0 cursor-pointer transition-colors"
                    >
                      Accept into Stock
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Inline Requisition Form */}
          {isRequisitionOpen && (
            <form
              onSubmit={handleCreateManagerPO}
              className="p-5 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-amber-400/50 space-y-4 text-xs"
            >
              <div className="flex items-center justify-between">
                <strong className="font-serif font-bold text-sm text-slate-900 dark:text-white">
                  Create New Store Purchase Order to Vendor
                </strong>
                <button
                  type="button"
                  onClick={() => setIsRequisitionOpen(false)}
                  className="text-slate-400 hover:text-slate-900 dark:hover:text-white text-xs cursor-pointer font-semibold"
                >
                  ✕ Close
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-1 font-semibold">
                    Select Title to Order
                  </label>
                  <select
                    value={poSelectedBookId}
                    onChange={(e) => setPoSelectedBookId(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white outline-none focus:border-amber-500"
                  >
                    {books.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.title} ({b.author}) · Shelf Stock: {b.stock} units · Wholesale: ₹{b.supplierCost.toFixed(2)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-1 font-semibold">
                    Order Quantity (Units)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="500"
                    required
                    value={poQuantity}
                    onChange={(e) => setPoQuantity(parseInt(e.target.value) || 1)}
                    className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-1 font-semibold">
                  PO Instructions / Justification Notes
                </label>
                <input
                  type="text"
                  value={poNotes}
                  onChange={(e) => setPoNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsRequisitionOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 cursor-pointer font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-xl shadow-md cursor-pointer"
                >
                  Transmit PO to Vendor
                </button>
              </div>
            </form>
          )}

          {/* Orders Table */}
          <div className="space-y-4">
            {vendorOrders.map((order) => (
              <div
                key={order.id}
                className="p-5 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3 text-xs shadow-sm"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-200 dark:border-slate-850">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono font-black text-sm text-slate-900 dark:text-white">
                      {order.orderNumber}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${
                        order.status === 'Accepted into Stock'
                          ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-500/30'
                          : order.status === 'Delivered to Store'
                          ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30'
                          : 'bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 border-cyan-500/30'
                      }`}
                    >
                      ● {order.status}
                    </span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {order.priority}
                    </span>
                  </div>

                  <div className="text-slate-500 text-[11px] font-mono">
                    Placed on {order.orderDate} by {order.placedByName} ({order.placedByRole})
                  </div>
                </div>

                {/* Items */}
                <div className="space-y-1.5">
                  {order.items.map((it, idx) => (
                    <div key={idx} className="flex justify-between items-center text-slate-800 dark:text-slate-200">
                      <div>
                        <strong className="text-slate-900 dark:text-white">{it.title}</strong>
                        <span className="text-slate-500 block text-[11px] font-mono">ISBN: {it.isbn}</span>
                      </div>
                      <div className="text-right font-mono">
                        <span className="font-bold text-slate-900 dark:text-white block">{it.quantity} Units</span>
                        <span className="text-slate-500 text-[11px]">
                          @ ₹{it.unitWholesalePrice.toFixed(2)} = ₹{(it.quantity * it.unitWholesalePrice).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Logistics & Stock Acceptance */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-850 text-[11px] text-slate-500">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span>Carrier: <strong className="text-slate-800 dark:text-slate-200">{order.carrier || 'Apex Express'}</strong></span>
                    {order.trackingNumber && (
                      <span>Tracking: <strong className="text-amber-700 dark:text-amber-400 font-mono">{order.trackingNumber}</strong></span>
                    )}
                    <span className="font-mono">
                      Total Invoiced: <strong className="text-slate-900 dark:text-white text-xs">₹{order.totalAmount.toFixed(2)}</strong>
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {order.status === 'Delivered to Store' && (
                      <button
                        onClick={() => acceptVendorOrderIntoInventory(order.id)}
                        className="px-3.5 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
                      >
                        <PackageCheck className="w-3.5 h-3.5" />
                        <span>Accept Delivery into Stock</span>
                      </button>
                    )}

                    {order.status === 'Accepted into Stock' && (
                      <span className="px-2.5 py-1 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 rounded-lg font-mono font-bold inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Accepted into Stock</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Master Inventory Ledger & Catalog Editor */}
      {activeTab === 'inventory_master' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-sm dark:shadow-none">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-serif font-bold text-slate-900 dark:text-white text-base">
                Master Book Inventory &amp; Stock Ledger
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Adjust stock levels, edit prices, update shelf locations, or add new editions.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Filter inventory..."
                  value={ledgerSearch}
                  onChange={(e) => setLedgerSearch(e.target.value)}
                  className="pl-9 pr-3 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:border-amber-500 dark:focus:border-amber-400 w-56 shadow-sm"
                />
              </div>

              <button
                onClick={() => setIsAddingBook(true)}
                className="px-4 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl shadow-md transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Add New Book</span>
              </button>
            </div>
          </div>

          {pendingShipments.length > 0 && (
            <div className="p-4 bg-amber-50 dark:bg-amber-950/20 rounded-xl border border-amber-300 dark:border-amber-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-amber-950 dark:text-amber-200">
                    {pendingShipments.length} delivered vendor shipment{pendingShipments.length > 1 ? 's are' : ' is'} waiting at the receiving dock.
                  </strong>
                  <span className="block text-[11px] text-amber-800 dark:text-amber-300/90">
                    Out-of-stock titles restock only after deliveries are accepted into stock.
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => acceptAllPendingShipments()}
                  className="px-3.5 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-lg shadow-sm cursor-pointer inline-flex items-center gap-1.5"
                >
                  <PackageCheck className="w-3.5 h-3.5" />
                  <span>Accept All Into Stock ({pendingShipments.length})</span>
                </button>
                <button
                  onClick={() => setActiveTab('vendor_orders')}
                  className="px-3 py-1.5 bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-500/40 text-amber-900 dark:text-amber-300 font-semibold rounded-lg cursor-pointer"
                >
                  Review Dock
                </button>
              </div>
            </div>
          )}

          {/* Add Book Inline Form */}
          {isAddingBook && (
            <form onSubmit={handleCreateNewBook} className="p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-amber-400/40 space-y-3 text-xs shadow-sm">
              <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-2">
                <h4 className="font-bold text-slate-900 dark:text-white">Register New Title to Catalog</h4>
                <button
                  type="button"
                  onClick={() => setIsAddingBook(false)}
                  className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] uppercase font-mono text-slate-600 dark:text-slate-400 mb-1 font-semibold">Book Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Invisible Cities"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white shadow-sm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-mono text-slate-600 dark:text-slate-400 mb-1 font-semibold">Author</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Italo Calvino"
                    value={newAuthor}
                    onChange={(e) => setNewAuthor(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white shadow-sm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-mono text-slate-600 dark:text-slate-400 mb-1 font-semibold">ISBN</label>
                  <input
                    type="text"
                    required
                    placeholder="978-0156453806"
                    value={newIsbn}
                    onChange={(e) => setNewIsbn(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white font-mono shadow-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                <div>
                  <label className="block text-[10px] uppercase font-mono text-slate-600 dark:text-slate-400 mb-1 font-semibold">Genre</label>
                  <select
                    value={newGenre}
                    onChange={(e) => setNewGenre(e.target.value as Book['genre'])}
                    className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white shadow-sm"
                  >
                    <option value="Fiction">Fiction</option>
                    <option value="Philosophy">Philosophy</option>
                    <option value="Science & Tech">Science &amp; Tech</option>
                    <option value="History & Biography">History &amp; Biography</option>
                    <option value="Poetry & Art">Poetry &amp; Art</option>
                    <option value="Classics">Classics</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-mono text-slate-600 dark:text-slate-400 mb-1 font-semibold">Format</label>
                  <select
                    value={newFormat}
                    onChange={(e) => setNewFormat(e.target.value as Book['format'])}
                    className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white shadow-sm"
                  >
                    <option value="Hardcover">Hardcover</option>
                    <option value="Paperback">Paperback</option>
                    <option value="Collector Edition">Collector Edition</option>
                    <option value="Audiobook">Audiobook</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-mono text-slate-600 dark:text-slate-400 mb-1 font-semibold">Retail Price (₹)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    required
                    value={newPrice}
                    onChange={(e) => setNewPrice(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white font-mono shadow-sm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-mono text-slate-600 dark:text-slate-400 mb-1 font-semibold">Wholesale Cost (₹)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    required
                    value={newCost}
                    onChange={(e) => setNewCost(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white font-mono shadow-sm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-mono text-slate-600 dark:text-slate-400 mb-1 font-semibold">Opening Stock</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={newStock}
                    onChange={(e) => setNewStock(Math.max(0, parseInt(e.target.value, 10) || 0))}
                    className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white font-mono shadow-sm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-mono text-slate-600 dark:text-slate-400 mb-1 font-semibold">Shelf Location</label>
                  <input
                    type="text"
                    value={newShelf}
                    onChange={(e) => setNewShelf(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white shadow-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={isSubmittingBook}
                  className="px-5 py-2 bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 font-bold text-xs rounded-lg shadow-sm cursor-pointer"
                >
                  {isSubmittingBook ? 'Saving...' : 'Save & Add to Catalog'}
                </button>
              </div>
            </form>
          )}

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
              <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 uppercase font-mono text-[10px] border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="p-3">Title &amp; Author</th>
                  <th className="p-3">ISBN</th>
                  <th className="p-3">Shelf</th>
                  <th className="p-3">Stock Units</th>
                  <th className="p-3">Retail Price</th>
                  <th className="p-3">Quick Stock Adjust</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {books
                  .filter(
                    (b) =>
                      b.title.toLowerCase().includes(ledgerSearch.toLowerCase()) ||
                      b.author.toLowerCase().includes(ledgerSearch.toLowerCase()) ||
                      b.isbn.includes(ledgerSearch)
                  )
                  .map((book) => (
                    <tr key={book.id} className="hover:bg-slate-50 dark:hover:bg-slate-850/60 transition-colors">
                      <td className="p-3">
                        <div className="font-semibold text-slate-900 dark:text-white">{book.title}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">{book.author} · {book.genre}</div>
                      </td>
                      <td className="p-3 font-mono text-slate-500 dark:text-slate-400">{book.isbn}</td>
                      <td className="p-3 font-mono text-slate-700 dark:text-slate-300">{book.shelfLocation}</td>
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
                          {book.stock === 0 ? '0 units (Out of Stock)' : `${book.stock} units`}
                        </span>
                      </td>
                      <td className="p-3 font-mono font-bold text-amber-700 dark:text-amber-400">₹{book.price.toFixed(2)}</td>
                      <td className="p-3">
                        <div className="flex items-center gap-1 font-mono">
                          <button
                            onClick={() => updateBook(book.id, { stock: Math.max(0, book.stock - 1) })}
                            className="w-6 h-6 rounded bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer"
                            title="Decrement stock by 1"
                          >
                            -
                          </button>
                          <button
                            onClick={() => updateBook(book.id, { stock: book.stock + 1 })}
                            className="w-6 h-6 rounded bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer"
                            title="Increment stock by 1"
                          >
                            +
                          </button>
                          <button
                            onClick={() => updateBook(book.id, { stock: book.stock + 5 })}
                            className="px-2 h-6 rounded bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 flex items-center justify-center text-[10px] text-amber-800 dark:text-amber-300 font-semibold cursor-pointer"
                            title="Add 5 units"
                          >
                            +5
                          </button>
                          <button
                            onClick={() => updateBook(book.id, { stock: book.stock + 10 })}
                            className="px-2 h-6 rounded bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 flex items-center justify-center text-[10px] text-emerald-800 dark:text-emerald-300 font-semibold cursor-pointer"
                            title="Add 10 units"
                          >
                            +10
                          </button>
                          <button
                            onClick={() => deleteBook(book.id)}
                            className="px-2 h-6 rounded bg-rose-100 dark:bg-rose-950/60 hover:bg-rose-200 dark:hover:bg-rose-900/70 flex items-center justify-center text-[10px] text-rose-700 dark:text-rose-400 font-semibold cursor-pointer ml-1"
                            title="Delete book from catalog"
                          >
                            Del
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: Patron Registry & Live Purchases */}
      {activeTab === 'patrons' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-sm dark:shadow-none">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif font-bold text-slate-900 dark:text-white text-base">
                  Registered Patron Directory &amp; Credits Ledger
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Live customers tracked by unique Customer ID with real-time order counts and 5% cashback balances.
                </p>
              </div>
              <span className="text-xs font-mono text-amber-700 dark:text-amber-400 font-bold">
                {registeredUsers.filter((u) => u.role === 'customer').length} Patrons
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {registeredUsers
                .filter((u) => u.role === 'customer')
                .map((patron) => {
                  const patronOrders = orders.filter(
                    (o) =>
                      o.customerId === patron.id ||
                      o.customerEmail.toLowerCase() === patron.email.toLowerCase()
                  );
                  const completedCount = patronOrders.filter((o) => o.status !== 'Cancelled').length;
                  const totalSpent = patronOrders
                    .filter((o) => o.status !== 'Cancelled')
                    .reduce((sum, o) => sum + o.total, 0);

                  return (
                    <div
                      key={patron.id}
                      className="p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs shadow-sm"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={patron.avatar}
                          alt={patron.name}
                          className="w-10 h-10 rounded-xl object-cover border border-amber-400/40 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 dark:text-white truncate">{patron.name}</div>
                          <span className="font-mono text-amber-700 dark:text-amber-400 text-[11px] font-semibold">
                            {patron.id}
                          </span>
                          <div className="text-[10px] text-slate-500 truncate">{patron.email}</div>
                        </div>
                      </div>

                      <div className="text-right shrink-0 ml-2">
                        <span className="text-[10px] font-mono text-slate-500 uppercase block font-semibold">
                          Loyalty Credits
                        </span>
                        <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400 text-sm">
                          ₹{patron.membershipCredits.toFixed(2)}
                        </span>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 block mt-0.5">
                          {completedCount} Order(s) · ₹{totalSpent.toFixed(0)} spent
                        </span>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>

          {/* All Store Purchases & Customer Orders Ledger */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-sm dark:shadow-none">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="font-serif font-bold text-slate-900 dark:text-white text-base">
                  All Store Purchases &amp; Customer Orders ({orders.length})
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Real-time log of all customer self-checkout and Shopkeeper POS purchases across the bookstore.
                </p>
              </div>
            </div>

            {orders.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">No store purchases recorded yet.</p>
            ) : (
              <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                {orders.map((ord) => (
                  <div
                    key={ord.id}
                    className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-bold text-amber-700 dark:text-amber-400">{ord.id}</span>
                        <strong className="text-slate-900 dark:text-white">{ord.customerName}</strong>
                        <span className="text-[10px] font-mono text-slate-500">({ord.customerId})</span>
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                            ord.status === 'Cancelled'
                              ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30'
                              : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30'
                          }`}
                        >
                          {ord.status}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-400">
                        {ord.items.map((it) => `${it.quantity}x ${it.title}`).join(', ')}
                      </div>
                      <div className="text-[10px] font-mono text-slate-400">
                        {ord.createdAt} · {ord.handledByRole} · {ord.paymentMethod}
                      </div>
                    </div>

                    <div className="text-right font-mono shrink-0">
                      <div className="text-sm font-bold text-slate-900 dark:text-white">₹{ord.total.toFixed(2)}</div>
                      <div className="text-[10px] text-emerald-600 dark:text-emerald-400">
                        +₹{ord.creditsEarned.toFixed(2)} credits
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 5: Google Drive Cloud Archive */}
      {activeTab === 'google_drive' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm dark:shadow-none">
          <GoogleDriveWorkspace />
        </div>
      )}
    </div>
  );
};
