import { useState, useEffect, useMemo } from 'react';
import { Calendar, TrendingUp, DollarSign, ShoppingCart, Package, ArrowUpRight, ArrowDownRight, Download, BarChart3, PieChart as PieChartIcon } from 'lucide-react';
import { Transaction } from '../types';
import { getTransactions, formatCurrency, formatDateShort } from '../utils/storage';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, Legend, AreaChart, Area } from 'recharts';

type ReportPeriod = 'daily' | 'weekly' | 'monthly' | 'yearly';

export default function Reports() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [period, setPeriod] = useState<ReportPeriod>('daily');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    setTransactions(getTransactions());
  }, []);

  // Calculate reports based on period
  const reportData = useMemo(() => {
    const now = new Date(selectedDate);
    let startDate: Date;
    let endDate: Date;

    switch (period) {
      case 'daily':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
        break;
      case 'weekly':
        const dayOfWeek = now.getDay();
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dayOfWeek);
        endDate = new Date(startDate);
        endDate.setDate(endDate.getDate() + 7);
        break;
      case 'monthly':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        endDate = new Date(now.getFullYear(), now.getMonth() + 1, 1);
        break;
      case 'yearly':
        startDate = new Date(now.getFullYear(), 0, 1);
        endDate = new Date(now.getFullYear() + 1, 0, 1);
        break;
    }

    const filtered = transactions.filter(t => {
      const tDate = new Date(t.createdAt);
      return tDate >= startDate && tDate < endDate;
    });

    const totalRevenue = filtered.reduce((sum, t) => sum + t.total, 0);
    const totalCost = filtered.reduce((sum, t) => 
      sum + t.items.reduce((s, item) => s + (item.product.cost * item.quantity), 0), 0
    );
    const totalProfit = totalRevenue - totalCost;
    const totalItems = filtered.reduce((sum, t) => sum + t.items.reduce((s, i) => s + i.quantity, 0), 0);
    const totalTransactions = filtered.length;
    const avgTransaction = totalTransactions > 0 ? totalRevenue / totalTransactions : 0;

    // Chart data by day
    const dailyData: { [key: string]: { date: string; revenue: number; profit: number; transactions: number; items: number } } = {};
    
    filtered.forEach(t => {
      const dateKey = t.createdAt.split('T')[0];
      if (!dailyData[dateKey]) {
        dailyData[dateKey] = { date: dateKey, revenue: 0, profit: 0, transactions: 0, items: 0 };
      }
      const dayCost = t.items.reduce((s, item) => s + (item.product.cost * item.quantity), 0);
      dailyData[dateKey].revenue += t.total;
      dailyData[dateKey].profit += t.total - dayCost;
      dailyData[dateKey].transactions += 1;
      dailyData[dateKey].items += t.items.reduce((s, i) => s + i.quantity, 0);
    });

    const chartData = Object.values(dailyData).sort((a, b) => a.date.localeCompare(b.date)).map(d => ({
      ...d,
      date: new Date(d.date).toLocaleDateString('id-ID', { day: '2-digit', month: 'short' }),
    }));

    // Top products
    const productSales: { [key: string]: { name: string; quantity: number; revenue: number } } = {};
    filtered.forEach(t => {
      t.items.forEach(item => {
        if (!productSales[item.product.id]) {
          productSales[item.product.id] = { name: item.product.name, quantity: 0, revenue: 0 };
        }
        productSales[item.product.id].quantity += item.quantity;
        productSales[item.product.id].revenue += item.product.price * item.quantity;
      });
    });
    const topProducts = Object.values(productSales)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 10);

    // Payment method distribution
    const paymentMethods: { [key: string]: number } = {};
    filtered.forEach(t => {
      paymentMethods[t.paymentMethod] = (paymentMethods[t.paymentMethod] || 0) + t.total;
    });
    const paymentData = Object.entries(paymentMethods).map(([name, value]) => ({
      name: name === 'cash' ? 'Tunai' : name === 'card' ? 'Kartu' : name === 'transfer' ? 'Transfer' : 'E-Wallet',
      value,
    }));

    // Category distribution
    const categorySales: { [key: string]: number } = {};
    filtered.forEach(t => {
      t.items.forEach(item => {
        const cat = item.product.category || 'Lainnya';
        categorySales[cat] = (categorySales[cat] || 0) + (item.product.price * item.quantity);
      });
    });
    const categoryData = Object.entries(categorySales)
      .sort((a, b) => b[1] - a[1])
      .map(([name, value]) => ({ name, value }));

    return {
      totalRevenue,
      totalCost,
      totalProfit,
      totalItems,
      totalTransactions,
      avgTransaction,
      chartData,
      topProducts,
      paymentData,
      categoryData,
      filteredTransactions: filtered,
    };
  }, [transactions, period, selectedDate]);

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16'];

  const getPeriodLabel = () => {
    const date = new Date(selectedDate);
    switch (period) {
      case 'daily':
        return date.toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
      case 'weekly':
        const startOfWeek = new Date(date);
        startOfWeek.setDate(date.getDate() - date.getDay());
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 6);
        return `${startOfWeek.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })} - ${endOfWeek.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}`;
      case 'monthly':
        return date.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
      case 'yearly':
        return date.getFullYear().toString();
    }
  };

  return (
    <div className="space-y-6">
      {/* Period Selector */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="flex gap-2">
            {[
              { id: 'daily', label: 'Harian' },
              { id: 'weekly', label: 'Mingguan' },
              { id: 'monthly', label: 'Bulanan' },
              { id: 'yearly', label: 'Tahunan' },
            ].map(p => (
              <button
                key={p.id}
                onClick={() => setPeriod(p.id as ReportPeriod)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                  period === p.id
                    ? 'bg-blue-600 text-white shadow'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-gray-400" />
            <input
              type={period === 'yearly' ? 'number' : period === 'monthly' ? 'month' : 'date'}
              value={period === 'yearly' ? new Date(selectedDate).getFullYear().toString() : period === 'monthly' ? selectedDate.slice(0, 7) : selectedDate}
              onChange={(e) => {
                if (period === 'yearly') {
                  setSelectedDate(`${e.target.value}-01-01`);
                } else if (period === 'monthly') {
                  setSelectedDate(`${e.target.value}-01`);
                } else {
                  setSelectedDate(e.target.value);
                }
              }}
              className="px-3 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>
        <p className="text-sm text-gray-500 mt-2">Periode: {getPeriodLabel()}</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-4 text-white">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign className="w-5 h-5 opacity-80" />
            <span className="text-sm opacity-80">Pendapatan</span>
          </div>
          <p className="text-xl font-bold">{formatCurrency(reportData.totalRevenue)}</p>
        </div>
        <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-xl p-4 text-white">
          <div className="flex items-center gap-2 mb-2">
            <ArrowDownRight className="w-5 h-5 opacity-80" />
            <span className="text-sm opacity-80">Modal</span>
          </div>
          <p className="text-xl font-bold">{formatCurrency(reportData.totalCost)}</p>
        </div>
        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-4 text-white">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-5 h-5 opacity-80" />
            <span className="text-sm opacity-80">Laba Bersih</span>
          </div>
          <p className="text-xl font-bold">{formatCurrency(reportData.totalProfit)}</p>
        </div>
        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-4 text-white">
          <div className="flex items-center gap-2 mb-2">
            <ShoppingCart className="w-5 h-5 opacity-80" />
            <span className="text-sm opacity-80">Transaksi</span>
          </div>
          <p className="text-xl font-bold">{reportData.totalTransactions}</p>
        </div>
        <div className="bg-gradient-to-br from-amber-500 to-amber-600 rounded-xl p-4 text-white">
          <div className="flex items-center gap-2 mb-2">
            <Package className="w-5 h-5 opacity-80" />
            <span className="text-sm opacity-80">Item Terjual</span>
          </div>
          <p className="text-xl font-bold">{reportData.totalItems}</p>
        </div>
        <div className="bg-gradient-to-br from-cyan-500 to-cyan-600 rounded-xl p-4 text-white">
          <div className="flex items-center gap-2 mb-2">
            <BarChart3 className="w-5 h-5 opacity-80" />
            <span className="text-sm opacity-80">Rata-rata</span>
          </div>
          <p className="text-xl font-bold">{formatCurrency(reportData.avgTransaction)}</p>
        </div>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue & Profit Chart */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="font-semibold text-gray-700 mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-500" />
            Pendapatan & Laba
          </h3>
          {reportData.chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={reportData.chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" fontSize={12} />
                <YAxis fontSize={12} tickFormatter={(v) => `${(v/1000).toFixed(0)}k`} />
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                <Legend />
                <Area type="monotone" dataKey="revenue" name="Pendapatan" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.1} />
                <Area type="monotone" dataKey="profit" name="Laba" stroke="#10B981" fill="#10B981" fillOpacity={0.1} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-gray-400">
              <p>Belum ada data transaksi</p>
            </div>
          )}
        </div>

        {/* Transaction Count Chart */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="font-semibold text-gray-700 mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-purple-500" />
            Jumlah Transaksi
          </h3>
          {reportData.chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={reportData.chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Bar dataKey="transactions" name="Transaksi" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="items" name="Item" fill="#EC4899" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-gray-400">
              <p>Belum ada data transaksi</p>
            </div>
          )}
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Payment Method Distribution */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="font-semibold text-gray-700 mb-4 flex items-center gap-2">
            <PieChartIcon className="w-5 h-5 text-green-500" />
            Metode Pembayaran
          </h3>
          {reportData.paymentData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={reportData.paymentData}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  dataKey="value"
                  label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                >
                  {reportData.paymentData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-gray-400">
              <p>Belum ada data</p>
            </div>
          )}
        </div>

        {/* Category Distribution */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="font-semibold text-gray-700 mb-4 flex items-center gap-2">
            <PieChartIcon className="w-5 h-5 text-amber-500" />
            Penjualan per Kategori
          </h3>
          {reportData.categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={reportData.categoryData}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  dataKey="value"
                  label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                >
                  {reportData.categoryData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-gray-400">
              <p>Belum ada data</p>
            </div>
          )}
        </div>
      </div>

      {/* Top Products */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h3 className="font-semibold text-gray-700 mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-blue-500" />
          Produk Terlaris
        </h3>
        {reportData.topProducts.length > 0 ? (
          <div className="space-y-3">
            {reportData.topProducts.map((product, index) => (
              <div key={index} className="flex items-center gap-4">
                <span className={`w-8 h-8 flex items-center justify-center rounded-full text-white font-bold text-sm ${
                  index === 0 ? 'bg-yellow-500' : index === 1 ? 'bg-gray-400' : index === 2 ? 'bg-amber-700' : 'bg-gray-300'
                }`}>
                  {index + 1}
                </span>
                <div className="flex-1">
                  <p className="font-medium text-gray-800">{product.name}</p>
                  <p className="text-sm text-gray-500">{product.quantity} item terjual</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-green-600">{formatCurrency(product.revenue)}</p>
                </div>
                <div className="w-32 bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-500 h-2 rounded-full"
                    style={{ width: `${(product.revenue / reportData.topProducts[0].revenue) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-400">
            <p>Belum ada data produk terjual</p>
          </div>
        )}
      </div>

      {/* Financial Summary Table */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h3 className="font-semibold text-gray-700 mb-4 flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-green-500" />
            Ringkasan Keuangan
          </h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <tbody className="divide-y">
              <tr className="hover:bg-gray-50">
                <td className="py-3 text-gray-600">Total Pendapatan Kotor</td>
                <td className="py-3 text-right font-semibold">{formatCurrency(reportData.totalRevenue)}</td>
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="py-3 text-gray-600">Total Harga Pokok (Modal)</td>
                <td className="py-3 text-right font-semibold text-red-600">{formatCurrency(reportData.totalCost)}</td>
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="py-3 text-gray-600">Laba Kotor</td>
                <td className="py-3 text-right font-semibold text-green-600">{formatCurrency(reportData.totalProfit)}</td>
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="py-3 text-gray-600">Margin Laba</td>
                <td className="py-3 text-right font-semibold">
                  {reportData.totalRevenue > 0 ? ((reportData.totalProfit / reportData.totalRevenue) * 100).toFixed(1) : 0}%
                </td>
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="py-3 text-gray-600">Jumlah Transaksi</td>
                <td className="py-3 text-right font-semibold">{reportData.totalTransactions}</td>
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="py-3 text-gray-600">Rata-rata Nilai Transaksi</td>
                <td className="py-3 text-right font-semibold">{formatCurrency(reportData.avgTransaction)}</td>
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="py-3 text-gray-600">Total Item Terjual</td>
                <td className="py-3 text-right font-semibold">{reportData.totalItems}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Export Button */}
      <div className="flex justify-end">
        <button
          onClick={() => {
            const data = {
              period: getPeriodLabel(),
              summary: {
                totalRevenue: reportData.totalRevenue,
                totalCost: reportData.totalCost,
                totalProfit: reportData.totalProfit,
                totalTransactions: reportData.totalTransactions,
                totalItems: reportData.totalItems,
                avgTransaction: reportData.avgTransaction,
              },
              topProducts: reportData.topProducts,
              transactions: reportData.filteredTransactions,
            };
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `laporan-keuangan-${selectedDate}.json`;
            a.click();
            URL.revokeObjectURL(url);
          }}
          className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition shadow-lg"
        >
          <Download className="w-5 h-5" />
          Export Laporan
        </button>
      </div>
    </div>
  );
}
