import { useState, useEffect } from 'react';
import { Search, Calendar, FileText, Eye, X, Printer, Filter } from 'lucide-react';
import { Transaction } from '../types';
import { getTransactions, formatCurrency, formatDate } from '../utils/storage';

export default function TransactionHistory() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);

  useEffect(() => {
    setTransactions(getTransactions().sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ));
  }, []);

  const filteredTransactions = transactions.filter(t => {
    const matchSearch = t.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchDate = !dateFilter || t.createdAt.startsWith(dateFilter);
    return matchSearch && matchDate;
  });

  const totalRevenue = filteredTransactions.reduce((sum, t) => sum + t.total, 0);

  const getPaymentMethodLabel = (method: string) => {
    switch (method) {
      case 'cash': return 'Tunai';
      case 'card': return 'Kartu';
      case 'transfer': return 'Transfer';
      case 'ewallet': return 'E-Wallet';
      default: return method;
    }
  };

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari transaksi atau pelanggan..."
              className="w-full pl-10 pr-4 py-3 border rounded-xl focus:outline-none focus:border-blue-500"
            />
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-gray-400" />
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="px-3 py-3 border rounded-xl focus:outline-none focus:border-blue-500"
            />
          </div>
          {dateFilter && (
            <button
              onClick={() => setDateFilter('')}
              className="px-4 py-3 bg-gray-100 rounded-xl hover:bg-gray-200 text-sm"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <p className="text-sm text-gray-500">Total Transaksi</p>
          <p className="text-2xl font-bold text-gray-800">{filteredTransactions.length}</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <p className="text-sm text-gray-500">Total Pendapatan</p>
          <p className="text-xl font-bold text-green-600">{formatCurrency(totalRevenue)}</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <p className="text-sm text-gray-500">Rata-rata Transaksi</p>
          <p className="text-xl font-bold text-blue-600">
            {formatCurrency(filteredTransactions.length > 0 ? totalRevenue / filteredTransactions.length : 0)}
          </p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <p className="text-sm text-gray-500">Total Item Terjual</p>
          <p className="text-2xl font-bold text-gray-800">
            {filteredTransactions.reduce((sum, t) => sum + t.items.reduce((s, i) => s + i.quantity, 0), 0)}
          </p>
        </div>
      </div>

      {/* Transaction List */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">ID Transaksi</th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Tanggal</th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Pelanggan</th>
                <th className="text-center px-4 py-3 text-sm font-semibold text-gray-600">Item</th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Pembayaran</th>
                <th className="text-right px-4 py-3 text-sm font-semibold text-gray-600">Total</th>
                <th className="text-center px-4 py-3 text-sm font-semibold text-gray-600">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredTransactions.map(transaction => (
                <tr key={transaction.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <span className="font-mono text-xs bg-gray-100 px-2 py-1 rounded">
                      {transaction.id.slice(0, 8).toUpperCase()}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {formatDate(transaction.createdAt)}
                  </td>
                  <td className="px-4 py-3 font-medium">{transaction.customerName}</td>
                  <td className="px-4 py-3 text-center">
                    {transaction.items.reduce((s, i) => s + i.quantity, 0)}
                  </td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                      {getPaymentMethodLabel(transaction.paymentMethod)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-green-600">
                    {formatCurrency(transaction.total)}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button
                      onClick={() => setSelectedTransaction(transaction)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredTransactions.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <FileText className="w-12 h-12 mx-auto mb-2 text-gray-300" />
              <p>Belum ada transaksi</p>
            </div>
          )}
        </div>
      </div>

      {/* Transaction Detail Modal */}
      {selectedTransaction && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">Detail Transaksi</h3>
              <button onClick={() => setSelectedTransaction(null)}>
                <X className="w-6 h-6 text-gray-400" />
              </button>
            </div>

            {/* Receipt */}
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 mb-4 text-sm">
              <div className="text-center mb-3">
                <h4 className="font-bold text-lg">TOKO POS</h4>
                <p className="text-gray-500 text-xs">Jl. Contoh No. 123, Jakarta</p>
              </div>
              <div className="border-t border-dashed pt-2 mb-2 space-y-1">
                <p className="text-xs">No: {selectedTransaction.id.slice(0, 8).toUpperCase()}</p>
                <p className="text-xs">{formatDate(selectedTransaction.createdAt)}</p>
                <p className="text-xs">Kasir: {selectedTransaction.cashierName}</p>
                <p className="text-xs">Pelanggan: {selectedTransaction.customerName}</p>
              </div>
              <div className="border-t border-dashed pt-2 mb-2">
                {selectedTransaction.items.map((item, i) => (
                  <div key={i} className="mb-1">
                    <p className="font-medium">{item.product.name}</p>
                    <div className="flex justify-between text-xs">
                      <span>{item.quantity} x {formatCurrency(item.product.price)}</span>
                      <span>{formatCurrency(item.product.price * item.quantity)}</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="border-t border-dashed pt-2 space-y-1">
                <div className="flex justify-between text-xs">
                  <span>Subtotal</span>
                  <span>{formatCurrency(selectedTransaction.subtotal)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span>Diskon</span>
                  <span>-{formatCurrency(selectedTransaction.discount)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span>PPN</span>
                  <span>{formatCurrency(selectedTransaction.tax)}</span>
                </div>
                <div className="flex justify-between font-bold">
                  <span>TOTAL</span>
                  <span>{formatCurrency(selectedTransaction.total)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span>Bayar ({getPaymentMethodLabel(selectedTransaction.paymentMethod)})</span>
                  <span>{formatCurrency(selectedTransaction.payment)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span>Kembali</span>
                  <span>{formatCurrency(selectedTransaction.change)}</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => window.print()}
              className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 flex items-center justify-center gap-2"
            >
              <Printer className="w-4 h-4" />
              Cetak Kwitansi
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
