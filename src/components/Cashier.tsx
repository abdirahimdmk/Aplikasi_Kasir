import { useState, useEffect, useRef } from 'react';
import { ShoppingCart, Plus, Minus, Trash2, CreditCard, Wallet, Smartphone, Banknote, Search, ScanBarcode, X, Printer, CheckCircle, Package } from 'lucide-react';
import { Product, CartItem, Transaction } from '../types';
import { getProducts, findProductByBarcode, saveTransaction, formatCurrency, generateBarcode } from '../utils/storage';
import { v4 as uuidv4 } from 'uuid';

export default function Cashier() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [barcodeInput, setBarcodeInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'transfer' | 'ewallet'>('cash');
  const [paymentAmount, setPaymentAmount] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [discount, setDiscount] = useState(0);
  const [showPayment, setShowPayment] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastTransaction, setLastTransaction] = useState<Transaction | null>(null);
  const [showProductList, setShowProductList] = useState(false);
  const barcodeRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setProducts(getProducts());
    barcodeRef.current?.focus();
  }, []);

  const handleBarcodeScan = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && barcodeInput.trim()) {
      const product = findProductByBarcode(barcodeInput.trim());
      if (product) {
        addToCart(product);
        setBarcodeInput('');
      } else {
        alert('Produk dengan barcode tersebut tidak ditemukan!');
        setBarcodeInput('');
      }
    }
  };

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) {
          alert('Stok tidak mencukupi!');
          return prev;
        }
        return prev.map(item =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1, discount: 0 }];
    });
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.product.id === productId) {
        const newQty = item.quantity + delta;
        if (newQty <= 0) return item;
        if (newQty > item.product.stock) {
          alert('Stok tidak mencukupi!');
          return item;
        }
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  const subtotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const itemDiscount = cart.reduce((sum, item) => sum + item.discount, 0);
  const totalDiscount = discount + itemDiscount;
  const tax = Math.round((subtotal - totalDiscount) * 0.11);
  const total = subtotal - totalDiscount + tax;
  const change = parseFloat(paymentAmount || '0') - total;

  const handleCheckout = () => {
    if (cart.length === 0) {
      alert('Keranjang kosong!');
      return;
    }
    setShowPayment(true);
  };

  const processPayment = () => {
    const payment = parseFloat(paymentAmount || '0');
    if (payment < total) {
      alert('Jumlah pembayaran kurang!');
      return;
    }

    const transaction: Transaction = {
      id: uuidv4(),
      items: cart,
      subtotal,
      discount: totalDiscount,
      tax,
      total,
      payment,
      change: payment - total,
      paymentMethod,
      customerName: customerName || 'Umum',
      cashierName: 'Admin',
      createdAt: new Date().toISOString(),
    };

    saveTransaction(transaction);

    // Update stock
    const allProducts = getProducts();
    cart.forEach(item => {
      const idx = allProducts.findIndex(p => p.id === item.product.id);
      if (idx >= 0) {
        allProducts[idx].stock -= item.quantity;
      }
    });
    localStorage.setItem('pos_products', JSON.stringify(allProducts));
    setProducts(allProducts);

    setLastTransaction(transaction);
    setShowPayment(false);
    setShowReceipt(true);
    setCart([]);
    setPaymentAmount('');
    setCustomerName('');
    setDiscount(0);
  };

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.barcode.includes(searchQuery)
  );

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-full">
      {/* Left - Product & Barcode */}
      <div className="flex-1 flex flex-col">
        {/* Barcode Scanner */}
        <div className="bg-white rounded-xl shadow-sm p-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="bg-blue-100 p-3 rounded-lg">
              <ScanBarcode className="w-6 h-6 text-blue-600" />
            </div>
            <div className="flex-1">
              <input
                ref={barcodeRef}
                type="text"
                value={barcodeInput}
                onChange={(e) => setBarcodeInput(e.target.value)}
                onKeyDown={handleBarcodeScan}
                placeholder="Scan barcode atau ketik kode produk..."
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none text-lg"
                autoFocus
              />
            </div>
          </div>
          <div className="mt-3 flex gap-2">
            <button
              onClick={() => setShowProductList(!showProductList)}
              className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 text-sm"
            >
              <Search className="w-4 h-4" />
              Cari Produk
            </button>
          </div>
        </div>

        {/* Product List (searchable) */}
        {showProductList && (
          <div className="bg-white rounded-xl shadow-sm p-4 mb-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-gray-700">Pilih Produk</h3>
              <button onClick={() => setShowProductList(false)}>
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama produk atau barcode..."
              className="w-full px-3 py-2 border rounded-lg mb-3 focus:outline-none focus:border-blue-500"
            />
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-64 overflow-y-auto">
              {filteredProducts.map(product => (
                <button
                  key={product.id}
                  onClick={() => { addToCart(product); setShowProductList(false); }}
                  disabled={product.stock <= 0}
                  className="p-3 border rounded-lg text-left hover:border-blue-500 hover:bg-blue-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <p className="font-medium text-sm truncate">{product.name}</p>
                  <p className="text-blue-600 font-semibold text-sm">{formatCurrency(product.price)}</p>
                  <p className="text-xs text-gray-500">Stok: {product.stock}</p>
                </button>
              ))}
              {filteredProducts.length === 0 && (
                <p className="col-span-full text-center text-gray-500 py-4">Tidak ada produk ditemukan</p>
              )}
            </div>
          </div>
        )}

        {/* Quick Products */}
        <div className="bg-white rounded-xl shadow-sm p-4 flex-1">
          <h3 className="font-semibold text-gray-700 mb-3">Produk Cepat</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
            {products.slice(0, 12).map(product => (
              <button
                key={product.id}
                onClick={() => addToCart(product)}
                disabled={product.stock <= 0}
                className="p-3 border rounded-lg text-left hover:border-blue-500 hover:bg-blue-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <p className="font-medium text-sm truncate">{product.name}</p>
                <p className="text-blue-600 font-semibold text-sm">{formatCurrency(product.price)}</p>
                <p className="text-xs text-gray-500">Stok: {product.stock}</p>
              </button>
            ))}
            {products.length === 0 && (
              <div className="col-span-full text-center py-8 text-gray-500">
                <Package className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                <p>Belum ada produk. Tambahkan produk di menu Produk.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right - Cart */}
      <div className="lg:w-96 flex flex-col">
        <div className="bg-white rounded-xl shadow-sm flex flex-col flex-1">
          {/* Cart Header */}
          <div className="p-4 border-b bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingCart className="w-5 h-5" />
                <h3 className="font-semibold">Keranjang</h3>
              </div>
              <span className="bg-white/20 px-2 py-1 rounded-full text-sm">
                {cart.length} item
              </span>
            </div>
          </div>

          {/* Cart Items */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 max-h-64 lg:max-h-none">
            {cart.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <ShoppingCart className="w-12 h-12 mx-auto mb-2" />
                <p>Keranjang kosong</p>
                <p className="text-sm">Scan barcode atau pilih produk</p>
              </div>
            ) : (
              cart.map(item => (
                <div key={item.product.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{item.product.name}</p>
                    <p className="text-blue-600 text-sm">{formatCurrency(item.product.price)}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => updateQuantity(item.product.id, -1)}
                      className="w-7 h-7 flex items-center justify-center bg-gray-200 rounded hover:bg-gray-300"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-8 text-center font-medium text-sm">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.product.id, 1)}
                      className="w-7 h-7 flex items-center justify-center bg-gray-200 rounded hover:bg-gray-300"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                  <div className="text-right min-w-[80px]">
                    <p className="font-semibold text-sm">{formatCurrency(item.product.price * item.quantity)}</p>
                  </div>
                  <button
                    onClick={() => removeFromCart(item.product.id)}
                    className="p-1 text-red-400 hover:text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Cart Summary */}
          <div className="p-4 border-t space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Subtotal</span>
              <span className="font-medium">{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Diskon</span>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  value={discount || ''}
                  onChange={(e) => setDiscount(Number(e.target.value))}
                  placeholder="0"
                  className="w-24 px-2 py-1 border rounded text-right text-sm"
                />
              </div>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">PPN (11%)</span>
              <span className="font-medium">{formatCurrency(tax)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold pt-2 border-t">
              <span>TOTAL</span>
              <span className="text-blue-600">{formatCurrency(total)}</span>
            </div>

            <button
              onClick={handleCheckout}
              disabled={cart.length === 0}
              className="w-full mt-3 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white font-semibold rounded-lg hover:from-green-600 hover:to-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
            >
              Bayar Sekarang
            </button>
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      {showPayment && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6">
            <h3 className="text-xl font-bold mb-4">Pembayaran</h3>
            
            {/* Payment Method */}
            <div className="mb-4">
              <label className="text-sm font-medium text-gray-600 mb-2 block">Metode Pembayaran</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'cash', label: 'Tunai', icon: Banknote },
                  { id: 'card', label: 'Kartu', icon: CreditCard },
                  { id: 'transfer', label: 'Transfer', icon: Smartphone },
                  { id: 'ewallet', label: 'E-Wallet', icon: Wallet },
                ].map(method => (
                  <button
                    key={method.id}
                    onClick={() => setPaymentMethod(method.id as any)}
                    className={`flex items-center gap-2 p-3 rounded-lg border-2 transition ${
                      paymentMethod === method.id
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <method.icon className="w-5 h-5" />
                    <span className="text-sm font-medium">{method.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Customer Name */}
            <div className="mb-4">
              <label className="text-sm font-medium text-gray-600 mb-2 block">Nama Pelanggan</label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Opsional"
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* Total */}
            <div className="bg-gray-50 rounded-lg p-4 mb-4">
              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span className="text-blue-600">{formatCurrency(total)}</span>
              </div>
            </div>

            {/* Payment Amount */}
            <div className="mb-4">
              <label className="text-sm font-medium text-gray-600 mb-2 block">Jumlah Bayar</label>
              <input
                type="number"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                placeholder="Masukkan jumlah"
                className="w-full px-3 py-3 border-2 rounded-lg text-lg font-semibold focus:outline-none focus:border-blue-500"
                autoFocus
              />
              {/* Quick amounts */}
              <div className="grid grid-cols-3 gap-2 mt-2">
                {[total, Math.ceil(total / 10000) * 10000, Math.ceil(total / 50000) * 50000].map((amount, i) => (
                  <button
                    key={i}
                    onClick={() => setPaymentAmount(amount.toString())}
                    className="px-2 py-1 text-xs bg-gray-100 rounded hover:bg-gray-200"
                  >
                    {formatCurrency(amount)}
                  </button>
                ))}
              </div>
            </div>

            {/* Change */}
            {parseFloat(paymentAmount || '0') >= total && (
              <div className="bg-green-50 rounded-lg p-3 mb-4">
                <div className="flex justify-between">
                  <span className="text-green-700 font-medium">Kembalian</span>
                  <span className="text-green-700 font-bold">{formatCurrency(change)}</span>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={() => setShowPayment(false)}
                className="flex-1 py-3 border-2 border-gray-200 rounded-lg font-semibold hover:bg-gray-50"
              >
                Batal
              </button>
              <button
                onClick={processPayment}
                disabled={parseFloat(paymentAmount || '0') < total}
                className="flex-1 py-3 bg-green-500 text-white rounded-lg font-semibold hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Proses
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Receipt Modal */}
      {showReceipt && lastTransaction && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6">
            <div className="text-center mb-4">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-2" />
              <h3 className="text-xl font-bold text-green-600">Transaksi Berhasil!</h3>
            </div>
            
            {/* Receipt */}
            <div id="receipt" className="border-2 border-dashed border-gray-300 rounded-lg p-4 mb-4 text-sm">
              <div className="text-center mb-3">
                <h4 className="font-bold text-lg">TOKO POS</h4>
                <p className="text-gray-500 text-xs">Jl. Contoh No. 123, Jakarta</p>
                <p className="text-gray-500 text-xs">Telp: 021-1234567</p>
              </div>
              <div className="border-t border-dashed pt-2 mb-2">
                <p className="text-xs">No: {lastTransaction.id.slice(0, 8).toUpperCase()}</p>
                <p className="text-xs">{new Date(lastTransaction.createdAt).toLocaleString('id-ID')}</p>
                <p className="text-xs">Kasir: {lastTransaction.cashierName}</p>
                <p className="text-xs">Pelanggan: {lastTransaction.customerName}</p>
              </div>
              <div className="border-t border-dashed pt-2 mb-2">
                {lastTransaction.items.map((item, i) => (
                  <div key={i} className="mb-1">
                    <p className="font-medium">{item.product.name}</p>
                    <div className="flex justify-between text-xs">
                      <span>{item.quantity} x {formatCurrency(item.product.price)}</span>
                      <span>{formatCurrency(item.product.price * item.quantity)}</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="border-t border-dashed pt-2">
                <div className="flex justify-between text-xs">
                  <span>Subtotal</span>
                  <span>{formatCurrency(lastTransaction.subtotal)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span>Diskon</span>
                  <span>-{formatCurrency(lastTransaction.discount)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span>PPN</span>
                  <span>{formatCurrency(lastTransaction.tax)}</span>
                </div>
                <div className="flex justify-between font-bold mt-1">
                  <span>TOTAL</span>
                  <span>{formatCurrency(lastTransaction.total)}</span>
                </div>
                <div className="flex justify-between text-xs mt-1">
                  <span>Bayar ({lastTransaction.paymentMethod})</span>
                  <span>{formatCurrency(lastTransaction.payment)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span>Kembali</span>
                  <span>{formatCurrency(lastTransaction.change)}</span>
                </div>
              </div>
              <div className="text-center mt-3 text-xs text-gray-500">
                <p>Terima kasih atas kunjungan Anda!</p>
                <p>Barang yang sudah dibeli tidak dapat ditukar</p>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowReceipt(false);
                  setLastTransaction(null);
                }}
                className="flex-1 py-3 border-2 border-gray-200 rounded-lg font-semibold hover:bg-gray-50"
              >
                Tutup
              </button>
              <button
                onClick={() => window.print()}
                className="flex-1 py-3 bg-blue-500 text-white rounded-lg font-semibold hover:bg-blue-600 flex items-center justify-center gap-2"
              >
                <Printer className="w-4 h-4" />
                Cetak
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
