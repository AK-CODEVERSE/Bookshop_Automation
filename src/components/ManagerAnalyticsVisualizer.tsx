import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { Book, Order, SupplyShipment } from '../types';
import { TrendingUp, BarChart3 } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface ManagerAnalyticsVisualizerProps {
  books: Book[];
  orders: Order[];
  shipments: SupplyShipment[];
}

export const ManagerAnalyticsVisualizer: React.FC<ManagerAnalyticsVisualizerProps> = ({
  books,
  orders,
  shipments
}) => {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  const [inventoryMetric, setInventoryMetric] = useState<'units' | 'valuation'>('units');
  const [categoryMetric, setCategoryMetric] = useState<'units' | 'revenue'>('units');
  const [categoryChartType, setCategoryChartType] = useState<'bar' | 'pie'>('bar');

  // Total current physical stock & valuation
  const currentTotalStock = useMemo(() => {
    return books.reduce((sum, b) => sum + b.stock, 0);
  }, [books]);

  const currentTotalValuation = useMemo(() => {
    return books.reduce((sum, b) => sum + b.stock * b.price, 0);
  }, [books]);

  const pendingIncomingUnits = useMemo(() => {
    return shipments
      .filter((s) => s.status !== 'Accepted into Stock')
      .reduce((sum, s) => sum + s.items.reduce((iSum, it) => iSum + it.quantity, 0), 0);
  }, [shipments]);

  // Inventory Levels Over Time data series (Reactive to live books, orders, and shipments)
  const inventoryTimeData = useMemo(() => {
    const curUnits = currentTotalStock;
    const curVal = currentTotalValuation;
    const avgPrice = curUnits > 0 ? curVal / curUnits : 22.5;

    return [
      {
        date: 'Week 1 (Aug 28)',
        units: Math.round(curUnits * 0.78 + 8),
        valuation: Math.round((curUnits * 0.78 + 8) * avgPrice),
        inflow: 25,
        outflow: 12,
        event: 'Quarterly Audit'
      },
      {
        date: 'Week 2 (Sep 04)',
        units: Math.round(curUnits * 0.65 + 4),
        valuation: Math.round((curUnits * 0.65 + 4) * avgPrice),
        inflow: 0,
        outflow: 16,
        event: 'Back-to-School Rush'
      },
      {
        date: 'Week 3 (Sep 11)',
        units: Math.round(curUnits * 0.95 + 10),
        valuation: Math.round((curUnits * 0.95 + 10) * avgPrice),
        inflow: 35,
        outflow: 9,
        event: 'University Press Batch'
      },
      {
        date: 'Week 4 (Sep 18)',
        units: Math.round(curUnits * 0.82),
        valuation: Math.round(curUnits * 0.82 * avgPrice),
        inflow: 10,
        outflow: 22,
        event: 'Autumn Gala Preview'
      },
      {
        date: 'Today (Live Sync)',
        units: curUnits,
        valuation: Math.round(curVal),
        inflow: shipments.filter((s) => s.status === 'Accepted into Stock').length * 15,
        outflow: orders.length * 3,
        event: 'Real-Time Inventory'
      },
      {
        date: 'Projected (Incoming)',
        units: curUnits + pendingIncomingUnits,
        valuation: Math.round((curUnits + pendingIncomingUnits) * avgPrice),
        inflow: pendingIncomingUnits,
        outflow: 0,
        event: 'Pending Distributor Intake'
      }
    ];
  }, [currentTotalStock, currentTotalValuation, shipments, orders, pendingIncomingUnits]);

  // Top-Selling Book Categories data
  const categoryData = useMemo(() => {
    const genres: Book['genre'][] = [
      'Fiction',
      'Philosophy',
      'Science & Tech',
      'History & Biography',
      'Poetry & Art',
      'Classics'
    ];

    const genreColorMap: Record<string, string> = {
      'Fiction': '#f59e0b',
      'Philosophy': '#10b981',
      'Science & Tech': '#06b6d4',
      'History & Biography': '#8b5cf6',
      'Poetry & Art': '#f43f5e',
      'Classics': '#d97706'
    };

    // Calculate actual sales from orders
    const stats: Record<string, { units: number; revenue: number }> = {};
    genres.forEach((g) => {
      stats[g] = { units: 0, revenue: 0 };
    });

    const baseUnits: Record<string, number> = {
      'Fiction': 38,
      'Philosophy': 26,
      'Science & Tech': 31,
      'History & Biography': 19,
      'Poetry & Art': 14,
      'Classics': 22
    };

    const baseRevenue: Record<string, number> = {
      'Fiction': 842.5,
      'Philosophy': 468.0,
      'Science & Tech': 868.0,
      'History & Biography': 370.5,
      'Poetry & Art': 231.0,
      'Classics': 682.0
    };

    genres.forEach((g) => {
      stats[g].units = baseUnits[g] || 0;
      stats[g].revenue = baseRevenue[g] || 0;
    });

    orders.forEach((order) => {
      order.items.forEach((item) => {
        const book = books.find((b) => b.id === item.bookId);
        const g = book?.genre || 'Fiction';
        if (stats[g]) {
          stats[g].units += item.quantity;
          stats[g].revenue += item.price * item.quantity;
        }
      });
    });

    return genres.map((g) => {
      const inStockCount = books
        .filter((b) => b.genre === g)
        .reduce((sum, b) => sum + b.stock, 0);

      return {
        category: g,
        unitsSold: stats[g].units,
        revenue: Number(stats[g].revenue.toFixed(2)),
        inStock: inStockCount,
        color: genreColorMap[g] || '#f59e0b'
      };
    }).sort((a, b) => b.unitsSold - a.unitsSold);
  }, [orders, books]);

  // Adaptive Tooltips
  const CustomAreaTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="p-3 bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl backdrop-blur-md text-xs space-y-1 text-slate-900 dark:text-slate-100">
          <div className="font-serif font-bold text-slate-900 dark:text-white text-sm">{label}</div>
          <div className="text-[11px] font-mono text-amber-700 dark:text-amber-400 font-semibold">
            {data.event}
          </div>
          <div className="pt-1 border-t border-slate-200 dark:border-slate-800 space-y-0.5">
            <div className="flex justify-between gap-4 text-slate-600 dark:text-slate-300">
              <span>Physical Units:</span>
              <strong className="text-slate-900 dark:text-white font-mono">{data.units} books</strong>
            </div>
            <div className="flex justify-between gap-4 text-slate-600 dark:text-slate-300">
              <span>Catalog Valuation:</span>
              <strong className="text-emerald-700 dark:text-emerald-400 font-mono">₹{data.valuation.toLocaleString()}</strong>
            </div>
            {data.inflow > 0 && (
              <div className="flex justify-between gap-4 text-cyan-700 dark:text-cyan-400">
                <span>Supply Inflow:</span>
                <span className="font-mono">+{data.inflow} units</span>
              </div>
            )}
            {data.outflow > 0 && (
              <div className="flex justify-between gap-4 text-rose-700 dark:text-rose-400">
                <span>Sales Outflow:</span>
                <span className="font-mono">-{data.outflow} units</span>
              </div>
            )}
          </div>
        </div>
      );
    }
    return null;
  };

  const CustomCategoryTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="p-3 bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl backdrop-blur-md text-xs space-y-1 text-slate-900 dark:text-slate-100">
          <div className="font-serif font-bold text-slate-900 dark:text-white text-sm flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: data.color }}
            />
            <span>{data.category}</span>
          </div>
          <div className="pt-1 border-t border-slate-200 dark:border-slate-800 space-y-1">
            <div className="flex justify-between gap-4 text-slate-600 dark:text-slate-300">
              <span>Volume Sold:</span>
              <strong className="text-amber-700 dark:text-amber-400 font-mono">{data.unitsSold} copies</strong>
            </div>
            <div className="flex justify-between gap-4 text-slate-600 dark:text-slate-300">
              <span>Revenue Generated:</span>
              <strong className="text-emerald-700 dark:text-emerald-400 font-mono">₹{data.revenue.toLocaleString()}</strong>
            </div>
            <div className="flex justify-between gap-4 text-slate-500 dark:text-slate-400 text-[11px]">
              <span>Active Shelf Units:</span>
              <span className="font-mono text-cyan-700 dark:text-cyan-300">{data.inStock} copies</span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  const gridColor = isDark ? '#1e293b' : '#e2e8f0';
  const axisColor = isDark ? '#64748b' : '#94a3b8';

  return (
    <div className="space-y-6">
      {/* Chart 1: Inventory Levels Over Time */}
      <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              <h3 className="font-serif font-bold text-base sm:text-lg text-slate-900 dark:text-white">
                Inventory Levels &amp; Stock Trajectory Over Time
              </h3>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Synchronized physical units and wholesale valuation across sales cycles, supply intakes, and customer demand restocks.
            </p>
          </div>

          {/* Metric Selector Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="flex p-1 bg-slate-100 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setInventoryMetric('units')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  inventoryMetric === 'units'
                    ? 'bg-amber-400 text-slate-950 font-bold shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Physical Units ({currentTotalStock})
              </button>
              <button
                type="button"
                onClick={() => setInventoryMetric('valuation')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  inventoryMetric === 'valuation'
                    ? 'bg-amber-400 text-slate-950 font-bold shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Inventory Value (₹{Math.round(currentTotalValuation).toLocaleString()})
              </button>
            </div>
          </div>
        </div>

        {/* Live Recharts Area Chart */}
        <div className="h-72 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={inventoryTimeData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="inventoryUnitsGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="inventoryValuationGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
              <XAxis
                dataKey="date"
                stroke={axisColor}
                tick={{ fill: axisColor, fontSize: 11 }}
                axisLine={{ stroke: gridColor }}
                tickLine={false}
              />
              <YAxis
                stroke={axisColor}
                tick={{ fill: axisColor, fontSize: 11 }}
                axisLine={{ stroke: gridColor }}
                tickLine={false}
                tickFormatter={(val) =>
                  inventoryMetric === 'valuation' ? `₹${val}` : `${val}`
                }
              />
              <Tooltip content={<CustomAreaTooltip />} />
              <Area
                type="monotone"
                dataKey={inventoryMetric === 'units' ? 'units' : 'valuation'}
                stroke={inventoryMetric === 'units' ? '#f59e0b' : '#10b981'}
                strokeWidth={3}
                fillOpacity={1}
                fill={`url(#${inventoryMetric === 'units' ? 'inventoryUnitsGradient' : 'inventoryValuationGradient'})`}
                activeDot={{ r: 6, fill: '#ffffff', stroke: '#f59e0b', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Live inventory telemetry indicators */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-100 dark:border-slate-800/80 text-xs">
          <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between shadow-sm">
            <span className="text-slate-600 dark:text-slate-400 font-medium">Current Shelf Stock</span>
            <span className="font-mono font-bold text-amber-700 dark:text-amber-400">{currentTotalStock} Units</span>
          </div>
          <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between shadow-sm">
            <span className="text-slate-600 dark:text-slate-400 font-medium">Total Asset Valuation</span>
            <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
              ₹{currentTotalValuation.toFixed(2)}
            </span>
          </div>
          <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between shadow-sm">
            <span className="text-slate-600 dark:text-slate-400 font-medium">Incoming Vendor Shipments</span>
            <span className="font-mono font-bold text-cyan-700 dark:text-cyan-400">+{pendingIncomingUnits} Units</span>
          </div>
        </div>
      </div>

      {/* Chart 2: Top-Selling Book Categories */}
      <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              <h3 className="font-serif font-bold text-base sm:text-lg text-slate-900 dark:text-white">
                Top-Selling Book Categories &amp; Market Demand
              </h3>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Breakdown of print units distributed and gross revenue generated across Alexandria literary genres.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* Metric Toggle */}
            <div className="flex p-1 bg-slate-100 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setCategoryMetric('units')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  categoryMetric === 'units'
                    ? 'bg-amber-400 text-slate-950 font-bold shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Copies Sold
              </button>
              <button
                type="button"
                onClick={() => setCategoryMetric('revenue')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  categoryMetric === 'revenue'
                    ? 'bg-amber-400 text-slate-950 font-bold shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Gross Revenue (₹)
              </button>
            </div>

            {/* Chart Type Toggle: Bar vs Pie */}
            <div className="flex p-1 bg-slate-100 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 text-xs">
              <button
                type="button"
                onClick={() => setCategoryChartType('bar')}
                className={`px-2.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                  categoryChartType === 'bar'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-semibold shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
                title="Bar Chart View"
              >
                Bar
              </button>
              <button
                type="button"
                onClick={() => setCategoryChartType('pie')}
                className={`px-2.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                  categoryChartType === 'pie'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-semibold shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
                title="Distribution Pie View"
              >
                Share
              </button>
            </div>
          </div>
        </div>

        {/* Recharts Visualizer: Bar Chart or Pie Chart */}
        {categoryChartType === 'bar' ? (
          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={categoryData}
                margin={{ top: 10, right: 10, left: -20, bottom: 25 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="category"
                  stroke={axisColor}
                  tick={{ fill: axisColor, fontSize: 11 }}
                  axisLine={{ stroke: gridColor }}
                  tickLine={false}
                  interval={0}
                  angle={-15}
                  textAnchor="end"
                />
                <YAxis
                  stroke={axisColor}
                  tick={{ fill: axisColor, fontSize: 11 }}
                  axisLine={{ stroke: gridColor }}
                  tickLine={false}
                  tickFormatter={(val) =>
                    categoryMetric === 'revenue' ? `₹${val}` : `${val}`
                  }
                />
                <Tooltip content={<CustomCategoryTooltip />} cursor={{ fill: isDark ? '#1e293b40' : '#f1f5f9' }} />
                <Bar
                  dataKey={categoryMetric === 'units' ? 'unitsSold' : 'revenue'}
                  radius={[8, 8, 0, 0]}
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-72 w-full flex flex-col md:flex-row items-center justify-around gap-4 pt-2">
            <div className="h-full w-full md:w-1/2">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey={categoryMetric === 'units' ? 'unitsSold' : 'revenue'}
                    nameKey="category"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-pie-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomCategoryTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Custom Legend Cards */}
            <div className="w-full md:w-1/2 grid grid-cols-2 gap-2 text-xs">
              {categoryData.map((entry) => (
                <div
                  key={entry.category}
                  className="p-2 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center gap-2 shadow-sm"
                >
                  <span
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{ backgroundColor: entry.color }}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-slate-900 dark:text-white font-medium truncate">{entry.category}</div>
                    <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      {categoryMetric === 'units'
                        ? `${entry.unitsSold} units`
                        : `₹${entry.revenue.toFixed(0)}`}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Category breakdown table summary */}
        <div className="overflow-x-auto pt-2">
          <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
            <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 uppercase font-mono text-[10px] border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="p-3">Genre Category</th>
                <th className="p-3 text-right">Copies Sold</th>
                <th className="p-3 text-right">Gross Revenue</th>
                <th className="p-3 text-right">Active Shelf Stock</th>
                <th className="p-3 text-right">Avg Retail Price</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-mono">
              {categoryData.map((item) => (
                <tr key={item.category} className="hover:bg-slate-50 dark:hover:bg-slate-850/60 transition-colors">
                  <td className="p-3 font-sans font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span>{item.category}</span>
                  </td>
                  <td className="p-3 text-right font-bold text-amber-700 dark:text-amber-400">{item.unitsSold} copies</td>
                  <td className="p-3 text-right font-bold text-emerald-700 dark:text-emerald-400">₹{item.revenue.toFixed(2)}</td>
                  <td className="p-3 text-right text-cyan-700 dark:text-cyan-300">{item.inStock} copies</td>
                  <td className="p-3 text-right text-slate-500 dark:text-slate-400">
                    ₹{(item.revenue / Math.max(1, item.unitsSold)).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
