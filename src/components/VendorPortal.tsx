import React, { useState, useMemo } from 'react';
import { useStore } from '../context/StoreContext';
import { VendorOrder, VendorOrderStatus, SupplyShipmentItem, Book, CustomerDemand } from '../types';
import {
  Truck,
  PackagePlus,
  Boxes,
  FileCheck,
  Send,
  CheckCircle2,
  Clock,
  DollarSign,
  Search,
  Filter,
  ArrowRight,
  Eye,
  Printer,
  X,
  Calendar,
  Building2,
  Layers,
  Barcode,
  CheckCircle,
  Copy,
  PlusCircle,
  Package,
  PackageCheck,
  UserCheck
} from 'lucide-react';

export const VendorPortal: React.FC = () => {
  const {
    currentUser,
    books,
    demands,
    vendorOrders,
    confirmVendorOrder,
    updateVendorOrderStatus,
    fulfillDemandWithVendorOrder,
    createShipment,
    showToast
  } = useStore();

  // Active Tab
  const [activeTab, setActiveTab] = useState<'orders' | 'demands' | 'tracker' | 'dispatch'>('orders');

  // Filters & Search for Orders
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('ALL');

  // Filters & Search for Tracker
  const [trackerSearch, setTrackerSearch] = useState('');
  const [trackerStatusFilter, setTrackerStatusFilter] = useState<string>('ALL');

  // Modal State: Confirm Order Modal
  const [confirmingOrder, setConfirmingOrder] = useState<VendorOrder | null>(null);
  const [confirmedItems, setConfirmedItems] = useState<
    { bookId: string; quantity: number; unitWholesalePrice: number }[]
  >([]);
  const [confirmCarrier, setConfirmCarrier] = useState('Apex Freight Express');
  const [confirmTracking, setConfirmTracking] = useState('');
  const [confirmEta, setConfirmEta] = useState('');
  const [confirmNotes, setConfirmNotes] = useState('');

  // Modal State: Fulfill Demanded Book Modal
  const [fulfillingDemand, setFulfillingDemand] = useState<CustomerDemand | null>(null);
  const [demandQty, setDemandQty] = useState(20);
  const [demandPrice, setDemandPrice] = useState(450);
  const [demandNotes, setDemandNotes] = useState('Immediate distributor fulfillment for customer backlog.');

  // Modal State: View Wholesale Packing Slip / Invoice
  const [viewingWaybillOrder, setViewingWaybillOrder] = useState<VendorOrder | null>(null);

  // Manual Direct Dispatch State
  const defaultDispatchBook = books[3] || books[0];
  const [selectedBookId, setSelectedBookId] = useState<string>(defaultDispatchBook?.id || '');
  const [dispatchQty, setDispatchQty] = useState<number>(20);
  const [unitWholesalePrice, setUnitWholesalePrice] = useState<number>(
    defaultDispatchBook?.supplierCost || 520
  );
  const [vendorNotes, setVendorNotes] = useState<string>('Direct publisher replenishment dispatch.');
  const [trackingNumber, setTrackingNumber] = useState<string>(
    `TRK-APEX-${Math.floor(100000 + Math.random() * 900000)}`
  );

  const selectedBook = books.find((b) => b.id === selectedBookId) || books[0];

  // Open Confirm Modal for an Order
  const handleOpenConfirmModal = (order: VendorOrder) => {
    setConfirmingOrder(order);
    setConfirmedItems(
      order.items.map((it) => ({
        bookId: it.bookId,
        quantity: it.quantity,
        unitWholesalePrice: it.unitWholesalePrice
      }))
    );
    setConfirmCarrier(order.carrier || 'Apex Freight Express');
    setConfirmTracking(
      order.trackingNumber || `TRK-APEX-${Math.floor(100000 + Math.random() * 900000)}`
    );
    const inThreeDays = new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0];
    setConfirmEta(order.expectedDeliveryDate || inThreeDays);
    setConfirmNotes(order.vendorNotes || 'Hardcover edition inspected and packed in protective crates.');
  };

  // Submit Order Confirmation
  const handleSubmitConfirmation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmingOrder) return;

    confirmVendorOrder(confirmingOrder.id, {
      confirmedItems,
      carrier: confirmCarrier,
      trackingNumber: confirmTracking,
      expectedDeliveryDate: confirmEta,
      vendorNotes: confirmNotes
    });

    setConfirmingOrder(null);
  };

  // Open Demand Fulfillment Modal
  const handleOpenDemandModal = (demand: CustomerDemand) => {
    setFulfillingDemand(demand);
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
    setDemandPrice(matchingBook?.supplierCost || 450);
    setDemandQty(20);
    setDemandNotes(`Distributor fulfillment resolving patron demand #${demand.id} for "${demand.bookTitle}".`);
  };

  // Submit Demand Fulfillment
  const handleSubmitDemandFulfillment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fulfillingDemand) return;

    fulfillDemandWithVendorOrder(
      fulfillingDemand.id,
      fulfillingDemand.bookTitle,
      fulfillingDemand.bookAuthor,
      demandQty,
      demandPrice,
      demandNotes
    );

    setFulfillingDemand(null);
  };

  // Direct Shipment submission
  const handleCreateDirectShipment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBook || dispatchQty <= 0) return;

    const shipmentItem: SupplyShipmentItem = {
      bookId: selectedBook.id,
      bookTitle: selectedBook.title,
      isbn: selectedBook.isbn,
      quantity: dispatchQty,
      unitWholesaleCost: unitWholesalePrice || selectedBook.supplierCost
    };

    const totalVal = Number((shipmentItem.quantity * shipmentItem.unitWholesaleCost).toFixed(2));

    createShipment({
      vendorId: currentUser?.id || 'VND-501',
      vendorCompany: currentUser?.vendorCompany || 'Apex Literary & University Distributors',
      items: [shipmentItem],
      totalWholesaleValue: totalVal,
      status: 'Arrived at Store', // Direct manual replenishment ready for intake
      trackingNumber,
      carrier: 'Apex Direct Courier',
      dispatchDate: new Date().toLocaleDateString([], { dateStyle: 'short' }),
      notes: vendorNotes
    });

    setTrackingNumber(`TRK-APEX-${Math.floor(100000 + Math.random() * 900000)}`);
    setDispatchQty(20);
  };

  // Computed Telemetry & Metrics
  const pendingOrdersCount = vendorOrders.filter((o) => o.status === 'Pending Confirmation').length;
  const inTransitOrders = vendorOrders.filter(
    (o) => o.status === 'Dispatched' || o.status === 'In Transit'
  );
  const inTransitUnits = inTransitOrders.reduce((sum, o) => sum + o.totalQuantity, 0);
  const inTransitValuation = inTransitOrders.reduce((sum, o) => sum + o.totalAmount, 0);

  const totalDeliveredValue = vendorOrders
    .filter((o) => o.status === 'Delivered to Store' || o.status === 'Accepted into Stock')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  // Filtered Orders
  const filteredOrders = useMemo(() => {
    return vendorOrders.filter((order) => {
      const matchSearch =
        order.orderNumber.toLowerCase().includes(orderSearch.toLowerCase()) ||
        order.placedByName.toLowerCase().includes(orderSearch.toLowerCase()) ||
        order.items.some(
          (it) =>
            it.title.toLowerCase().includes(orderSearch.toLowerCase()) ||
            it.isbn.includes(orderSearch)
        );

      const matchStatus =
        orderStatusFilter === 'ALL' || order.status === orderStatusFilter;

      return matchSearch && matchStatus;
    });
  }, [vendorOrders, orderSearch, orderStatusFilter]);

  // Filtered Tracker Orders
  const filteredTrackerOrders = useMemo(() => {
    return vendorOrders.filter((order) => {
      const matchSearch =
        order.orderNumber.toLowerCase().includes(trackerSearch.toLowerCase()) ||
        (order.trackingNumber && order.trackingNumber.toLowerCase().includes(trackerSearch.toLowerCase())) ||
        order.items.some((it) => it.title.toLowerCase().includes(trackerSearch.toLowerCase()));

      const matchStatus =
        trackerStatusFilter === 'ALL' || order.status === trackerStatusFilter;

      return matchSearch && matchStatus;
    });
  }, [vendorOrders, trackerSearch, trackerStatusFilter]);

  // Helper for status badge styling
  const getStatusBadge = (status: VendorOrderStatus) => {
    switch (status) {
      case 'Pending Confirmation':
        return 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30 animate-pulse';
      case 'Order Confirmed':
        return 'bg-blue-100 text-blue-900 border-blue-300 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30';
      case 'Dispatched':
        return 'bg-purple-100 text-purple-900 border-purple-300 dark:bg-purple-500/15 dark:text-purple-300 dark:border-purple-500/30';
      case 'In Transit':
        return 'bg-cyan-100 text-cyan-900 border-cyan-300 dark:bg-cyan-500/15 dark:text-cyan-300 dark:border-cyan-500/30';
      case 'Delivered to Store':
        return 'bg-emerald-100 text-emerald-900 border-emerald-300 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30';
      case 'Accepted into Stock':
        return 'bg-green-100 text-green-900 border-green-300 dark:bg-green-500/15 dark:text-green-300 dark:border-green-500/30';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-300 dark:bg-slate-800 dark:text-slate-300';
    }
  };

  // Helper for Stepper stages
  const getStepState = (currentStatus: VendorOrderStatus, stepIndex: number) => {
    const sequence: VendorOrderStatus[] = [
      'Pending Confirmation',
      'Order Confirmed',
      'In Transit',
      'Delivered to Store',
      'Accepted into Stock'
    ];
    const currentIndex = sequence.indexOf(
      currentStatus === 'Dispatched' ? 'In Transit' : currentStatus
    );

    if (currentIndex > stepIndex) return 'completed';
    if (currentIndex === stepIndex) return 'current';
    return 'upcoming';
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Header */}
      <div className="p-6 rounded-2xl bg-amber-50/80 dark:bg-gradient-to-r dark:from-slate-900 dark:via-slate-850 dark:to-slate-900 border border-amber-200/80 dark:border-slate-800 shadow-md dark:shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center font-bold shadow-sm">
            <Truck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-serif font-black text-slate-900 dark:text-white">
                Publisher &amp; Vendor Supply Operations
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-cyan-500/15 text-cyan-800 dark:text-cyan-400 border border-cyan-500/30 font-semibold">
                Vendor ID: {currentUser?.id || 'VND-501'}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {currentUser?.vendorCompany || 'Apex Literary & University Distributors'} · B2B Wholesale Fulfillment &amp; Tracking
            </p>
          </div>
        </div>

        {/* Top Telemetry Cards */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="bg-white dark:bg-slate-950 p-2.5 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs shadow-sm">
            <span className="text-[10px] font-mono text-slate-500 uppercase block font-semibold">Store Orders</span>
            <div className="flex items-center gap-1.5 font-mono">
              <span className="text-slate-900 dark:text-white font-bold text-sm">{vendorOrders.length}</span>
              {pendingOrdersCount > 0 && (
                <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-400 text-[10px] font-bold border border-amber-500/30">
                  {pendingOrdersCount} Need Confirmation
                </span>
              )}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-950 p-2.5 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs shadow-sm">
            <span className="text-[10px] font-mono text-slate-500 uppercase block font-semibold">In Transit Pipeline</span>
            <div className="flex items-center gap-2 font-mono">
              <span className="text-cyan-700 dark:text-cyan-400 font-bold text-sm">{inTransitUnits} units</span>
              <span className="text-slate-400 dark:text-slate-600">·</span>
              <span className="text-slate-700 dark:text-slate-300 font-bold">₹{inTransitValuation.toFixed(2)}</span>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-950 p-2.5 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs shadow-sm">
            <span className="text-[10px] font-mono text-slate-500 uppercase block font-semibold">Total Fulfilled Value</span>
            <span className="text-emerald-700 dark:text-emerald-400 font-mono font-bold text-sm">
              ₹{totalDeliveredValue.toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {/* Primary Tab Navigation */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 bg-slate-100 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('orders')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all cursor-pointer ${
            activeTab === 'orders'
              ? 'bg-amber-400 text-slate-950 font-bold shadow-md shadow-amber-400/20'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Received Store Orders</span>
          {pendingOrdersCount > 0 && (
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                activeTab === 'orders'
                  ? 'bg-slate-950 text-amber-400'
                  : 'bg-amber-400 text-slate-950'
              }`}
            >
              {pendingOrdersCount}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('demands')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all cursor-pointer ${
            activeTab === 'demands'
              ? 'bg-amber-400 text-slate-950 font-bold shadow-md shadow-amber-400/20'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Boxes className="w-4 h-4" />
          <span>Demanded / Required Books</span>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
            {demands.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('tracker')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all cursor-pointer ${
            activeTab === 'tracker'
              ? 'bg-amber-400 text-slate-950 font-bold shadow-md shadow-amber-400/20'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Truck className="w-4 h-4" />
          <span>Supply &amp; Delivery Status Tracker</span>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-cyan-100 dark:bg-cyan-900/40 text-cyan-800 dark:text-cyan-300 font-bold">
            {inTransitOrders.length} Active
          </span>
        </button>

        <button
          onClick={() => setActiveTab('dispatch')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all cursor-pointer ${
            activeTab === 'dispatch'
              ? 'bg-amber-400 text-slate-950 font-bold shadow-md shadow-amber-400/20'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <PackagePlus className="w-4 h-4" />
          <span>Direct Replenishment Dispatch</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: RECEIVED STORE ORDERS (SHOPKEEPER & MANAGER)                       */}
      {/* ========================================================================= */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-sm">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by PO #, Title, ISBN, or Placed By..."
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 outline-none focus:border-amber-500"
              />
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-xs text-slate-500 font-medium">Status:</span>
              {(['ALL', 'Pending Confirmation', 'Order Confirmed', 'In Transit', 'Accepted into Stock'] as const).map(
                (st) => (
                  <button
                    key={st}
                    onClick={() => setOrderStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      orderStatusFilter === st
                        ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950 font-bold shadow-sm'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {st === 'ALL' ? 'All Orders' : st}
                  </button>
                )
              )}
            </div>
          </div>

          {/* Orders Listing */}
          {filteredOrders.length === 0 ? (
            <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-500">
              <Layers className="w-10 h-10 mx-auto mb-2 text-slate-400 opacity-60" />
              <p className="text-sm font-semibold">No store orders match your filter criteria.</p>
              <p className="text-xs text-slate-400 mt-1">Orders placed by the Shopkeeper or Manager will arrive here.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => {
                const isPending = order.status === 'Pending Confirmation';

                return (
                  <div
                    key={order.id}
                    className={`bg-white dark:bg-slate-900 rounded-2xl border transition-all p-5 space-y-4 shadow-sm ${
                      isPending
                        ? 'border-amber-400/80 dark:border-amber-500/40 ring-2 ring-amber-400/10'
                        : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    {/* Order Card Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="text-base font-serif font-black text-slate-900 dark:text-white">
                          {order.orderNumber}
                        </span>

                        <span
                          className={`px-2.5 py-1 rounded-full text-[11px] font-mono font-bold border ${getStatusBadge(
                            order.status
                          )}`}
                        >
                          ● {order.status}
                        </span>

                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                            order.priority === 'Urgent Priority'
                              ? 'bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-400 border border-rose-300 dark:border-rose-500/30'
                              : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                          }`}
                        >
                          {order.priority}
                        </span>

                        {order.linkedDemandId && (
                          <span className="px-2 py-0.5 rounded bg-purple-100 text-purple-800 dark:bg-purple-500/15 dark:text-purple-300 text-[10px] font-mono font-semibold border border-purple-300 dark:border-purple-500/30">
                            Fulfills Demand: {order.linkedDemandId}
                          </span>
                        )}
                      </div>

                      {/* Originator Metadata */}
                      <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                        <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                        <span>Placed by:</span>
                        <strong className="text-slate-900 dark:text-white font-medium">
                          {order.placedByName}
                        </strong>
                        <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-mono text-slate-600 dark:text-slate-400">
                          {order.placedByRole} · {order.placedById}
                        </span>
                        <span className="text-slate-400">·</span>
                        <span className="font-mono text-[11px]">{order.orderDate}</span>
                      </div>
                    </div>

                    {/* Order Notes if present */}
                    {order.notes && (
                      <div className="p-3 bg-amber-50/60 dark:bg-amber-500/5 rounded-xl border border-amber-200/50 dark:border-amber-500/20 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
                        <Clock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        <div>
                          <strong className="font-semibold block text-[11px] uppercase tracking-wider text-amber-800 dark:text-amber-300">
                            Store Instructions / Backorder Justification:
                          </strong>
                          <span>"{order.notes}"</span>
                        </div>
                      </div>
                    )}

                    {/* Itemized Book Table with Price and Quantity */}
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
                        <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 uppercase font-mono text-[10px] border-b border-slate-200 dark:border-slate-800">
                          <tr>
                            <th className="p-2.5">Demanded Title &amp; Author</th>
                            <th className="p-2.5">ISBN</th>
                            <th className="p-2.5 text-right">Requested Quantity</th>
                            <th className="p-2.5 text-right">Wholesale Unit Price</th>
                            <th className="p-2.5 text-right">Wholesale Total</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                          {order.items.map((item, idx) => (
                            <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/50">
                              <td className="p-2.5">
                                <div className="font-bold text-slate-900 dark:text-white">{item.title}</div>
                                <div className="text-[11px] text-slate-500">{item.author}</div>
                              </td>
                              <td className="p-2.5 font-mono text-slate-500">{item.isbn}</td>
                              <td className="p-2.5 text-right font-mono font-bold text-slate-900 dark:text-white">
                                {item.quantity} Units
                              </td>
                              <td className="p-2.5 text-right font-mono text-slate-700 dark:text-slate-300">
                                ₹{item.unitWholesalePrice.toFixed(2)}
                              </td>
                              <td className="p-2.5 text-right font-mono font-bold text-amber-700 dark:text-amber-400">
                                ₹{(item.quantity * item.unitWholesalePrice).toFixed(2)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 font-mono text-xs">
                          <tr>
                            <td colSpan={2} className="p-2.5 font-bold text-slate-900 dark:text-white">
                              Total Required Supply
                            </td>
                            <td className="p-2.5 text-right font-bold text-slate-900 dark:text-white">
                              {order.totalQuantity} Books
                            </td>
                            <td className="p-2.5 text-right text-slate-500">Order Valuation:</td>
                            <td className="p-2.5 text-right font-black text-amber-700 dark:text-amber-400 text-sm">
                              ₹{order.totalAmount.toFixed(2)}
                            </td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>

                    {/* Vendor Confirmed Notes / Carrier details if confirmed */}
                    {(order.carrier || order.trackingNumber || order.vendorNotes) && (
                      <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-3">
                          <Building2 className="w-4 h-4 text-cyan-600 shrink-0" />
                          <div>
                            <span className="text-slate-500 text-[11px] block">Confirmed Courier Carrier:</span>
                            <strong className="text-slate-900 dark:text-white font-mono">
                              {order.carrier || 'Apex Freight Express'}
                            </strong>
                          </div>
                        </div>

                        {order.trackingNumber && (
                          <div className="flex items-center gap-2 font-mono">
                            <span className="text-slate-500 text-[11px]">Tracking:</span>
                            <span className="text-amber-700 dark:text-amber-400 font-bold">{order.trackingNumber}</span>
                          </div>
                        )}

                        {order.expectedDeliveryDate && (
                          <div className="text-[11px] font-mono text-slate-500">
                            ETA: <strong className="text-slate-900 dark:text-white">{order.expectedDeliveryDate}</strong>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Action Toolbar */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                      <button
                        onClick={() => setViewingWaybillOrder(order)}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>Print Waybill &amp; Wholesale Invoice</span>
                      </button>

                      <div className="flex items-center gap-2">
                        {isPending && (
                          <>
                            <button
                              onClick={() => handleOpenConfirmModal(order)}
                              className="px-4 py-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
                            >
                              <CheckCircle className="w-4 h-4" />
                              <span>Confirm Order (Price &amp; Quantity)</span>
                            </button>
                          </>
                        )}

                        {order.status === 'Order Confirmed' && (
                          <button
                            onClick={() =>
                              updateVendorOrderStatus(order.id, 'In Transit', {
                                carrier: order.carrier || 'Apex Freight Express',
                                trackingNumber: order.trackingNumber || `TRK-APEX-${Math.floor(100000 + Math.random() * 900000)}`
                              })
                            }
                            className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
                          >
                            <Truck className="w-4 h-4" />
                            <span>Dispatch &amp; Start In-Transit Tracking</span>
                          </button>
                        )}

                        {order.status === 'In Transit' && (
                          <button
                            onClick={() => updateVendorOrderStatus(order.id, 'Delivered to Store')}
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
                          >
                            <PackageCheck className="w-4 h-4" />
                            <span>Mark Delivered to Bookstore Dock</span>
                          </button>
                        )}

                        {order.status === 'Delivered to Store' && (
                          <span className="px-3 py-1.5 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 text-xs font-mono font-semibold rounded-xl border border-emerald-300 dark:border-emerald-800 flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Delivered at Dock · Ready for Manager / Shopkeeper Intake</span>
                          </span>
                        )}

                        {order.status === 'Accepted into Stock' && (
                          <span className="px-3 py-1.5 bg-green-50 text-green-800 dark:bg-green-950/40 dark:text-green-300 text-xs font-mono font-bold rounded-xl border border-green-300 dark:border-green-800 flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5 text-green-600" />
                            <span>Inventory Updated in Store Catalog</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: DEMANDED & REQUIRED BOOKS QUEUE                                    */}
      {/* ========================================================================= */}
      {activeTab === 'demands' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
            <div>
              <h3 className="font-serif font-bold text-base text-slate-900 dark:text-white">
                Customer Demands &amp; Backlog Replenishment Pipeline
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Out-of-stock titles demanded by registered patrons and flagged by store management. Confirm orders directly from publisher inventory.
              </p>
            </div>
            <span className="px-3 py-1 bg-amber-400/15 text-amber-800 dark:text-amber-300 font-mono font-bold text-xs rounded-full border border-amber-400/30">
              {demands.length} Active Demands
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {demands.map((demand) => {
              const matchingBook = books.find((b) =>
                b.title.toLowerCase().includes(demand.bookTitle.toLowerCase())
              );
              const isFulfilled = demand.status === 'Arrived in Stock';

              return (
                <div
                  key={demand.id}
                  className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3 shadow-sm flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-amber-700 dark:text-amber-400 text-xs">
                        {demand.id}
                      </span>
                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 rounded-full border font-semibold ${
                          isFulfilled
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-500/10 dark:text-emerald-400'
                            : demand.status === 'Order Placed with Vendor'
                            ? 'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-500/10 dark:text-blue-300'
                            : 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-500/10 dark:text-amber-400'
                        }`}
                      >
                        ● {demand.status}
                      </span>
                    </div>

                    <div>
                      <h4 className="font-serif font-bold text-sm text-slate-900 dark:text-white">
                        {demand.bookTitle}
                      </h4>
                      <p className="text-xs text-slate-600 dark:text-slate-400">by {demand.bookAuthor}</p>
                    </div>

                    <div className="p-2.5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 text-xs space-y-1">
                      <div className="flex justify-between text-slate-600 dark:text-slate-400 text-[11px]">
                        <span>Patron: <strong className="text-slate-900 dark:text-white">{demand.customerName}</strong></span>
                        <span className="font-mono">{demand.customerId}</span>
                      </div>
                      <div className="flex justify-between text-slate-600 dark:text-slate-400 text-[11px]">
                        <span>Priority Urgency:</span>
                        <strong className="text-amber-700 dark:text-amber-400 font-mono">{demand.urgency}</strong>
                      </div>
                      {matchingBook && (
                        <div className="flex justify-between text-slate-600 dark:text-slate-400 text-[11px] pt-1 border-t border-slate-200 dark:border-slate-800">
                          <span>Store Catalog Stock:</span>
                          <span className={`font-mono font-bold ${matchingBook.stock < 4 ? 'text-rose-600' : 'text-emerald-600'}`}>
                            {matchingBook.stock} Units Left
                          </span>
                        </div>
                      )}
                    </div>

                    {demand.notes && (
                      <p className="text-[11px] text-slate-500 italic">"{demand.notes}"</p>
                    )}
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    {demand.vendorPoNumber ? (
                      <span className="text-[11px] font-mono text-slate-500">
                        Linked PO: <strong className="text-cyan-700 dark:text-cyan-400">{demand.vendorPoNumber}</strong>
                      </span>
                    ) : (
                      <span className="text-[11px] font-mono text-amber-700 dark:text-amber-400 font-semibold">
                        Awaiting PO Confirmation
                      </span>
                    )}

                    {!isFulfilled && (
                      <button
                        onClick={() => handleOpenDemandModal(demand)}
                        className="px-3.5 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle className="w-3.5 h-3.5" />
                        <span>Confirm Required Order</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: SUPPLY & DELIVERY STATUS TRACKER (PRICE & QUANTITY)                */}
      {/* ========================================================================= */}
      {activeTab === 'tracker' && (
        <div className="space-y-6">
          {/* Tracker Filter & Search */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-sm">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search delivery pipeline by PO #, Tracking #, or Title..."
                value={trackerSearch}
                onChange={(e) => setTrackerSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 outline-none focus:border-amber-500"
              />
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-xs text-slate-500 font-medium">Tracking Status:</span>
              {(['ALL', 'Order Confirmed', 'In Transit', 'Delivered to Store', 'Accepted into Stock'] as const).map(
                (st) => (
                  <button
                    key={st}
                    onClick={() => setTrackerStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      trackerStatusFilter === st
                        ? 'bg-cyan-600 text-white font-bold shadow-sm'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {st === 'ALL' ? 'All Deliveries' : st}
                  </button>
                )
              )}
            </div>
          </div>

          {/* Tracker Cards */}
          <div className="space-y-6">
            {filteredTrackerOrders.map((order) => {
              return (
                <div
                  key={order.id}
                  className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-6 shadow-sm"
                >
                  {/* Top Bar: PO #, Carrier, and Status */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                    <div className="space-y-1">
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="text-lg font-serif font-black text-slate-900 dark:text-white">
                          {order.orderNumber}
                        </span>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-mono font-bold border ${getStatusBadge(
                            order.status
                          )}`}
                        >
                          ● {order.status}
                        </span>
                        {order.priority && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                            {order.priority}
                          </span>
                        )}
                      </div>

                      <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 flex-wrap">
                        <span>Carrier:</span>
                        <strong className="text-slate-900 dark:text-white font-semibold">
                          {order.carrier || 'Apex Freight Express'}
                        </strong>
                        <span>·</span>
                        <span>Tracking:</span>
                        <span className="font-mono text-amber-700 dark:text-amber-400 font-bold">
                          {order.trackingNumber || 'Pending Courier Waybill'}
                        </span>
                        {order.expectedDeliveryDate && (
                          <>
                            <span>·</span>
                            <span>ETA: {order.expectedDeliveryDate}</span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Quick advance control */}
                    <div className="flex items-center gap-2 shrink-0">
                      {order.status === 'Pending Confirmation' && (
                        <button
                          onClick={() => handleOpenConfirmModal(order)}
                          className="px-3.5 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl shadow-sm transition-colors cursor-pointer"
                        >
                          Confirm Order First
                        </button>
                      )}

                      {order.status === 'Order Confirmed' && (
                        <button
                          onClick={() =>
                            updateVendorOrderStatus(order.id, 'In Transit', {
                              carrier: order.carrier || 'Apex Freight Express',
                              trackingNumber: order.trackingNumber || `TRK-APEX-${Math.floor(100000 + Math.random() * 900000)}`
                            })
                          }
                          className="px-3.5 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs rounded-xl shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer"
                        >
                          <Truck className="w-3.5 h-3.5" />
                          <span>Dispatch to Courier</span>
                        </button>
                      )}

                      {order.status === 'In Transit' && (
                        <button
                          onClick={() => updateVendorOrderStatus(order.id, 'Delivered to Store')}
                          className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer"
                        >
                          <PackageCheck className="w-3.5 h-3.5" />
                          <span>Simulate Dock Arrival</span>
                        </button>
                      )}

                      <button
                        onClick={() => setViewingWaybillOrder(order)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-800 transition-colors cursor-pointer"
                        title="Print Waybill"
                      >
                        <Printer className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* 5-Step Delivery Pipeline Stepper */}
                  <div className="p-4 bg-slate-50 dark:bg-slate-950/80 rounded-2xl border border-slate-200 dark:border-slate-800/80">
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-xs">
                      {[
                        { label: 'Order Received', icon: Clock, desc: order.orderDate },
                        { label: 'Vendor Confirmed', icon: CheckCircle, desc: order.confirmedDate || 'Confirmed' },
                        { label: 'Dispatched & In Transit', icon: Truck, desc: order.dispatchDate || 'Carrier Pickup' },
                        { label: 'Delivered at Dock', icon: PackageCheck, desc: order.deliveredDate || 'Store Reception' },
                        { label: 'Accepted into Stock', icon: Barcode, desc: 'Inventory Incremented' }
                      ].map((step, idx) => {
                        const stepState = getStepState(order.status, idx);
                        const StepIcon = step.icon;

                        return (
                          <div key={idx} className="flex flex-col items-center space-y-1.5">
                            <div
                              className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs transition-colors ${
                                stepState === 'completed'
                                  ? 'bg-emerald-500 text-slate-950 font-black shadow-sm'
                                  : stepState === 'current'
                                  ? 'bg-amber-400 text-slate-950 font-black ring-4 ring-amber-400/20 animate-pulse'
                                  : 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500'
                              }`}
                            >
                              <StepIcon className="w-4 h-4" />
                            </div>
                            <span
                              className={`font-semibold text-[11px] block leading-tight ${
                                stepState === 'completed'
                                  ? 'text-emerald-700 dark:text-emerald-400'
                                  : stepState === 'current'
                                  ? 'text-amber-700 dark:text-amber-400 font-bold'
                                  : 'text-slate-400'
                              }`}
                            >
                              {step.label}
                            </span>
                            <span className="text-[10px] font-mono text-slate-400 block">{step.desc}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Itemized Price and Quantity Supply Ledger */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-900 dark:text-white uppercase font-mono text-[11px] tracking-wider">
                        Consignment Line Items (Verified Price &amp; Quantity)
                      </span>
                      <span className="font-mono text-slate-500">
                        Total {order.totalQuantity} Units · ₹{order.totalAmount.toFixed(2)} Wholesale Value
                      </span>
                    </div>

                    <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                      <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
                        <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 uppercase font-mono text-[10px] border-b border-slate-200 dark:border-slate-800">
                          <tr>
                            <th className="p-3">Book Title &amp; Details</th>
                            <th className="p-3">ISBN</th>
                            <th className="p-3 text-right">Supply Quantity</th>
                            <th className="p-3 text-right">Wholesale Unit Price</th>
                            <th className="p-3 text-right">Wholesale Total</th>
                            <th className="p-3 text-right">Estimated Store Retail</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 bg-white dark:bg-slate-900">
                          {order.items.map((it, idx) => {
                            const catalogBook = books.find((b) => b.id === it.bookId || b.title === it.title);
                            const retailPrice = catalogBook?.price || it.unitWholesalePrice * 1.8;
                            return (
                              <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/50">
                                <td className="p-3">
                                  <div className="font-bold text-slate-900 dark:text-white">{it.title}</div>
                                  <div className="text-[11px] text-slate-500">{it.author}</div>
                                </td>
                                <td className="p-3 font-mono text-slate-500">{it.isbn}</td>
                                <td className="p-3 text-right font-mono font-bold text-slate-900 dark:text-white">
                                  {it.quantity} Copies
                                </td>
                                <td className="p-3 text-right font-mono text-emerald-700 dark:text-emerald-400 font-semibold">
                                  ₹{it.unitWholesalePrice.toFixed(2)}
                                </td>
                                <td className="p-3 text-right font-mono font-black text-amber-700 dark:text-amber-400">
                                  ₹{(it.quantity * it.unitWholesalePrice).toFixed(2)}
                                </td>
                                <td className="p-3 text-right font-mono text-slate-500">
                                  ₹{retailPrice.toFixed(2)} / unit
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Packaging Memo & Delivery Guarantee */}
                  <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-slate-500">
                    <div>
                      Memo: <strong className="text-slate-800 dark:text-slate-200">{order.vendorNotes || 'Standard archival carton packaging.'}</strong>
                    </div>
                    <div className="font-mono text-slate-400">
                      Destination: Alexandria Bookstore · Central Branch Receiving Dock
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: DIRECT REPLENISHMENT DISPATCH                                      */}
      {/* ========================================================================= */}
      {activeTab === 'dispatch' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-sm">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400">
                <PackagePlus className="w-5 h-5" />
                <h3 className="font-serif font-bold text-base text-slate-900 dark:text-white">
                  Dispatch Direct Wholesale Stock to Bookstore
                </h3>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Send non-requisitioned print shipments directly to the bookstore inventory dock with verified wholesale invoice.
              </p>
            </div>

            <form onSubmit={handleCreateDirectShipment} className="space-y-4 text-xs">
              <div>
                <label className="block text-[11px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-1 font-semibold">
                  Catalog Title
                </label>
                <select
                  value={selectedBookId}
                  onChange={(e) => {
                    const bId = e.target.value;
                    setSelectedBookId(bId);
                    const found = books.find((b) => b.id === bId);
                    if (found) setUnitWholesalePrice(found.supplierCost);
                  }}
                  className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:border-amber-500 outline-none"
                >
                  {books.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.title} ({b.format}) - Shelf Stock: {b.stock} units
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-1 font-semibold">
                    Supply Quantity (Units)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="500"
                    required
                    value={dispatchQty}
                    onChange={(e) => setDispatchQty(parseInt(e.target.value) || 1)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white font-mono focus:border-amber-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-1 font-semibold">
                    Wholesale Price (₹) / Unit
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="1"
                    required
                    value={unitWholesalePrice}
                    onChange={(e) => setUnitWholesalePrice(parseFloat(e.target.value) || 10)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white font-mono focus:border-amber-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-1 font-semibold">
                  Carrier Waybill &amp; Tracking Code
                </label>
                <input
                  type="text"
                  required
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white font-mono focus:border-amber-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-1 font-semibold">
                  Packager Memo / Transit Notes
                </label>
                <input
                  type="text"
                  value={vendorNotes}
                  onChange={(e) => setVendorNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:border-amber-500 outline-none"
                />
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <span className="text-slate-600 dark:text-slate-400">Total Shipment Valuation:</span>
                <span className="font-mono font-bold text-amber-700 dark:text-amber-400 text-sm">
                  ₹{(dispatchQty * unitWholesalePrice).toFixed(2)}
                </span>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-amber-400/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Dispatch Supply Batch ({dispatchQty} Copies)</span>
              </button>
            </form>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div className="p-5 rounded-2xl bg-amber-50/50 dark:bg-slate-900 border border-amber-200/60 dark:border-slate-800 space-y-3">
              <h4 className="font-serif font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <Barcode className="w-4 h-4 text-amber-600" />
                <span>Synchronized Store Stock System</span>
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                When you dispatch a supply batch, it immediately logs into the store’s intake ledger. As soon as the storekeeper Arthur Pendelton scans the packages at the receiving dock, the Alexandria catalog physical inventory increments in real-time.
              </p>
              <div className="grid grid-cols-2 gap-3 pt-2 text-xs font-mono">
                <div className="p-3 bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-slate-500 block uppercase">Supplier SLA</span>
                  <span className="font-bold text-emerald-700 dark:text-emerald-400">2-Day Expedited</span>
                </div>
                <div className="p-3 bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-slate-500 block uppercase">Transit Courier</span>
                  <span className="font-bold text-slate-900 dark:text-white">Apex Express Cargo</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 1: CONFIRM ORDER (PRICE & QUANTITY VERIFICATION)                    */}
      {/* ========================================================================= */}
      {confirmingOrder && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-amber-400/40 w-full max-w-2xl shadow-2xl p-6 space-y-5 animate-in fade-in zoom-in duration-150 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-amber-400 text-slate-950 flex items-center justify-center font-bold">
                  <CheckCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-base text-slate-900 dark:text-white">
                    Confirm Store Book Order: {confirmingOrder.orderNumber}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Placed by {confirmingOrder.placedByName} ({confirmingOrder.placedByRole}) on {confirmingOrder.orderDate}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setConfirmingOrder(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitConfirmation} className="space-y-4 text-xs">
              {/* Item verification list */}
              <div className="space-y-2">
                <label className="block text-[11px] font-mono uppercase font-bold text-slate-600 dark:text-slate-400">
                  Verify &amp; Confirm Books, Quantities, and Wholesale Prices
                </label>

                <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                  {confirmingOrder.items.map((it, idx) => {
                    const currentConfirmed = confirmedItems.find((c) => c.bookId === it.bookId) || {
                      quantity: it.quantity,
                      unitWholesalePrice: it.unitWholesalePrice
                    };

                    return (
                      <div
                        key={idx}
                        className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <strong className="text-slate-900 dark:text-white text-xs">{it.title}</strong>
                            <span className="text-slate-500 block text-[11px]">ISBN: {it.isbn}</span>
                          </div>
                          <span className="font-mono font-bold text-amber-700 dark:text-amber-400 text-xs">
                            ₹{(currentConfirmed.quantity * currentConfirmed.unitWholesalePrice).toFixed(2)}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-3 pt-1 border-t border-slate-200 dark:border-slate-800/60">
                          <div>
                            <label className="block text-[10px] text-slate-500 font-mono">Confirmed Quantity (Units)</label>
                            <input
                              type="number"
                              min="1"
                              value={currentConfirmed.quantity}
                              onChange={(e) => {
                                const newQ = parseInt(e.target.value) || 1;
                                setConfirmedItems((prev) =>
                                  prev.map((item) =>
                                    item.bookId === it.bookId ? { ...item, quantity: newQ } : item
                                  )
                                );
                              }}
                              className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white font-mono text-xs"
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] text-slate-500 font-mono">Wholesale Price (₹) / Unit</label>
                            <input
                              type="number"
                              step="0.1"
                              min="1"
                              value={currentConfirmed.unitWholesalePrice}
                              onChange={(e) => {
                                const newP = parseFloat(e.target.value) || 10;
                                setConfirmedItems((prev) =>
                                  prev.map((item) =>
                                    item.bookId === it.bookId ? { ...item, unitWholesalePrice: newP } : item
                                  )
                                );
                              }}
                              className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white font-mono text-xs"
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Delivery logistics settings */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-1 font-semibold">
                    Courier Carrier
                  </label>
                  <select
                    value={confirmCarrier}
                    onChange={(e) => setConfirmCarrier(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white"
                  >
                    <option value="Apex Freight Express">Apex Freight Express</option>
                    <option value="DHL Express Cargo">DHL Express Cargo</option>
                    <option value="FedEx Logistics">FedEx Logistics</option>
                    <option value="Alexandria Guild Courier">Alexandria Guild Courier</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-1 font-semibold">
                    Tracking Number
                  </label>
                  <input
                    type="text"
                    required
                    value={confirmTracking}
                    onChange={(e) => setConfirmTracking(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-1 font-semibold">
                    Estimated Delivery Date
                  </label>
                  <input
                    type="date"
                    required
                    value={confirmEta}
                    onChange={(e) => setConfirmEta(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-1 font-semibold">
                  Vendor Packager Memo / Fulfillment Notes
                </label>
                <input
                  type="text"
                  value={confirmNotes}
                  onChange={(e) => setConfirmNotes(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white"
                  placeholder="e.g. Verified hardcover editions packed in reinforced carton."
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setConfirmingOrder(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>Confirm &amp; Commit Order</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: FULFILL REQUIRED / DEMANDED BOOK MODAL                           */}
      {/* ========================================================================= */}
      {fulfillingDemand && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-amber-400/40 w-full max-w-lg shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-amber-400 text-slate-950 flex items-center justify-center font-bold">
                  <Boxes className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-base text-slate-900 dark:text-white">
                    Confirm Required Demanded Book Order
                  </h3>
                  <p className="text-xs text-slate-500">Demand Ref: {fulfillingDemand.id}</p>
                </div>
              </div>
              <button
                onClick={() => setFulfillingDemand(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitDemandFulfillment} className="space-y-4 text-xs">
              <div className="p-3 bg-amber-50/60 dark:bg-amber-500/10 rounded-xl border border-amber-200/60 dark:border-amber-500/20">
                <div className="font-bold text-slate-900 dark:text-white text-sm">{fulfillingDemand.bookTitle}</div>
                <div className="text-slate-600 dark:text-slate-400">by {fulfillingDemand.bookAuthor}</div>
                <div className="text-[11px] text-slate-500 mt-1">
                  Requested by: {fulfillingDemand.customerName} ({fulfillingDemand.customerId})
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-1 font-semibold">
                    Supply Quantity (Units)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="200"
                    required
                    value={demandQty}
                    onChange={(e) => setDemandQty(parseInt(e.target.value) || 1)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-1 font-semibold">
                    Wholesale Price (₹) / Unit
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="1"
                    required
                    value={demandPrice}
                    onChange={(e) => setDemandPrice(parseFloat(e.target.value) || 10)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-slate-600 dark:text-slate-400 mb-1 font-semibold">
                  Distributor Fulfillment Memo
                </label>
                <input
                  type="text"
                  value={demandNotes}
                  onChange={(e) => setDemandNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                />
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 flex justify-between font-mono">
                <span>Total Wholesale Invoiced:</span>
                <span className="font-bold text-amber-700 dark:text-amber-400">
                  ₹{(demandQty * demandPrice).toFixed(2)}
                </span>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setFulfillingDemand(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-xl shadow-md cursor-pointer"
                >
                  Confirm &amp; Place Supply PO
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 3: WAYBILL & WHOLESALE PACKING SLIP INVOICE                         */}
      {/* ========================================================================= */}
      {viewingWaybillOrder && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-300 dark:border-slate-700 w-full max-w-xl shadow-2xl p-6 space-y-5 text-slate-900 dark:text-white">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Barcode className="w-6 h-6 text-amber-600" />
                <div>
                  <h3 className="font-serif font-black text-base">B2B Wholesale Dispatch Waybill</h3>
                  <p className="text-xs text-slate-500 font-mono">Bill of Lading: {viewingWaybillOrder.orderNumber}</p>
                </div>
              </div>
              <button
                onClick={() => setViewingWaybillOrder(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-[10px] font-mono text-slate-500 uppercase block font-semibold">Shipper / Vendor</span>
                  <strong className="text-slate-900 dark:text-white block font-serif">
                    {viewingWaybillOrder.vendorCompany}
                  </strong>
                  <span className="text-slate-500 text-[11px] font-mono">Vendor ID: {viewingWaybillOrder.vendorId}</span>
                </div>

                <div>
                  <span className="text-[10px] font-mono text-slate-500 uppercase block font-semibold">Consignee</span>
                  <strong className="text-slate-900 dark:text-white block font-serif">Alexandria Book Guild</strong>
                  <span className="text-slate-500 text-[11px]">Attn: Arthur Pendelton / Clara Oswald</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200 dark:border-slate-800 text-[11px] font-mono">
                <div>
                  <span className="text-slate-400 block">Carrier:</span>
                  <strong className="text-slate-800 dark:text-slate-200">{viewingWaybillOrder.carrier || 'Apex Freight'}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Tracking:</span>
                  <strong className="text-amber-700 dark:text-amber-400">{viewingWaybillOrder.trackingNumber || 'N/A'}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Status:</span>
                  <strong className="text-emerald-700 dark:text-emerald-400">{viewingWaybillOrder.status}</strong>
                </div>
              </div>
            </div>

            {/* Line items */}
            <div className="space-y-2">
              <div className="text-[11px] font-mono uppercase font-bold text-slate-500">Manifest Contents</div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {viewingWaybillOrder.items.map((it, idx) => (
                  <div key={idx} className="py-2 flex justify-between items-center">
                    <div>
                      <span className="font-bold text-slate-900 dark:text-white">{it.title}</span>
                      <span className="text-[11px] text-slate-500 block">ISBN: {it.isbn} · {it.quantity} Copies</span>
                    </div>
                    <span className="font-mono font-bold text-amber-700 dark:text-amber-400">
                      ₹{(it.quantity * it.unitWholesalePrice).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex justify-between pt-3 border-t-2 border-slate-200 dark:border-slate-800 font-mono text-xs">
                <span className="font-bold">Total Invoiced Amount:</span>
                <span className="font-black text-sm text-amber-700 dark:text-amber-400">
                  ₹{viewingWaybillOrder.totalAmount.toFixed(2)}
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => {
                  window.print();
                }}
                className="px-4 py-2 bg-slate-900 text-white dark:bg-white dark:text-slate-950 font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print Waybill</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
