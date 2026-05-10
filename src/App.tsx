import React, { useState, useEffect } from 'react';
import { 
  Plus, Home, Package, FileText, LogOut, CheckCircle, XCircle, Search, 
  Edit, Trash2, BookOpen, AlertCircle, Upload, Filter, DollarSign, 
  Users, Truck, User, Info, ChevronRight, Activity, TrendingUp, ShoppingCart
} from 'lucide-react';

const initialProducts = [
  { id: 1, sku: 'BRG-001', name: 'Semen Tiga Roda', category: 'Material', buyPrice: 50000, sellPrice: 65000, stock: 150, minStock: 20, unit: 'Zak', size: '50kg', rack: 'A1', desc: 'Semen kualitas premium' },
  { id: 2, sku: 'BRG-002', name: 'Cat Tembok Dulux', category: 'Finishing', buyPrice: 100000, sellPrice: 120000, stock: 12, minStock: 15, unit: 'Galon', size: '5 Ltr', rack: 'B2', desc: 'Warna putih tulang' },
  { id: 3, sku: 'BRG-003', name: 'Paku Beton 5cm', category: 'Material', buyPrice: 15000, sellPrice: 20000, stock: 500, minStock: 100, unit: 'Kotak', size: '1kg', rack: 'C1', desc: 'Paku baja kuat' },
];

const initialCustomers = [
  { id: 1, name: 'Toko Bangunan Abadi', type: 'VIP', limit: 10000000, address: 'Jl. Merdeka No. 10' },
  { id: 2, name: 'Toko Material Jaya', type: 'Reguler', limit: 5000000, address: 'Jl. Sudirman No. 5' },
];

const initialSuppliers = [
  { id: 1, name: 'PT Semen Indonesia', pic: 'Bpk. Andi', phone: '0811223344', terms: 'Net 30' },
  { id: 2, name: 'PT Jotun Paint', pic: 'Ibu Siska', phone: '0855667788', terms: 'Cash' },
];

const initialSalesmen = [
  { id: 1, name: 'Budi', area: 'Jakarta Selatan' },
  { id: 2, name: 'Siti', area: 'Jakarta Pusat' },
];

const initialUsers = [
  { id: 1, username: 'admin', password: '123', role: 'admin' },
  { id: 2, username: 'budi', password: '123', role: 'sales', refId: 1 },
  { id: 3, username: 'siti', password: '123', role: 'sales', refId: 2 },
  { id: 4, username: 'gudang1', password: '123', role: 'gudang' },
];

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [alert, setAlert] = useState(null);
  
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');

  const [products, setProducts] = useState(initialProducts);
  const [customers, setCustomers] = useState(initialCustomers);
  const [suppliers, setSuppliers] = useState(initialSuppliers);
  const [salesmen, setSalesmen] = useState(initialSalesmen);
  const [users, setUsers] = useState(initialUsers);
  const [orders, setOrders] = useState([]);
  const [payables, setPayables] = useState([]);
  const [receivables, setReceivables] = useState([]);
  const [stockMovements, setStockMovements] = useState([]);

  const [modalItem, setModalItem] = useState(null);
  const [modalType, setModalType] = useState(''); 
  const [formData, setFormData] = useState({});
  const [modalOrder, setModalOrder] = useState(false);
  const [formOrder, setFormOrder] = useState({ customerId: '', productId: '', qty: 1, discount: 0 });
  const [modalPay, setModalPay] = useState(null);
  const [payAmount, setPayAmount] = useState('');
  const [modalInvoice, setModalInvoice] = useState(null);
  const [modalFaktur, setModalFaktur] = useState(false);
  const [formFaktur, setFormFaktur] = useState({ supplierId: '', noFaktur: '', productId: '', qty: 0, price: 0 });

  const [editOrderItem, setEditOrderItem] = useState(null);
  const [deleteOrderItem, setDeleteOrderItem] = useState(null);

  const [filterSO, setFilterSO] = useState({ salesName: '', dateFrom: '', dateTo: '' });
  const [filterAR, setFilterAR] = useState({ customerId: '', dateFrom: '', dateTo: '' });
  const [searchProductSales, setSearchProductSales] = useState('');

  const showAlert = (msg, type = 'success') => {
    setAlert({ msg, type });
    setTimeout(() => setAlert(null), 4000);
  };

  const handleLogin = (e) => {
    e.preventDefault();
    const u = users.find(x => x.username === loginUser && x.password === loginPass);
    if (u) {
      setCurrentUser(u);
      setActiveMenu(u.role === 'sales' ? 'sales-home' : u.role === 'gudang' ? 'gudang-home' : 'dashboard');
    } else {
      showAlert('Username atau Password salah!', 'error');
    }
  };

  const recordStockMovement = (productId, type, qty, refDoc, desc) => {
    const p = products.find(x => x.id === productId);
    const newMovement = {
      id: Date.now(),
      date: new Date().toISOString().split('T')[0],
      productId,
      productName: p ? p.name : 'Unknown',
      type, 
      qty,
      refDoc,
      desc
    };
    setStockMovements(prev => [newMovement, ...prev]);
  };

  const openModal = (type, item = null) => {
    setModalType(type);
    setFormData(item || {});
    setModalItem(true);
  };

  const saveMasterData = () => {
    let list, setList;
    if (modalType === 'product') { list = products; setList = setProducts; }
    else if (modalType === 'customer') { list = customers; setList = setCustomers; }
    else if (modalType === 'supplier') { list = suppliers; setList = setSuppliers; }
    else if (modalType === 'salesman') { list = salesmen; setList = setSalesmen; }
    else if (modalType === 'user') { list = users; setList = setUsers; }

    if (formData.id) {
      setList(list.map(x => x.id === formData.id ? formData : x));
      showAlert('Data berhasil diperbarui!');
    } else {
      setList([...list, { ...formData, id: Date.now() }]);
      showAlert('Data baru berhasil ditambahkan!');
    }
    setModalItem(null);
  };

  const deleteMasterData = (type, id) => {
    if (type === 'product' && stockMovements.some(m => m.productId === id)) {
      return showAlert('Ditolak: Barang ini memiliki riwayat stok!', 'error');
    }
    if (type === 'customer' && orders.some(o => o.customerId === id)) {
      return showAlert('Ditolak: Pelanggan ini memiliki riwayat pesanan!', 'error');
    }
    if (type === 'supplier' && payables.some(p => p.supplierId === id)) {
      return showAlert('Ditolak: Supplier ini memiliki riwayat faktur!', 'error');
    }
    if (type === 'salesman' && users.some(u => u.refId === id)) {
      return showAlert('Ditolak: Sales ini terhubung ke akun user!', 'error');
    }

    if (type === 'product') setProducts(products.filter(x => x.id !== id));
    else if (type === 'customer') setCustomers(customers.filter(x => x.id !== id));
    else if (type === 'supplier') setSuppliers(suppliers.filter(x => x.id !== id));
    else if (type === 'salesman') setSalesmen(salesmen.filter(x => x.id !== id));
    else if (type === 'user') setUsers(users.filter(x => x.id !== id));
    showAlert('Data berhasil dihapus!');
  };

  const handleAddOrder = (e) => {
    e.preventDefault();
    const { customerId, productId, qty, discount } = formOrder;
    if (!customerId || !productId || qty <= 0) return showAlert('Lengkapi form pesanan!', 'error');

    const p = products.find(x => x.id === parseInt(productId));
    if (!p) return;

    if (p.stock < qty) return showAlert(`Stok Kurang! Sisa stok hanya ${p.stock} ${p.unit}`, 'error');

    const customerObj = customers.find(c => c.id === parseInt(customerId));
    const customerName = customerObj ? customerObj.name : 'Unknown';
    const finalDiscount = discount || 0;
    
    const newItem = {
      id: Date.now() + Math.random(),
      productId: p.id,
      productName: p.name,
      qty: parseInt(qty),
      price: p.sellPrice,
      discount: parseFloat(finalDiscount),
      subtotal: (p.sellPrice * parseInt(qty)) * (1 - (parseFloat(finalDiscount)/100))
    };

    const today = new Date().toISOString().split('T')[0];
    const salesName = salesmen.find(s => s.id === currentUser.refId)?.name || currentUser.username;

    let updatedOrders = [...orders];
    const existingIdx = updatedOrders.findIndex(o => 
      o.customerId === parseInt(customerId) && 
      o.date === today && 
      o.status === 'Menunggu Gudang' &&
      o.salesName === salesName
    );

    let docNo = '';

    if (existingIdx >= 0) {
      const order = updatedOrders[existingIdx];
      order.items.push(newItem);
      order.subtotal = order.items.reduce((sum, it) => sum + it.subtotal, 0);
      order.grandTotal = order.subtotal;
      docNo = order.noSo;
    } else {
      docNo = `SO-${Math.floor(Math.random() * 10000)}`;
      const newOrder = {
        id: Date.now(),
        noSo: docNo,
        customerId: parseInt(customerId),
        customerName: customerName,
        salesName: salesName,
        date: today,
        status: 'Menunggu Gudang',
        items: [newItem],
        subtotal: newItem.subtotal,
        grandTotal: newItem.subtotal
      };
      updatedOrders = [newOrder, ...orders];
    }

    setOrders(updatedOrders);
    setProducts(products.map(prod => prod.id === p.id ? {...prod, stock: prod.stock - parseInt(qty)} : prod));
    recordStockMovement(p.id, 'OUT', parseInt(qty), docNo, `Pesanan Toko ${customerName}`);
    
    setModalOrder(false);
    showAlert('Pesanan berhasil dikirim ke Gudang!');
  };

  const handleEditOrderItem = (orderId, itemId, newQty, newDiscount) => {
      const order = orders.find(o => o.id === orderId);
      if(!order || order.status !== 'Menunggu Gudang') return showAlert('Pesanan sudah diproses gudang!', 'error');
      
      const item = order.items.find(i => i.id === itemId);
      const prod = products.find(p => p.id === item.productId);
      
      const qtyDiff = parseInt(newQty) - item.qty;
      if (qtyDiff > 0 && prod.stock < qtyDiff) return showAlert(`Stok tidak cukup! Sisa: ${prod.stock}`, 'error');

      const updatedOrders = orders.map(o => {
          if(o.id === orderId) {
              const updatedItems = o.items.map(it => {
                  if(it.id === itemId) {
                      const finalQty = parseInt(newQty);
                      const finalDisc = parseFloat(newDiscount);
                      return {
                          ...it, 
                          qty: finalQty, 
                          discount: finalDisc,
                          subtotal: (it.price * finalQty) * (1 - (finalDisc/100))
                      }
                  }
                  return it;
              });
              const newSubtotal = updatedItems.reduce((sum, it) => sum + it.subtotal, 0);
              return { ...o, items: updatedItems, subtotal: newSubtotal, grandTotal: newSubtotal };
          }
          return o;
      });

      setOrders(updatedOrders);
      setProducts(products.map(p => p.id === item.productId ? {...p, stock: p.stock - qtyDiff} : p));
      
      if(qtyDiff !== 0) {
        setStockMovements(stockMovements.map(m => {
             if(m.refDoc === order.noSo && m.productId === item.productId && m.type === 'OUT') {
                 return {...m, qty: m.qty + qtyDiff};
             }
             return m;
        }));
      }
      showAlert('Pesanan berhasil diperbarui!');
  };

  const handleDeleteOrderItem = (orderId, itemId) => {
       const order = orders.find(o => o.id === orderId);
       if(!order || order.status !== 'Menunggu Gudang') return showAlert('Pesanan sudah diproses gudang!', 'error');
       
       const item = order.items.find(i => i.id === itemId);
       
       const updatedOrders = orders.map(o => {
           if(o.id === orderId) {
               const updatedItems = o.items.filter(it => it.id !== itemId);
               const newSubtotal = updatedItems.reduce((sum, it) => sum + it.subtotal, 0);
               return { ...o, items: updatedItems, subtotal: newSubtotal, grandTotal: newSubtotal };
           }
           return o;
       }).filter(o => o.items.length > 0); 

       setOrders(updatedOrders);
       setProducts(products.map(p => p.id === item.productId ? {...p, stock: p.stock + item.qty} : p));
       setStockMovements(stockMovements.filter(m => !(m.refDoc === order.noSo && m.productId === item.productId && m.type === 'OUT')));
       showAlert('Barang dihapus dari pesanan!');
  };

  const handleChangeOrderStatus = (orderId, newStatus) => {
    setOrders(orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
    showAlert(`Status diubah menjadi: ${newStatus}`);

    if (newStatus === 'Diterima') {
      const order = orders.find(o => o.id === orderId);
      if (order && !receivables.some(r => r.orderId === orderId)) {
        setReceivables([{
          id: Date.now(),
          orderId: order.id,
          noSo: order.noSo,
          customerId: order.customerId,
          customerName: order.customerName,
          date: new Date().toISOString().split('T')[0],
          total: order.grandTotal,
          paid: 0,
          status: 'Belum Lunas'
        }, ...receivables]);
      }
    }
  };

  const handleInputFaktur = (e) => {
    e.preventDefault();
    const { supplierId, noFaktur, productId, qty, price } = formFaktur;
    if (!supplierId || !noFaktur || !productId || qty <= 0) return showAlert('Lengkapi form!', 'error');

    const subtotal = parseInt(qty) * parseInt(price);
    
    setPayables([{
      id: Date.now(),
      supplierId: parseInt(supplierId),
      supplierName: suppliers.find(s => s.id === parseInt(supplierId))?.name,
      noFaktur,
      date: new Date().toISOString().split('T')[0],
      total: subtotal,
      paid: 0,
      status: 'Belum Lunas'
    }, ...payables]);

    setProducts(products.map(p => p.id === parseInt(productId) ? {...p, stock: p.stock + parseInt(qty)} : p));
    recordStockMovement(parseInt(productId), 'IN', parseInt(qty), noFaktur, `Faktur Pembelian`);
    
    setModalFaktur(false);
    showAlert('Faktur berhasil dicatat dan stok bertambah!');
  };

  const handlePayment = (e) => {
    e.preventDefault();
    const amount = parseInt(payAmount);
    if (!amount || amount <= 0) return showAlert('Masukkan nominal yang valid!', 'error');

    setReceivables(receivables.map(r => {
      if (r.id === modalPay.id) {
        const newPaid = r.paid + amount;
        return { ...r, paid: newPaid, status: newPaid >= r.total ? 'Lunas' : 'Belum Lunas' };
      }
      return r;
    }));
    setModalPay(null);
    showAlert('Pembayaran berhasil dicatat!');
  };

  const handleImportCSV = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const lines = evt.target.result.split('\n');
      const newProds = [];
      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(',');
        if (cols.length >= 7) {
          newProds.push({
            id: Date.now() + i,
            sku: cols[0].trim(),
            name: cols[1].trim(),
            category: cols[2].trim(),
            buyPrice: parseInt(cols[3]) || 0,
            sellPrice: parseInt(cols[4]) || 0,
            stock: parseInt(cols[5]) || 0,
            minStock: parseInt(cols[6]) || 0,
            unit: cols[7] ? cols[7].trim() : 'Pcs',
            size: cols[8] ? cols[8].trim() : '-',
            rack: cols[9] ? cols[9].trim() : '-'
          });
        }
      }
      if (newProds.length > 0) {
        setProducts([...products, ...newProds]);
        showAlert(`${newProds.length} barang berhasil diimpor!`);
      } else {
        showAlert('Format CSV tidak sesuai!', 'error');
      }
      setModalType('');
    };
    reader.readAsText(file);
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-950 flex items-center justify-center p-4 relative overflow-hidden">
        {/* Modern Animated Blobs for Premium Look */}
        <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-[128px] opacity-40 animate-pulse"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-indigo-500 rounded-full mix-blend-multiply filter blur-[128px] opacity-40 animate-pulse animation-delay-2000"></div>
        
        {alert && (
          <div className={`fixed top-4 left-1/2 -translate-x-1/2 max-w-sm w-[90%] p-4 rounded-2xl shadow-2xl flex items-center gap-3 z-[100] transform transition-all duration-300 ${alert.type === 'error' ? 'bg-red-500 text-white' : 'bg-emerald-500 text-white'}`}>
            {alert.type === 'error' ? <XCircle size={24} /> : <CheckCircle size={24} />}
            <span className="font-medium text-sm">{alert.msg}</span>
          </div>
        )}

        <div className="max-w-md w-full bg-white/10 backdrop-blur-md border border-white/20 rounded-[2rem] shadow-2xl overflow-hidden z-10">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-8 text-center text-white relative">
            <div className="absolute inset-0 bg-black/10"></div>
            <Package size={56} className="mx-auto mb-4 drop-shadow-lg relative z-10 text-blue-100"/>
            <h1 className="text-3xl font-black relative z-10 tracking-tight">WMS Pro ERP</h1>
            <p className="text-blue-200 mt-2 relative z-10 font-medium">Enterprise Warehouse & Sales</p>
          </div>
          <form onSubmit={handleLogin} className="p-8 space-y-6 bg-white">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2 uppercase tracking-wider">Username</label>
              <div className="relative group">
                <User className="absolute left-4 top-3.5 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20}/>
                <input type="text" value={loginUser} onChange={e => setLoginUser(e.target.value)} className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all shadow-sm" placeholder="Ketik username Anda" required />
              </div>
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2 uppercase tracking-wider">Password</label>
              <div className="relative group">
                <LogOut className="absolute left-4 top-3.5 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20}/>
                <input type="password" value={loginPass} onChange={e => setLoginPass(e.target.value)} className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all shadow-sm" placeholder="Ketik password rahasia" required />
              </div>
            </div>
            <button type="submit" className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-black py-4 rounded-xl shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 hover:-translate-y-0.5 transition-all duration-300 text-lg">
              MASUK SISTEM
            </button>
            <div className="text-xs text-center text-slate-500 mt-6 bg-slate-50 p-4 rounded-xl border border-slate-100">
              <span className="font-bold text-slate-700 block mb-2">Akses Demo Akun:</span>
              <div className="grid grid-cols-2 gap-2 text-left">
                <div>👑 Admin: <b className="text-blue-600">admin/123</b></div>
                <div>👷 Gudang: <b className="text-amber-600">gudang1/123</b></div>
                <div>💼 Sales 1: <b className="text-emerald-600">budi/123</b></div>
                <div>💼 Sales 2: <b className="text-emerald-600">siti/123</b></div>
              </div>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      
      {/* Global Notification Z-100 */}
      {alert && (
        <div className={`fixed top-4 left-1/2 -translate-x-1/2 max-w-sm w-[90%] p-4 rounded-2xl shadow-2xl flex items-center gap-3 z-[100] transform transition-all duration-300 animate-in slide-in-from-top-4 ${alert.type === 'error' ? 'bg-red-500 text-white' : 'bg-emerald-500 text-white'}`}>
          {alert.type === 'error' ? <AlertCircle size={24} /> : <CheckCircle size={24} />}
          <span className="font-medium text-sm">{alert.msg}</span>
        </div>
      )}

      {}
      {currentUser.role === 'sales' && (
        <div className="pb-24 max-w-md mx-auto min-h-screen bg-slate-50 shadow-2xl relative border-x border-slate-200">
          
          <div className="bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-600 text-white p-5 pt-8 flex justify-between items-center rounded-b-[2.5rem] shadow-lg shadow-blue-500/20 sticky top-0 z-40 border-b border-white/10">
            <div>
              <div className="text-blue-100 text-[10px] font-black uppercase tracking-widest opacity-80 mb-1">Aplikasi Sales Pro</div>
              <div className="text-xl font-black">Halo, {currentUser.username}!</div>
            </div>
            <button onClick={() => setCurrentUser(null)} className="p-2.5 bg-white/20 backdrop-blur-sm rounded-full hover:bg-white/30 transition-all"><LogOut size={20}/></button>
          </div>

          <button 
            onClick={() => {
              setFormOrder({ customerId: '', productId: '', qty: 1, discount: 0 });
              setModalOrder(true);
            }} 
            className="fixed bottom-24 right-6 bg-gradient-to-br from-blue-500 to-indigo-600 text-white w-16 h-16 rounded-full shadow-[0_10px_25px_-5px_rgba(59,130,246,0.5)] flex items-center justify-center hover:scale-105 active:scale-95 transition-all border-2 border-white z-[60]"
          >
            <Plus size={32}/>
          </button>

          {activeMenu === 'sales-home' && (
            <div className="p-5 pt-6 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              
              <div className="relative group">
                <Search className="absolute left-4 top-3.5 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20}/>
                <input 
                  type="text" 
                  placeholder="Cari nama barang atau SKU..." 
                  className="w-full pl-12 pr-4 py-3.5 border-none rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white shadow-sm text-slate-700 font-medium placeholder-slate-400"
                  value={searchProductSales}
                  onChange={(e) => setSearchProductSales(e.target.value)}
                />
              </div>

              <div>
                <h3 className="font-black text-lg text-slate-800 mb-4 px-1 flex items-center gap-2">
                  <Package className="text-blue-500"/> Katalog Produk
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  {products
                    .filter(p => p.name.toLowerCase().includes(searchProductSales.toLowerCase()) || p.sku.toLowerCase().includes(searchProductSales.toLowerCase()))
                    .map(p => (
                    <div key={p.id} className="bg-white border border-slate-100 p-4 rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col group cursor-pointer">
                      <div className="bg-gradient-to-br from-slate-50 to-slate-100 group-hover:from-blue-50 group-hover:to-indigo-50 w-full h-28 rounded-xl mb-4 flex items-center justify-center text-slate-300 group-hover:text-blue-400 transition-colors relative overflow-hidden">
                        <Package size={40} className="relative z-10"/>
                        <div className="absolute inset-0 bg-blue-500/5 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                      </div>
                      <div className="text-xs text-blue-600 font-black tracking-wider mb-1 uppercase">{p.sku}</div>
                      <div className="font-bold text-sm text-slate-800 line-clamp-2 leading-tight mb-3">{p.name}</div>
                      <div className="mt-auto">
                        <div className="text-base font-black text-slate-800 mb-3 bg-slate-50 p-2 rounded-lg text-center border border-slate-100">Rp {p.sellPrice.toLocaleString()}</div>
                        <div className="flex justify-between items-center border-t border-slate-100 pt-3">
                          <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Sisa Stok</div>
                          <div className={`font-black text-sm px-2 py-0.5 rounded-md ${p.stock > p.minStock ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                            {p.stock}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeMenu === 'sales-orders' && (
            <div className="p-4 pt-6 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <h2 className="font-black text-xl mb-4 px-2 text-slate-800 flex items-center gap-2"><ShoppingCart className="text-blue-500"/> Histori Pesanan</h2>
              
              {orders.filter(o => o.salesName === (salesmen.find(s=>s.id===currentUser.refId)?.name || currentUser.username)).length === 0 ? (
                <div className="text-center py-16 px-6 bg-white rounded-3xl border border-dashed border-slate-300">
                  <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FileText size={32} className="text-slate-300"/>
                  </div>
                  <div className="font-bold text-slate-600">Belum Ada Transaksi</div>
                  <div className="text-sm text-slate-400 mt-1">Klik tombol + untuk membuat pesanan baru.</div>
                </div>
              ) : (
                <div className="space-y-6">
                {Array.from(new Set(orders.filter(o => o.salesName === (salesmen.find(s=>s.id===currentUser.refId)?.name || currentUser.username)).map(o => o.customerName))).map(custName => {
                  const custOrders = orders.filter(o => o.salesName === (salesmen.find(s=>s.id===currentUser.refId)?.name || currentUser.username) && o.customerName === custName);
                  return (
                    <div key={custName} className="bg-white border border-slate-200 rounded-[2rem] overflow-hidden shadow-lg shadow-slate-200/50">
                      <div className="bg-gradient-to-r from-emerald-500 to-teal-500 px-5 py-4 flex justify-between items-center relative overflow-hidden">
                        <div className="absolute right-0 top-0 w-32 h-32 bg-white/10 rounded-full blur-2xl translate-x-1/2 -translate-y-1/2"></div>
                        <h3 className="font-black text-white text-lg relative z-10">{custName}</h3>
                      </div>
                      
                      <div className="divide-y divide-slate-100">
                        {custOrders.map(o => (
                          <div key={o.id} className="p-5 hover:bg-slate-50 transition-colors">
                            <div className="flex justify-between items-start mb-4">
                              <div>
                                <span className="inline-block bg-slate-100 text-slate-600 text-[10px] font-black px-2 py-1 rounded-md tracking-wider mb-1">{o.date}</span>
                                <div className="text-xs font-bold text-slate-400">{o.noSo}</div>
                              </div>
                              <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                                o.status === 'Menunggu Gudang' ? 'bg-amber-100 text-amber-700 border border-amber-200' : 
                                o.status === 'Diterima' ? 'bg-emerald-100 text-emerald-700 border border-emerald-200' : 
                                'bg-blue-100 text-blue-700 border border-blue-200'
                              }`}>
                                {o.status}
                              </div>
                            </div>
                            
                            <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
                              {o.items.map((item) => (
                                <div key={item.id} className="text-sm">
                                  <div className="flex justify-between items-start mb-1">
                                    <div className="font-bold text-slate-800 pr-4">{item.productName}</div>
                                    <div className="font-black text-slate-800 shrink-0">Rp {item.subtotal.toLocaleString()}</div>
                                  </div>
                                  <div className="flex justify-between items-center text-xs text-slate-500 font-medium">
                                    <div className="flex items-center gap-2">
                                      <span className="bg-white border border-slate-200 px-1.5 rounded">{item.qty}x</span>
                                      <span>@ Rp {item.price.toLocaleString()}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      {item.discount > 0 && <span className="text-red-500 font-bold bg-red-50 px-1.5 rounded">Disc {item.discount}%</span>}
                                      
                                      {o.status === 'Menunggu Gudang' && (
                                        <div className="flex gap-1 ml-2">
                                          <button onClick={() => {
                                              setEditOrderItem({ orderId: o.id, item: item, newQty: item.qty, newDiscount: item.discount });
                                          }} className="p-1.5 text-blue-600 bg-blue-100 hover:bg-blue-200 rounded-md transition-colors" title="Edit Qty & Diskon"><Edit size={14}/></button>

                                          <button onClick={() => {
                                              setDeleteOrderItem({ orderId: o.id, itemId: item.id, productName: item.productName });
                                          }} className="p-1.5 text-red-600 bg-red-100 hover:bg-red-200 rounded-md transition-colors" title="Hapus Barang"><Trash2 size={14}/></button>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                            
                            <div className="mt-4 flex justify-between items-center px-1">
                              <div className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Grand Total</div>
                              <div className="font-black text-emerald-600 text-xl">Rp {o.grandTotal.toLocaleString()}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
                </div>
              )}
            </div>
          )}

          <div className="fixed bottom-0 w-full max-w-md bg-white/90 backdrop-blur-md border-t border-slate-200 flex justify-around p-2 pb-safe z-50">
            <button onClick={() => setActiveMenu('sales-home')} className={`flex flex-col items-center p-3 w-1/2 rounded-2xl transition-all ${activeMenu === 'sales-home' ? 'text-blue-600 bg-blue-50' : 'text-slate-400 hover:bg-slate-50'}`}>
              <Home size={22} className={activeMenu === 'sales-home' ? 'mb-1 stroke-[2.5px]' : ''}/>
              <span className="text-[10px] font-bold mt-1">Katalog</span>
            </button>
            <button onClick={() => setActiveMenu('sales-orders')} className={`flex flex-col items-center p-3 w-1/2 rounded-2xl transition-all ${activeMenu === 'sales-orders' ? 'text-blue-600 bg-blue-50' : 'text-slate-400 hover:bg-slate-50'}`}>
              <FileText size={22} className={activeMenu === 'sales-orders' ? 'mb-1 stroke-[2.5px]' : ''}/>
              <span className="text-[10px] font-bold mt-1">Pesanan Saya</span>
            </button>
          </div>
        </div>
      )}

      {}
      {currentUser.role === 'gudang' && (
        <div className="pb-24 max-w-md mx-auto min-h-screen bg-slate-50 shadow-2xl relative border-x border-slate-200">
          <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-white p-5 pt-8 flex justify-between items-center rounded-b-[2.5rem] shadow-lg shadow-orange-500/20 sticky top-0 z-40 border-b border-white/10">
            <div>
              <div className="text-amber-100 text-[10px] font-black uppercase tracking-widest opacity-80 mb-1">Gudang & Logistik</div>
              <div className="text-xl font-black">Halo, {currentUser.username}!</div>
            </div>
            <button onClick={() => setCurrentUser(null)} className="p-2.5 bg-white/20 backdrop-blur-sm rounded-full hover:bg-white/30 transition-all"><LogOut size={20}/></button>
          </div>

          <div className="p-5 pt-6 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h2 className="font-black text-xl mb-4 px-2 text-slate-800 flex items-center gap-2"><Package className="text-amber-500"/> Tugas Hari Ini</h2>
            
            {orders.filter(o => o.status !== 'Diterima').length === 0 ? (
                <div className="text-center py-16 text-slate-400 font-medium">Hore! Semua pesanan sudah diselesaikan.</div>
            ) : orders.filter(o => o.status !== 'Diterima').map(o => (
              <div key={o.id} className="bg-white p-5 rounded-[2rem] shadow-sm hover:shadow-md transition-shadow border border-slate-100 flex flex-col gap-5 relative overflow-hidden">
                <div className={`absolute top-0 left-0 w-2 h-full ${o.status === 'Menunggu Gudang' ? 'bg-amber-400' : o.status === 'Sedang Dikemas' ? 'bg-blue-400' : 'bg-purple-400'}`}></div>
                <div className="flex justify-between items-start pl-2">
                  <div>
                    <div className="font-black text-lg text-slate-800 leading-tight mb-1">{o.customerName}</div>
                    <div className="text-xs font-bold text-slate-400 bg-slate-50 px-2 py-1 rounded inline-block">{o.noSo} • Sales: {o.salesName}</div>
                  </div>
                  <div className={`text-[10px] font-black px-2.5 py-1 rounded-md uppercase tracking-wider ${
                      o.status === 'Menunggu Gudang' ? 'bg-amber-100 text-amber-700' : 
                      o.status === 'Sedang Dikemas' ? 'bg-blue-100 text-blue-700' : 
                      'bg-purple-100 text-purple-700'
                  }`}>{o.status}</div>
                </div>
                
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 ml-2">
                  <div className="text-[10px] font-black text-slate-400 mb-3 uppercase tracking-widest">Daftar Ambil (Pick List):</div>
                  <div className="space-y-2">
                  {o.items.map((it, idx) => (
                    <div key={idx} className="flex justify-between text-sm py-1.5 font-bold text-slate-700 border-b border-slate-200/60 last:border-0 items-center">
                      <span className="flex items-center gap-2"><ChevronRight size={14} className="text-amber-500"/> {it.productName}</span>
                      <span className="bg-white border-2 border-slate-200 px-3 py-0.5 rounded-lg text-amber-600 shadow-sm">{it.qty}</span>
                    </div>
                  ))}
                  </div>
                </div>
                
                <div className="ml-2">
                {o.status === 'Menunggu Gudang' && (
                  <button onClick={() => handleChangeOrderStatus(o.id, 'Sedang Dikemas')} className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-black py-4 rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all text-sm tracking-wider">📦 AMBIL & KEMAS (KUNCI NOTA)</button>
                )}
                {o.status === 'Sedang Dikemas' && (
                  <button onClick={() => handleChangeOrderStatus(o.id, 'Dikirim')} className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white font-black py-4 rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all text-sm tracking-wider">🚚 SERAHKAN KE KURIR</button>
                )}
                {o.status === 'Dikirim' && (
                  <button onClick={() => handleChangeOrderStatus(o.id, 'Diterima')} className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-black py-4 rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all text-sm tracking-wider">✅ KONFIRMASI SAMPAI (SELESAI)</button>
                )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {}
      {currentUser.role === 'admin' && (
        <div className="flex h-screen overflow-hidden bg-slate-100">
          
          <div className="w-72 bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 text-slate-300 flex flex-col shrink-0 shadow-2xl z-20 print:hidden relative">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5 mix-blend-overlay"></div>
            <div className="p-6 bg-black/20 flex items-center gap-3 border-b border-white/5 relative z-10">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30">
                 <Package className="text-white" size={24}/>
              </div>
              <div>
                 <span className="font-black text-xl tracking-tight text-white block">WMS Pro</span>
                 <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">Enterprise Panel</span>
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto py-6 space-y-2 relative z-10 custom-scrollbar">
              <div className="px-8 py-2 text-[10px] font-black text-slate-500 uppercase tracking-widest mt-2">Main Menu</div>
              <button onClick={() => setActiveMenu('dashboard')} className={`w-full flex items-center gap-4 px-8 py-3.5 font-bold transition-all duration-300 ${activeMenu === 'dashboard' ? 'bg-blue-600/10 text-blue-400 border-r-4 border-blue-500 shadow-[inset_0px_0px_20px_0px_rgba(37,99,235,0.05)]' : 'hover:bg-white/5 hover:text-white'}`}><Activity size={20}/> Dashboard</button>
              
              <div className="px-8 py-2 text-[10px] font-black text-slate-500 uppercase tracking-widest mt-6">Data Master</div>
              <button onClick={() => setActiveMenu('m-product')} className={`w-full flex items-center gap-4 px-8 py-3.5 font-bold transition-all duration-300 ${activeMenu === 'm-product' ? 'bg-blue-600/10 text-blue-400 border-r-4 border-blue-500 shadow-[inset_0px_0px_20px_0px_rgba(37,99,235,0.05)]' : 'hover:bg-white/5 hover:text-white'}`}><Package size={20}/> Master Barang</button>
              <button onClick={() => setActiveMenu('m-customer')} className={`w-full flex items-center gap-4 px-8 py-3.5 font-bold transition-all duration-300 ${activeMenu === 'm-customer' ? 'bg-blue-600/10 text-blue-400 border-r-4 border-blue-500' : 'hover:bg-white/5 hover:text-white'}`}><Users size={20}/> Database Toko</button>
              <button onClick={() => setActiveMenu('m-supplier')} className={`w-full flex items-center gap-4 px-8 py-3.5 font-bold transition-all duration-300 ${activeMenu === 'm-supplier' ? 'bg-blue-600/10 text-blue-400 border-r-4 border-blue-500' : 'hover:bg-white/5 hover:text-white'}`}><Truck size={20}/> Data Supplier</button>
              <button onClick={() => setActiveMenu('m-salesman')} className={`w-full flex items-center gap-4 px-8 py-3.5 font-bold transition-all duration-300 ${activeMenu === 'm-salesman' ? 'bg-blue-600/10 text-blue-400 border-r-4 border-blue-500' : 'hover:bg-white/5 hover:text-white'}`}><User size={20}/> Tim Sales</button>
              <button onClick={() => setActiveMenu('m-user')} className={`w-full flex items-center gap-4 px-8 py-3.5 font-bold transition-all duration-300 ${activeMenu === 'm-user' ? 'bg-blue-600/10 text-blue-400 border-r-4 border-blue-500' : 'hover:bg-white/5 hover:text-white'}`}><LogOut size={20}/> Akses Pengguna</button>

              <div className="px-8 py-2 text-[10px] font-black text-slate-500 uppercase tracking-widest mt-6">Laporan Transaksi</div>
              <button onClick={() => setActiveMenu('t-so')} className={`w-full flex items-center gap-4 px-8 py-3.5 font-bold transition-all duration-300 ${activeMenu === 't-so' ? 'bg-blue-600/10 text-blue-400 border-r-4 border-blue-500' : 'hover:bg-white/5 hover:text-white'}`}><FileText size={20}/> Rekap Penjualan</button>
              <button onClick={() => setActiveMenu('t-finance')} className={`w-full flex items-center gap-4 px-8 py-3.5 font-bold transition-all duration-300 ${activeMenu === 't-finance' ? 'bg-emerald-500/10 text-emerald-400 border-r-4 border-emerald-500' : 'hover:bg-white/5 hover:text-white'}`}><DollarSign size={20}/> Buku Keuangan</button>
            </div>
            
            <div className="p-6 bg-black/30 border-t border-white/5 relative z-10">
              <button onClick={() => setCurrentUser(null)} className="w-full flex justify-center items-center gap-3 bg-white/5 text-slate-300 py-3 rounded-xl hover:bg-red-500 hover:text-white transition-all duration-300 font-bold shadow-sm"><LogOut size={18}/> Logout Sistem</button>
            </div>
          </div>

          <div className="flex-1 flex flex-col overflow-hidden bg-slate-50 relative">
            <header className="bg-white/80 backdrop-blur-md h-20 border-b border-slate-200 flex items-center justify-between px-10 shrink-0 z-10 print:hidden shadow-sm">
              <h1 className="text-2xl font-black text-slate-800 tracking-tight flex items-center gap-3">
                {activeMenu === 'dashboard' ? <><Activity className="text-blue-500"/> Dashboard Utama</> : 
                 activeMenu === 'm-product' ? <><Package className="text-indigo-500"/> Master Data Barang</> :
                 activeMenu === 'm-customer' ? <><Users className="text-blue-500"/> Database Pelanggan</> :
                 activeMenu === 'm-supplier' ? <><Truck className="text-orange-500"/> Master Supplier Pabrik</> :
                 activeMenu === 'm-salesman' ? <><User className="text-emerald-500"/> Manajemen Tim Sales</> :
                 activeMenu === 'm-user' ? <><LogOut className="text-slate-500"/> Pengaturan Akun User</> :
                 activeMenu === 't-so' ? <><FileText className="text-blue-500"/> Rekap Penjualan (SO)</> :
                 activeMenu === 't-finance' ? <><DollarSign className="text-emerald-500"/> Pusat Keuangan & Tagihan</> : 'Admin Panel'}
              </h1>
              <div className="flex items-center gap-4 bg-slate-100 py-2 px-4 rounded-full border border-slate-200 shadow-sm">
                 <div className="text-sm font-bold text-slate-600 text-right">
                    <div className="leading-none">{currentUser.username}</div>
                    <div className="text-[10px] text-blue-500 uppercase tracking-widest mt-1">Administrator</div>
                 </div>
                 <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-full flex items-center justify-center font-black shadow-md">{currentUser.username[0].toUpperCase()}</div>
              </div>
            </header>

            <main className="flex-1 overflow-y-auto p-10 print:p-0 print:overflow-visible">
              
              {}
              {activeMenu === 'dashboard' && (
                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-500">
                  <div className="grid grid-cols-4 gap-6">
                    <div className="bg-white p-6 rounded-[2rem] shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-100 relative overflow-hidden group">
                      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-400 to-emerald-500"></div>
                      <DollarSign className="absolute right-[-10%] bottom-[-10%] text-emerald-50 opacity-50 group-hover:scale-110 transition-transform duration-500" size={120} />
                      <div className="text-slate-500 font-bold text-sm mb-2 relative z-10 uppercase tracking-wider">Total Piutang Toko</div>
                      <div className="text-3xl font-black text-emerald-600 relative z-10">Rp {receivables.reduce((sum, r) => sum + (r.total - r.paid), 0).toLocaleString()}</div>
                    </div>
                    
                    <div className="bg-white p-6 rounded-[2rem] shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-100 relative overflow-hidden group">
                      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-400 to-red-500"></div>
                      <TrendingUp className="absolute right-[-10%] bottom-[-10%] text-red-50 opacity-50 group-hover:scale-110 transition-transform duration-500" size={120} />
                      <div className="text-slate-500 font-bold text-sm mb-2 relative z-10 uppercase tracking-wider">Hutang Pabrik</div>
                      <div className="text-3xl font-black text-red-600 relative z-10">Rp {payables.reduce((sum, p) => sum + (p.total - p.paid), 0).toLocaleString()}</div>
                    </div>

                    <div className="bg-white p-6 rounded-[2rem] shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-100 relative overflow-hidden group">
                      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-400 to-indigo-500"></div>
                      <ShoppingCart className="absolute right-[-10%] bottom-[-10%] text-blue-50 opacity-50 group-hover:scale-110 transition-transform duration-500" size={120} />
                      <div className="text-slate-500 font-bold text-sm mb-2 relative z-10 uppercase tracking-wider">Pesanan Pending</div>
                      <div className="text-3xl font-black text-blue-600 relative z-10">{orders.filter(o => o.status === 'Menunggu Gudang').length} Nota</div>
                    </div>

                    <div className="bg-white p-6 rounded-[2rem] shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-100 relative overflow-hidden group">
                      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-400 to-orange-500"></div>
                      <Package className="absolute right-[-10%] bottom-[-10%] text-amber-50 opacity-50 group-hover:scale-110 transition-transform duration-500" size={120} />
                      <div className="text-slate-500 font-bold text-sm mb-2 relative z-10 uppercase tracking-wider">Stok Menipis</div>
                      <div className="text-3xl font-black text-amber-500 relative z-10">{products.filter(p => p.stock <= p.minStock).length} Item</div>
                    </div>
                  </div>
                  
                  {/* Dashboard Info Box */}
                  <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-[2rem] p-8 text-white shadow-xl relative overflow-hidden">
                     <div className="absolute right-0 top-0 w-64 h-64 bg-blue-500 rounded-full mix-blend-screen filter blur-[80px] opacity-20"></div>
                     <h2 className="text-2xl font-black mb-2 relative z-10">Selamat Datang di WMS Pro</h2>
                     <p className="text-slate-300 relative z-10 max-w-2xl leading-relaxed">Sistem ERP ini didesain untuk mensinkronkan data dari Sales di lapangan, proses packing di Gudang, hingga pencatatan otomatis di buku Keuangan pusat.</p>
                  </div>
                </div>
              )}

              {}
              {activeMenu === 'm-product' && (
                <div className="bg-white rounded-[2rem] shadow-xl border border-slate-200 overflow-hidden animate-in fade-in slide-in-from-bottom-4">
                  <div className="p-6 border-b border-slate-200 flex justify-between items-center bg-slate-50/50 backdrop-blur-sm">
                    <div className="relative group">
                      <Search className="absolute left-4 top-3 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={18}/>
                      <input type="text" placeholder="Cari barang..." className="pl-12 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-72 shadow-sm transition-all"/>
                    </div>
                    <div className="flex gap-3">
                      <button onClick={() => openModal('import')} className="bg-white text-slate-700 border border-slate-200 px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-sm hover:bg-slate-50 hover:text-slate-900 transition-all"><Upload size={18}/> Import CSV</button>
                      <button onClick={() => openModal('product')} className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 hover:-translate-y-0.5 transition-all"><Plus size={18}/> Tambah Barang</button>
                    </div>
                  </div>
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-100/50 text-slate-500 text-xs uppercase tracking-widest border-b border-slate-200">
                        <th className="p-5 font-black">SKU & Barang</th>
                        <th className="p-5 font-black text-right">Harga Modal (Rahasia)</th>
                        <th className="p-5 font-black text-right">Harga Jual Ritel</th>
                        <th className="p-5 font-black text-center">Stok</th>
                        <th className="p-5 font-black text-center">Rak</th>
                        <th className="p-5 font-black text-center">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {products.map(p => (
                        <tr key={p.id} className="hover:bg-blue-50/50 transition-colors group">
                          <td className="p-5">
                            <div className="font-bold text-slate-800 flex items-center gap-3">
                              {p.name} 
                              <span className="bg-indigo-100 text-indigo-700 text-[10px] px-2 py-0.5 rounded-md uppercase font-black tracking-wider border border-indigo-200">{p.size}</span>
                            </div>
                            <div className="text-xs text-slate-500 mt-1.5 flex items-center gap-2">
                               <span className="font-medium text-slate-600">{p.sku}</span> • {p.category}
                            </div>
                          </td>
                          <td className="p-5 text-red-600 font-bold text-right bg-red-50/30 group-hover:bg-red-50/50 transition-colors">Rp {p.buyPrice.toLocaleString()}</td>
                          <td className="p-5 text-emerald-600 font-bold text-right">Rp {p.sellPrice.toLocaleString()}</td>
                          <td className="p-5 text-center">
                            <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border ${p.stock <= p.minStock ? 'bg-red-50 border-red-200 text-red-700' : 'bg-slate-50 border-slate-200 text-slate-700'}`}>
                               <span className="font-black text-lg">{p.stock}</span>
                               <span className="text-xs font-bold uppercase">{p.unit}</span>
                            </div>
                            {p.stock <= p.minStock && <div className="text-[10px] text-red-500 font-black uppercase tracking-widest mt-2 animate-pulse">Re-Order!</div>}
                          </td>
                          <td className="p-5 text-center"><span className="bg-slate-800 text-white text-xs font-bold px-3 py-1 rounded-md shadow-sm">{p.rack}</span></td>
                          <td className="p-5 text-center">
                            <div className="flex justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button onClick={() => { setFormData(p); setModalType('stock'); }} className="p-2 text-emerald-600 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors border border-emerald-200" title="Kartu Stok"><BookOpen size={16}/></button>
                              <button onClick={() => openModal('product', p)} className="p-2 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors border border-blue-200"><Edit size={16}/></button>
                              <button onClick={() => deleteMasterData('product', p.id)} className="p-2 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors border border-red-200"><Trash2 size={16}/></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {}
              {activeMenu === 'm-customer' && (
                <div className="bg-white rounded-[2rem] shadow-xl border border-slate-200 overflow-hidden animate-in fade-in slide-in-from-bottom-4">
                  <div className="p-6 border-b border-slate-200 flex justify-end bg-slate-50/50 backdrop-blur-sm">
                    <button onClick={() => openModal('customer')} className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 hover:-translate-y-0.5 transition-all"><Plus size={18}/> Tambah Toko</button>
                  </div>
                  <table className="w-full text-left">
                    <thead className="bg-slate-100/50 text-slate-500 text-xs uppercase tracking-widest border-b border-slate-200">
                      <tr><th className="p-5 font-black">Nama Toko</th><th className="p-5 font-black">Tipe Member</th><th className="p-5 font-black text-right">Limit Hutang</th><th className="p-5 font-black text-center">Aksi</th></tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {customers.map(c => (
                        <tr key={c.id} className="hover:bg-blue-50/50 transition-colors group">
                          <td className="p-5 font-bold text-slate-800">{c.name}<div className="text-xs font-normal text-slate-500 mt-1">{c.address}</div></td>
                          <td className="p-5"><span className={`px-3 py-1 rounded-md text-[10px] font-black uppercase tracking-wider border ${c.type === 'VIP' ? 'bg-amber-100 text-amber-700 border-amber-200' : 'bg-slate-100 text-slate-600 border-slate-200'}`}>{c.type}</span></td>
                          <td className="p-5 font-black text-right text-slate-700">Rp {c.limit.toLocaleString()}</td>
                          <td className="p-5 text-center">
                            <div className="flex justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button onClick={() => openModal('customer', c)} className="p-2 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors border border-blue-200"><Edit size={16}/></button>
                              <button onClick={() => deleteMasterData('customer', c.id)} className="p-2 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors border border-red-200"><Trash2 size={16}/></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {}
              {activeMenu === 'm-supplier' && (
                <div className="bg-white rounded-[2rem] shadow-xl border border-slate-200 overflow-hidden animate-in fade-in slide-in-from-bottom-4">
                  <div className="p-6 border-b border-slate-200 flex justify-end bg-slate-50/50 backdrop-blur-sm">
                    <button onClick={() => openModal('supplier')} className="bg-gradient-to-r from-orange-500 to-red-600 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-orange-500/30 hover:shadow-orange-500/50 hover:-translate-y-0.5 transition-all"><Plus size={18}/> Tambah Pabrik / Supplier</button>
                  </div>
                  <table className="w-full text-left">
                    <thead className="bg-slate-100/50 text-slate-500 text-xs uppercase tracking-widest border-b border-slate-200">
                      <tr><th className="p-5 font-black">Nama Pabrik/Supplier</th><th className="p-5 font-black">Kontak (PIC)</th><th className="p-5 font-black text-center">Termin Pembayaran</th><th className="p-5 font-black text-center">Aksi</th></tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {suppliers.map(s => (
                        <tr key={s.id} className="hover:bg-orange-50/50 transition-colors group">
                          <td className="p-5 font-bold text-slate-800 text-lg">{s.name}</td>
                          <td className="p-5"><div className="font-bold text-slate-700">{s.pic}</div><div className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">📞 {s.phone}</div></td>
                          <td className="p-5 text-center"><span className="bg-slate-100 border border-slate-200 px-3 py-1 rounded-md text-xs font-black text-slate-600 uppercase tracking-widest">{s.terms}</span></td>
                          <td className="p-5 text-center">
                            <div className="flex justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button onClick={() => openModal('supplier', s)} className="p-2 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors border border-blue-200"><Edit size={16}/></button>
                              <button onClick={() => deleteMasterData('supplier', s.id)} className="p-2 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors border border-red-200"><Trash2 size={16}/></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {}
              {activeMenu === 'm-salesman' && (
                <div className="bg-white rounded-[2rem] shadow-xl border border-slate-200 overflow-hidden animate-in fade-in slide-in-from-bottom-4">
                  <div className="p-6 border-b border-slate-200 flex justify-end bg-slate-50/50 backdrop-blur-sm">
                    <button onClick={() => openModal('salesman')} className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/50 hover:-translate-y-0.5 transition-all"><Plus size={18}/> Tambah Tim Sales</button>
                  </div>
                  <table className="w-full text-left">
                    <thead className="bg-slate-100/50 text-slate-500 text-xs uppercase tracking-widest border-b border-slate-200">
                      <tr><th className="p-5 font-black">Nama Sales</th><th className="p-5 font-black">Area Cakupan</th><th className="p-5 font-black text-center">Aksi</th></tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {salesmen.map(s => (
                        <tr key={s.id} className="hover:bg-emerald-50/50 transition-colors group">
                          <td className="p-5 font-bold text-slate-800 text-lg flex items-center gap-3"><div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center font-black text-sm">{s.name[0]}</div> {s.name}</td>
                          <td className="p-5 text-slate-600 font-medium">{s.area}</td>
                          <td className="p-5 text-center">
                            <div className="flex justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button onClick={() => openModal('salesman', s)} className="p-2 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors border border-blue-200"><Edit size={16}/></button>
                              <button onClick={() => deleteMasterData('salesman', s.id)} className="p-2 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors border border-red-200"><Trash2 size={16}/></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {}
              {activeMenu === 'm-user' && (
                <div className="bg-white rounded-[2rem] shadow-xl border border-slate-200 overflow-hidden animate-in fade-in slide-in-from-bottom-4">
                  <div className="p-6 border-b border-slate-200 flex justify-end bg-slate-50/50 backdrop-blur-sm">
                    <button onClick={() => openModal('user')} className="bg-gradient-to-r from-slate-700 to-slate-900 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all"><Plus size={18}/> Tambah Pengguna</button>
                  </div>
                  <table className="w-full text-left">
                    <thead className="bg-slate-100/50 text-slate-500 text-xs uppercase tracking-widest border-b border-slate-200">
                      <tr><th className="p-5 font-black">Username</th><th className="p-5 font-black">Hak Akses (Role)</th><th className="p-5 font-black">Terhubung Ke</th><th className="p-5 font-black text-center">Aksi</th></tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {users.map(u => (
                        <tr key={u.id} className="hover:bg-slate-50/80 transition-colors group">
                          <td className="p-5 font-bold text-slate-800 text-lg">@{u.username}</td>
                          <td className="p-5">
                            <span className={`px-3 py-1 rounded-md text-[10px] font-black uppercase tracking-wider border ${u.role === 'admin' ? 'bg-red-50 text-red-600 border-red-200' : u.role === 'sales' ? 'bg-blue-50 text-blue-600 border-blue-200' : 'bg-amber-50 text-amber-600 border-amber-200'}`}>{u.role}</span>
                          </td>
                          <td className="p-5 text-slate-500 font-medium text-sm">
                            {u.role === 'sales' && u.refId ? (
                                <span className="flex items-center gap-1.5"><User size={14}/> {salesmen.find(s => s.id === u.refId)?.name || 'Tidak diketahui'}</span>
                            ) : '-'}
                          </td>
                          <td className="p-5 text-center">
                            <div className="flex justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button onClick={() => openModal('user', u)} className="p-2 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors border border-blue-200"><Edit size={16}/></button>
                              <button onClick={() => deleteMasterData('user', u.id)} className="p-2 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors border border-red-200"><Trash2 size={16}/></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {}
              {activeMenu === 't-so' && (
                <div className="bg-white rounded-[2rem] shadow-xl border border-slate-200 overflow-hidden flex flex-col h-full animate-in fade-in slide-in-from-bottom-4">
                  <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white flex justify-between items-center shrink-0 border-b border-white/10 relative overflow-hidden">
                    <div className="absolute right-0 top-0 w-64 h-64 bg-white/10 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2"></div>
                    <h2 className="font-black text-xl flex items-center gap-3 relative z-10"><FileText size={24}/> Rekap Penjualan Global</h2>
                  </div>
                  
                  <div className="p-6 bg-slate-50 border-b border-slate-200 flex gap-6 items-end shrink-0">
                    <div className="flex-1 max-w-xs">
                      <label className="text-[10px] font-black text-slate-500 block mb-1.5 uppercase tracking-widest">Filter Sales</label>
                      <select value={filterSO.salesName} onChange={e=>setFilterSO({...filterSO, salesName:e.target.value})} className="w-full border border-slate-300 p-2.5 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-medium">
                        <option value="">Semua Sales</option>
                        {salesmen.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-slate-500 block mb-1.5 uppercase tracking-widest">Dari Tanggal</label>
                      <input type="date" value={filterSO.dateFrom} onChange={e=>setFilterSO({...filterSO, dateFrom:e.target.value})} className="border border-slate-300 p-2.5 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-medium"/>
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-slate-500 block mb-1.5 uppercase tracking-widest">Sampai Tanggal</label>
                      <input type="date" value={filterSO.dateTo} onChange={e=>setFilterSO({...filterSO, dateTo:e.target.value})} className="border border-slate-300 p-2.5 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-medium"/>
                    </div>
                    <button onClick={()=>setFilterSO({salesName:'', dateFrom:'', dateTo:''})} className="text-xs font-bold text-slate-500 hover:text-slate-800 bg-slate-200 px-4 py-2.5 rounded-xl transition-colors mb-0.5">Reset</button>
                  </div>

                  <div className="overflow-x-auto p-2">
                    <table className="w-full text-left text-sm">
                      <thead className="text-slate-500 text-xs uppercase tracking-widest border-b-2 border-slate-100">
                        <tr>
                          <th className="p-4 font-black whitespace-nowrap">Tanggal & Nota</th>
                          <th className="p-4 font-black">Toko Pelanggan</th>
                          <th className="p-4 font-black">Sales</th>
                          <th className="p-4 font-black">Rincian Belanja</th>
                          <th className="p-4 font-black text-right whitespace-nowrap">Grand Total</th>
                          <th className="p-4 font-black text-center">Status Gudang</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {orders
                          .filter(o => (!filterSO.salesName || o.salesName === filterSO.salesName) && (!filterSO.dateFrom || o.date >= filterSO.dateFrom) && (!filterSO.dateTo || o.date <= filterSO.dateTo))
                          .map(o => (
                          <tr key={o.id} className="hover:bg-slate-50/80 transition-colors">
                            <td className="p-4">
                               <div className="font-bold text-slate-800">{o.date}</div>
                               <div className="text-[10px] font-black text-slate-400 bg-slate-100 inline-block px-1.5 py-0.5 rounded mt-1">{o.noSo}</div>
                            </td>
                            <td className="p-4 font-bold text-slate-800 text-base">{o.customerName}</td>
                            <td className="p-4 font-medium text-slate-600 flex items-center gap-2 mt-1"><User size={14} className="text-blue-400"/> {o.salesName}</td>
                            <td className="p-4">
                              <div className="group relative cursor-pointer inline-flex items-center gap-1.5 text-blue-600 font-bold bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100 hover:bg-blue-600 hover:text-white transition-colors">
                                <Package size={16}/> {o.items.length} Item Barang
                                <div className="hidden group-hover:block absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-72 bg-slate-900 text-white text-xs p-4 rounded-xl shadow-2xl z-50">
                                  <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-slate-900 rotate-45"></div>
                                  <div className="font-black text-slate-300 mb-2 border-b border-slate-700 pb-2 uppercase tracking-widest text-[10px]">Rincian Nota {o.noSo}:</div>
                                  <ul className="space-y-2 relative z-10">
                                    {o.items.map((it, idx) => (
                                      <li key={idx} className="flex justify-between items-start gap-4">
                                        <span className="font-medium text-slate-200">{it.productName}</span>
                                        <span className="bg-slate-800 px-2 py-0.5 rounded text-blue-300 font-bold shrink-0">{it.qty}x</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              </div>
                            </td>
                            <td className="p-4 text-right font-black text-emerald-600 text-lg">Rp {o.grandTotal.toLocaleString()}</td>
                            <td className="p-4 text-center">
                              <span className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider border shadow-sm ${
                                o.status === 'Menunggu Gudang' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                                o.status === 'Sedang Dikemas' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                                o.status === 'Dikirim' ? 'bg-purple-50 text-purple-700 border-purple-200' :
                                'bg-emerald-50 text-emerald-700 border-emerald-200'
                              }`}>
                                {o.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {}
              {activeMenu === 't-finance' && (
                <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4">
                  {/* Piutang Pelanggan */}
                  <div className="bg-white rounded-[2rem] shadow-xl border border-slate-200 overflow-hidden relative">
                    <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-6 text-white flex justify-between items-center relative overflow-hidden">
                      <div className="absolute left-0 top-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay"></div>
                      <h2 className="font-black text-xl flex items-center gap-3 relative z-10"><DollarSign size={28} className="bg-white/20 p-1 rounded-lg"/> Buku Piutang Toko</h2>
                      <div className="bg-white/10 backdrop-blur-md border border-white/20 px-6 py-3 rounded-xl font-black text-2xl relative z-10 shadow-lg">Total: Rp {receivables.reduce((sum, r) => sum + (r.total - r.paid), 0).toLocaleString()}</div>
                    </div>
                    <div className="p-6 bg-slate-50 border-b border-slate-200 flex gap-6 items-end">
                      <div className="flex-1 max-w-xs"><label className="text-[10px] font-black text-slate-500 block mb-1.5 uppercase tracking-widest">Filter Toko</label><select value={filterAR.customerId} onChange={e=>setFilterAR({...filterAR, customerId:e.target.value})} className="w-full border border-slate-300 p-2.5 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 font-medium"><option value="">Semua Toko</option>{customers.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
                      <div><label className="text-[10px] font-black text-slate-500 block mb-1.5 uppercase tracking-widest">Dari</label><input type="date" value={filterAR.dateFrom} onChange={e=>setFilterAR({...filterAR, dateFrom:e.target.value})} className="border border-slate-300 p-2.5 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 font-medium"/></div>
                      <div><label className="text-[10px] font-black text-slate-500 block mb-1.5 uppercase tracking-widest">Sampai</label><input type="date" value={filterAR.dateTo} onChange={e=>setFilterAR({...filterAR, dateTo:e.target.value})} className="border border-slate-300 p-2.5 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 font-medium"/></div>
                      <button onClick={()=>setFilterAR({customerId:'', dateFrom:'', dateTo:''})} className="text-xs font-bold text-slate-500 hover:text-slate-800 bg-slate-200 px-4 py-2.5 rounded-xl transition-colors mb-0.5">Reset</button>
                    </div>
                    <div className="p-2 overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="text-slate-500 text-xs uppercase tracking-widest border-b-2 border-slate-100"><tr><th className="p-4 font-black">Tanggal & Ref</th><th className="p-4 font-black">Nama Toko</th><th className="p-4 font-black text-right">Total Tagihan</th><th className="p-4 font-black text-right">Telah Dibayar</th><th className="p-4 font-black text-right">Sisa Hutang</th><th className="p-4 font-black text-center">Status</th><th className="p-4 font-black text-center">Aksi</th></tr></thead>
                      <tbody className="divide-y divide-slate-100">
                        {receivables.filter(r => (!filterAR.customerId || r.customerId === parseInt(filterAR.customerId)) && (!filterAR.dateFrom || r.date >= filterAR.dateFrom) && (!filterAR.dateTo || r.date <= filterAR.dateTo)).map(r => (
                          <tr key={r.id} className="hover:bg-slate-50/80 transition-colors">
                            <td className="p-4">
                                <div className="font-bold text-slate-800">{r.date}</div>
                                <div className="text-[10px] font-black text-slate-400 bg-slate-100 inline-block px-1.5 py-0.5 rounded mt-1">REF: {r.noSo}</div>
                            </td>
                            <td className="p-4 font-bold text-slate-800 text-base">{r.customerName}</td>
                            <td className="p-4 text-right font-bold text-slate-600">Rp {r.total.toLocaleString()}</td>
                            <td className="p-4 text-right font-black text-emerald-500">Rp {r.paid.toLocaleString()}</td>
                            <td className="p-4 text-right font-black text-red-600 text-lg">Rp {(r.total - r.paid).toLocaleString()}</td>
                            <td className="p-4 text-center">{r.status === 'Lunas' ? <span className="bg-emerald-50 text-emerald-600 px-3 py-1.5 rounded-lg border border-emerald-200 font-black text-[10px] uppercase tracking-wider shadow-sm">LUNAS</span> : <span className="bg-amber-50 text-amber-600 px-3 py-1.5 rounded-lg border border-amber-200 font-black text-[10px] uppercase tracking-wider shadow-sm">BELUM</span>}</td>
                            <td className="p-4 text-center">
                              <div className="flex flex-col gap-2 items-center">
                                {r.status !== 'Lunas' && <button onClick={() => { setModalPay(r); setPayAmount(r.total - r.paid); }} className="bg-emerald-500 hover:bg-emerald-600 text-white text-xs px-4 py-2 rounded-xl font-bold w-full shadow-md shadow-emerald-500/20 hover:shadow-emerald-500/40 hover:-translate-y-0.5 transition-all">Input Bayar</button>}
                                <button onClick={() => { 
                                  const ord = orders.find(o => o.id === r.orderId); 
                                  setModalInvoice({ receivable: r, order: ord }); 
                                }} className="bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-200 text-xs px-4 py-2 rounded-xl font-bold w-full transition-colors">Cetak Invoice</button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    </div>
                  </div>

                  {/* Hutang Pabrik */}
                  <div className="bg-white rounded-[2rem] shadow-xl border border-slate-200 overflow-hidden relative">
                    <div className="bg-gradient-to-r from-red-500 to-rose-600 p-6 text-white flex justify-between items-center relative overflow-hidden">
                      <div className="absolute left-0 top-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay"></div>
                      <h2 className="font-black text-xl flex items-center gap-3 relative z-10"><Truck size={28} className="bg-white/20 p-1 rounded-lg"/> Buku Hutang Pabrik</h2>
                      <div className="flex items-center gap-4 relative z-10">
                        <button onClick={() => setModalFaktur(true)} className="bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/30 text-white px-5 py-3 rounded-xl font-bold text-sm shadow-lg hover:-translate-y-0.5 transition-all flex items-center gap-2"><Plus size={16}/> Input Faktur Pabrik</button>
                        <div className="bg-white text-red-600 px-6 py-3 rounded-xl font-black text-2xl shadow-xl">Total: Rp {payables.reduce((sum, p) => sum + (p.total - p.paid), 0).toLocaleString()}</div>
                      </div>
                    </div>
                    <div className="p-2 overflow-x-auto">
                    <table className="w-full text-left text-sm mt-2">
                      <thead className="text-slate-500 text-xs uppercase tracking-widest border-b-2 border-slate-100"><tr><th className="p-4 font-black">Tanggal & Faktur</th><th className="p-4 font-black">Supplier / Pabrik</th><th className="p-4 font-black text-right">Nilai Tagihan</th><th className="p-4 font-black text-center">Status</th></tr></thead>
                      <tbody className="divide-y divide-slate-100">
                        {payables.map(p => (
                          <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                             <td className="p-4">
                                <div className="font-bold text-slate-800">{p.date}</div>
                                <div className="text-[10px] font-black text-slate-400 bg-slate-100 inline-block px-1.5 py-0.5 rounded mt-1">{p.noFaktur}</div>
                            </td>
                            <td className="p-4 font-bold text-slate-800 text-base">{p.supplierName}</td>
                            <td className="p-4 text-right font-black text-red-600 text-lg">Rp {p.total.toLocaleString()}</td>
                            <td className="p-4 text-center"><span className="bg-amber-50 text-amber-600 px-3 py-1.5 rounded-lg border border-amber-200 font-black text-[10px] uppercase tracking-wider shadow-sm">{p.status}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    </div>
                  </div>
                </div>
              )}

            </main>
          </div>
        </div>
      )}

      {}
      
      {/* Modal Buat Pesanan (Sales) */}
      {modalOrder && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[70] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-md overflow-hidden shadow-2xl border border-white/20 animate-in zoom-in-95 duration-200">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-5 text-white font-black flex justify-between items-center text-lg">
              <span className="flex items-center gap-2"><ShoppingCart size={20}/> Buat Pesanan Baru</span>
              <button onClick={() => setModalOrder(false)} className="text-blue-200 hover:text-white bg-white/10 p-1.5 rounded-full transition-colors"><XCircle size={20}/></button>
            </div>
            <form onSubmit={handleAddOrder} className="p-6 space-y-5 bg-slate-50/50">
              <div>
                <label className="block text-[10px] font-black text-slate-500 mb-1.5 uppercase tracking-widest">Pilih Toko Pelanggan</label>
                <select className="w-full border-2 border-blue-200 rounded-xl p-3.5 bg-blue-50/50 text-blue-900 font-bold focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all shadow-sm" value={formOrder.customerId} onChange={e => setFormOrder({...formOrder, customerId: e.target.value})} required>
                  <option value="">-- Ketuk untuk memilih toko --</option>
                  {customers.map(c => <option key={c.id} value={c.id}>{c.name} ({c.type})</option>)}
                </select>
              </div>
              <div className="bg-slate-200 h-px w-full my-6 relative">
                 <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-slate-50 px-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Rincian Barang</div>
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-500 mb-1.5 uppercase tracking-widest">Pilih Barang</label>
                <select className="w-full border border-slate-300 rounded-xl p-3.5 bg-white font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all shadow-sm" value={formOrder.productId} onChange={e => setFormOrder({...formOrder, productId: e.target.value})} required>
                  <option value="">-- Cari barang --</option>
                  {products.map(p => <option key={p.id} value={p.id}>{p.name} - Rp {p.sellPrice.toLocaleString()} (Sisa: {p.stock})</option>)}
                </select>
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-[10px] font-black text-slate-500 mb-1.5 uppercase tracking-widest">Jumlah (Qty)</label>
                  <input type="number" min="1" className="w-full border border-slate-300 rounded-xl p-3.5 bg-white text-center font-black text-xl text-blue-600 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all shadow-sm" value={formOrder.qty} onChange={e => setFormOrder({...formOrder, qty: e.target.value})} required/>
                </div>
                <div className="flex-1">
                  <label className="block text-[10px] font-black text-slate-500 mb-1.5 uppercase tracking-widest">Diskon (%)</label>
                  <input type="number" min="0" max="100" step="0.1" className="w-full border border-slate-300 rounded-xl p-3.5 bg-white text-center font-black text-xl text-red-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all shadow-sm" value={formOrder.discount} onChange={e => setFormOrder({...formOrder, discount: e.target.value})}/>
                </div>
              </div>
              
              {formOrder.productId && formOrder.qty && products.find(p=>p.id===parseInt(formOrder.productId)) && (
                <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-xl mt-4 flex justify-between items-center">
                    <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Estimasi Subtotal:</span>
                    <span className="font-black text-emerald-700 text-lg">Rp {((products.find(p=>p.id===parseInt(formOrder.productId)).sellPrice * parseInt(formOrder.qty)) * (1 - (parseFloat(formOrder.discount||0)/100))).toLocaleString()}</span>
                </div>
              )}

              <button type="submit" className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-black py-4 rounded-xl mt-6 shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 hover:-translate-y-0.5 transition-all text-lg tracking-wider">KIRIM PESANAN</button>
            </form>
          </div>
        </div>
      )}

      {/* Modal Tambah/Edit Master Data */}
      {modalItem && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[70] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-2xl overflow-hidden shadow-2xl border border-white/20 animate-in zoom-in-95 duration-200">
            <div className="bg-gradient-to-r from-slate-800 to-slate-900 p-5 text-white font-black flex justify-between items-center text-lg border-b border-slate-700">
              <span className="flex items-center gap-2"><Edit size={20}/> {formData.id ? 'Edit Data Master' : 'Tambah Data Master Baru'}</span>
              <button onClick={() => setModalItem(false)} className="text-slate-400 hover:text-white bg-white/5 p-1.5 rounded-full transition-colors"><XCircle size={20}/></button>
            </div>
            <div className="p-8 bg-slate-50/50">
              
              {modalType === 'product' && (
                <div className="space-y-5">
                  <div className="flex gap-5">
                    <div className="flex-1"><label className="text-[10px] font-black text-slate-500 mb-1.5 uppercase tracking-widest block">Nama Barang</label><input type="text" className="w-full border border-slate-300 p-3 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white shadow-sm font-bold text-slate-800" value={formData.name || ''} onChange={e=>setFormData({...formData, name: e.target.value})}/></div>
                    <div className="w-1/3"><label className="text-[10px] font-black text-slate-500 mb-1.5 uppercase tracking-widest block">SKU / Kode</label><input type="text" className="w-full border border-slate-300 p-3 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white shadow-sm font-bold text-blue-600" value={formData.sku || ''} onChange={e=>setFormData({...formData, sku: e.target.value})}/></div>
                  </div>
                  <div className="flex gap-5">
                    <div className="flex-1"><label className="text-[10px] font-black text-slate-500 mb-1.5 uppercase tracking-widest block">Kategori</label><input type="text" className="w-full border border-slate-300 p-3 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white shadow-sm font-medium" value={formData.category || ''} onChange={e=>setFormData({...formData, category: e.target.value})}/></div>
                    <div className="flex-1"><label className="text-[10px] font-black text-slate-500 mb-1.5 uppercase tracking-widest block">Lokasi Rak</label><input type="text" className="w-full border border-slate-300 p-3 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white shadow-sm font-bold text-slate-700" placeholder="Misal: A1, B2" value={formData.rack || ''} onChange={e=>setFormData({...formData, rack: e.target.value})}/></div>
                  </div>
                  <div className="flex gap-5">
                    <div className="flex-1"><label className="text-[10px] font-black text-slate-500 mb-1.5 uppercase tracking-widest block">Harga Modal (Beli)</label><input type="number" className="w-full border border-slate-300 p-3 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white shadow-sm font-bold text-red-600" value={formData.buyPrice || ''} onChange={e=>setFormData({...formData, buyPrice: parseInt(e.target.value)})}/></div>
                    <div className="flex-1"><label className="text-[10px] font-black text-slate-500 mb-1.5 uppercase tracking-widest block">Harga Jual Ritel</label><input type="number" className="w-full border border-slate-300 p-3 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white shadow-sm font-bold text-emerald-600" value={formData.sellPrice || ''} onChange={e=>setFormData({...formData, sellPrice: parseInt(e.target.value)})}/></div>
                  </div>
                  <div className="flex gap-5">
                    <div className="w-1/4">
                      <label className="text-[10px] font-black text-slate-500 mb-1.5 uppercase tracking-widest block">Stok Fisik</label>
                      <input type="number" className={`w-full border border-slate-300 p-3 rounded-xl shadow-sm font-black text-lg ${formData.id ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-white text-slate-800 focus:ring-2 focus:ring-blue-500'}`} value={formData.stock || 0} onChange={e=>setFormData({...formData, stock: parseInt(e.target.value)})} disabled={!!formData.id} />
                      {formData.id && <p className="text-[9px] font-bold text-red-500 mt-1.5 leading-tight">Stok terkunci. Ubah via Faktur Pembelian/SO.</p>}
                    </div>
                    <div className="w-1/4"><label className="text-[10px] font-black text-slate-500 mb-1.5 uppercase tracking-widest block">Min Stok</label><input type="number" className="w-full border border-slate-300 p-3 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white shadow-sm font-bold text-amber-600" value={formData.minStock || 0} onChange={e=>setFormData({...formData, minStock: parseInt(e.target.value)})}/></div>
                    <div className="w-1/4"><label className="text-[10px] font-black text-slate-500 mb-1.5 uppercase tracking-widest block">Satuan</label><input type="text" placeholder="Misal: Pcs, Zak" className="w-full border border-slate-300 p-3 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white shadow-sm font-bold" value={formData.unit || ''} onChange={e=>setFormData({...formData, unit: e.target.value})}/></div>
                    <div className="w-1/4"><label className="text-[10px] font-black text-slate-500 mb-1.5 uppercase tracking-widest block">Size/Spesifikasi</label><input type="text" placeholder="Misal: 50kg, 1L" className="w-full border border-slate-300 p-3 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white shadow-sm font-bold text-indigo-600" value={formData.size || ''} onChange={e=>setFormData({...formData, size: e.target.value})}/></div>
                  </div>
                  <div>
                      <label className="text-[10px] font-black text-slate-500 mb-1.5 uppercase tracking-widest block">Deskripsi Barang (Opsional)</label>
                      <textarea className="w-full border border-slate-300 p-3 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white shadow-sm font-medium" rows="2" value={formData.desc || ''} onChange={e=>setFormData({...formData, desc: e.target.value})}></textarea>
                  </div>
                </div>
              )}

              {modalType === 'customer' && (
                <div className="space-y-5">
                  <div><label className="text-[10px] font-black text-slate-500 mb-1.5 uppercase tracking-widest block">Nama Toko</label><input type="text" className="w-full border border-slate-300 p-3 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white shadow-sm font-bold" value={formData.name || ''} onChange={e=>setFormData({...formData, name: e.target.value})}/></div>
                  <div><label className="text-[10px] font-black text-slate-500 mb-1.5 uppercase tracking-widest block">Alamat Pengiriman</label><textarea className="w-full border border-slate-300 p-3 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white shadow-sm font-medium" rows="2" value={formData.address || ''} onChange={e=>setFormData({...formData, address: e.target.value})}></textarea></div>
                  <div className="flex gap-5">
                    <div className="flex-1"><label className="text-[10px] font-black text-slate-500 mb-1.5 uppercase tracking-widest block">Tipe Member</label><select className="w-full border border-slate-300 p-3 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white shadow-sm font-bold" value={formData.type || 'Reguler'} onChange={e=>setFormData({...formData, type: e.target.value})}><option>Reguler</option><option>VIP</option></select></div>
                    <div className="flex-1"><label className="text-[10px] font-black text-slate-500 mb-1.5 uppercase tracking-widest block">Limit Kredit (Hutang)</label><input type="number" className="w-full border border-slate-300 p-3 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white shadow-sm font-black text-slate-700" value={formData.limit || ''} onChange={e=>setFormData({...formData, limit: parseInt(e.target.value)})}/></div>
                  </div>
                </div>
              )}

              {modalType === 'supplier' && (
                <div className="space-y-5">
                  <div><label className="text-[10px] font-black text-slate-500 mb-1.5 uppercase tracking-widest block">Nama Pabrik / Supplier</label><input type="text" className="w-full border border-slate-300 p-3 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white shadow-sm font-bold text-lg" value={formData.name || ''} onChange={e=>setFormData({...formData, name: e.target.value})}/></div>
                  <div className="flex gap-5">
                    <div className="flex-1"><label className="text-[10px] font-black text-slate-500 mb-1.5 uppercase tracking-widest block">Nama PIC (Kontak)</label><input type="text" className="w-full border border-slate-300 p-3 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white shadow-sm font-medium" value={formData.pic || ''} onChange={e=>setFormData({...formData, pic: e.target.value})}/></div>
                    <div className="flex-1"><label className="text-[10px] font-black text-slate-500 mb-1.5 uppercase tracking-widest block">No. Telepon / WA</label><input type="text" className="w-full border border-slate-300 p-3 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white shadow-sm font-bold text-blue-600" value={formData.phone || ''} onChange={e=>setFormData({...formData, phone: e.target.value})}/></div>
                  </div>
                  <div><label className="text-[10px] font-black text-slate-500 mb-1.5 uppercase tracking-widest block">Termin Pembayaran</label><input type="text" placeholder="Misal: Net 30, Cash, dll" className="w-full border border-slate-300 p-3 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white shadow-sm font-bold" value={formData.terms || ''} onChange={e=>setFormData({...formData, terms: e.target.value})}/></div>
                </div>
              )}

              {modalType === 'salesman' && (
                <div className="space-y-5">
                  <div><label className="text-[10px] font-black text-slate-500 mb-1.5 uppercase tracking-widest block">Nama Lengkap Sales</label><input type="text" className="w-full border border-slate-300 p-3 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white shadow-sm font-bold text-lg" value={formData.name || ''} onChange={e=>setFormData({...formData, name: e.target.value})}/></div>
                  <div><label className="text-[10px] font-black text-slate-500 mb-1.5 uppercase tracking-widest block">Area Cakupan / Wilayah</label><input type="text" className="w-full border border-slate-300 p-3 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white shadow-sm font-medium" value={formData.area || ''} onChange={e=>setFormData({...formData, area: e.target.value})}/></div>
                </div>
              )}

              {modalType === 'user' && (
                <div className="space-y-5">
                  <div><label className="text-[10px] font-black text-slate-500 mb-1.5 uppercase tracking-widest block">Username Login</label><input type="text" className="w-full border border-slate-300 p-3 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white shadow-sm font-bold text-lg text-slate-800" value={formData.username || ''} onChange={e=>setFormData({...formData, username: e.target.value})}/></div>
                  <div><label className="text-[10px] font-black text-slate-500 mb-1.5 uppercase tracking-widest block">Password</label><input type="text" className="w-full border border-slate-300 p-3 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white shadow-sm font-bold" value={formData.password || ''} onChange={e=>setFormData({...formData, password: e.target.value})}/></div>
                  <div>
                    <label className="text-[10px] font-black text-slate-500 mb-1.5 uppercase tracking-widest block">Hak Akses (Role)</label>
                    <select className="w-full border border-slate-300 p-3 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white shadow-sm font-bold uppercase tracking-wider text-sm" value={formData.role || 'gudang'} onChange={e=>setFormData({...formData, role: e.target.value, refId: ''})}>
                      <option value="admin">Admin Utama</option>
                      <option value="sales">Tim Sales</option>
                      <option value="gudang">Tim Gudang</option>
                    </select>
                  </div>
                  {formData.role === 'sales' && (
                    <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                      <label className="text-[10px] font-black text-blue-600 mb-1.5 uppercase tracking-widest block">Hubungkan ke Profil Sales</label>
                      <select className="w-full border-2 border-blue-200 p-3 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white shadow-sm font-bold text-blue-800" value={formData.refId || ''} onChange={e=>setFormData({...formData, refId: parseInt(e.target.value)})}>
                        <option value="">-- Pilih Nama Sales --</option>
                        {salesmen.map(s => <option key={s.id} value={s.id}>{s.name} - {s.area}</option>)}
                      </select>
                      <p className="text-[10px] font-bold text-blue-500/70 mt-2 leading-tight">*Wajib dipilih agar nota atas nama sales ini terhubung ke laporan.</p>
                    </div>
                  )}
                </div>
              )}

              <div className="mt-8 flex gap-4 pt-4 border-t border-slate-200">
                <button onClick={() => setModalItem(false)} className="flex-1 py-3.5 bg-white border border-slate-300 text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition-colors">Batal</button>
                <button onClick={saveMasterData} className="flex-1 py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-black rounded-xl hover:shadow-lg hover:shadow-blue-500/30 hover:-translate-y-0.5 transition-all">Simpan Data</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Kartu Stok */}
      {modalType === 'stock' && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[70] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-4xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh] border border-white/20 animate-in zoom-in-95 duration-200">
            <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-5 text-white font-black flex justify-between items-center shrink-0 border-b border-white/10">
              <span className="flex items-center gap-2 text-lg"><BookOpen size={20}/> Buku Kartu Stok: <span className="bg-white/20 px-3 py-1 rounded-lg ml-2">{formData.name}</span></span>
              <button onClick={() => setModalType('')} className="text-emerald-100 hover:text-white bg-white/10 p-1.5 rounded-full transition-colors"><XCircle size={20}/></button>
            </div>
            <div className="p-8 overflow-y-auto bg-slate-50/50">
              <div className="bg-white border border-slate-200 shadow-sm p-6 rounded-2xl mb-6 flex justify-between items-center">
                <div>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Saldo Akhir Saat Ini</span>
                    <span className="font-bold text-slate-700">{formData.sku} • {formData.category}</span>
                </div>
                <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-black text-slate-800">{formData.stock}</span>
                    <span className="text-sm font-bold text-slate-500 uppercase tracking-widest">{formData.unit}</span>
                </div>
              </div>
              <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-sm bg-white">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-100/80 border-b border-slate-200">
                  <tr><th className="p-4 font-black text-slate-600 uppercase tracking-widest text-[10px]">Tanggal</th><th className="p-4 font-black text-slate-600 uppercase tracking-widest text-[10px]">Keterangan / Dokumen</th><th className="p-4 text-emerald-600 text-center font-black uppercase tracking-widest text-[10px]">Masuk (IN)</th><th className="p-4 text-red-600 text-center font-black uppercase tracking-widest text-[10px]">Keluar (OUT)</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stockMovements.filter(m => m.productId === formData.id).length === 0 ? (
                    <tr><td colSpan="4" className="p-12 text-center text-slate-400 font-bold">Belum ada riwayat pergerakan stok untuk barang ini.</td></tr>
                  ) : (
                    stockMovements.filter(m => m.productId === formData.id).map(m => (
                      <tr key={m.id} className="hover:bg-slate-50 transition-colors">
                        <td className="p-4 font-bold text-slate-700">{m.date}</td>
                        <td className="p-4"><div className="font-bold text-slate-800">{m.desc}</div><div className="text-[10px] font-black text-slate-400 bg-slate-100 inline-block px-1.5 py-0.5 rounded mt-1">{m.refDoc}</div></td>
                        <td className="p-4 text-center font-black text-emerald-500 text-base">{m.type === 'IN' ? `+${m.qty}` : '-'}</td>
                        <td className="p-4 text-center font-black text-red-500 text-base">{m.type === 'OUT' ? `-${m.qty}` : '-'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Import CSV */}
      {modalType === 'import' && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[70] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-xl overflow-hidden shadow-2xl border border-white/20 animate-in zoom-in-95 duration-200">
            <div className="bg-gradient-to-r from-slate-800 to-slate-900 p-5 text-white font-black flex justify-between items-center border-b border-slate-700">
              <span className="flex items-center gap-2"><Upload size={20}/> Import Data Barang Masal (CSV)</span>
              <button onClick={() => setModalType('')} className="text-slate-400 hover:text-white bg-white/5 p-1.5 rounded-full transition-colors"><XCircle size={20}/></button>
            </div>
            <div className="p-8 space-y-6 bg-slate-50/50">
              <div className="bg-blue-50/50 border border-blue-100 text-blue-900 p-5 rounded-2xl flex gap-4">
                <Info size={28} className="shrink-0 text-blue-500 mt-1"/>
                <div>
                  <p className="font-black mb-2 text-sm uppercase tracking-widest text-blue-700">Panduan Format Kolom Excel:</p>
                  <ol className="list-decimal pl-4 space-y-1.5 text-xs font-medium">
                    <li>SKU/Kode</li><li>Nama Barang</li><li>Kategori</li><li>Harga Beli (Angka)</li><li>Harga Jual (Angka)</li><li>Stok Awal</li><li>Min Stok</li><li>Satuan</li><li>Size/Ukuran</li><li>Lokasi Rak</li>
                  </ol>
                  <p className="mt-3 text-[10px] font-bold text-blue-500/80 bg-blue-100/50 p-2 rounded-lg">*PENTING: Simpan file Microsoft Excel Anda sebagai format .CSV (Comma Delimited) sebelum di-upload ke sistem.</p>
                </div>
              </div>
              <div className="border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-2xl p-10 text-center bg-white transition-all group cursor-pointer relative overflow-hidden">
                <div className="absolute inset-0 bg-blue-50/0 group-hover:bg-blue-50/50 transition-colors"></div>
                <input type="file" accept=".csv" onChange={handleImportCSV} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" id="csvUpload"/>
                <label htmlFor="csvUpload" className="flex flex-col items-center relative z-0">
                  <div className="w-16 h-16 bg-slate-50 group-hover:bg-blue-100 rounded-full flex items-center justify-center mb-4 transition-colors">
                     <Upload size={32} className="text-slate-400 group-hover:text-blue-600 transition-colors"/>
                  </div>
                  <span className="font-black text-slate-700 text-lg group-hover:text-blue-700 transition-colors">Klik atau Tarik file CSV ke sini</span>
                  <span className="text-xs font-bold text-slate-400 mt-2">Maksimal 10MB</span>
                </label>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Input Faktur Pabrik */}
      {modalFaktur && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[70] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-md overflow-hidden shadow-2xl border border-white/20 animate-in zoom-in-95 duration-200">
            <div className="bg-gradient-to-r from-red-500 to-rose-600 p-5 text-white font-black flex justify-between items-center">
              <span className="flex items-center gap-2"><Truck size={20}/> Input Faktur Pabrik (IN)</span>
              <button onClick={() => setModalFaktur(false)} className="text-red-200 hover:text-white bg-white/10 p-1.5 rounded-full transition-colors"><XCircle size={20}/></button>
            </div>
            <form onSubmit={handleInputFaktur} className="p-6 space-y-5 bg-slate-50/50">
               <div>
                <label className="block text-[10px] font-black text-slate-500 mb-1.5 uppercase tracking-widest">Pilih Supplier Pabrik</label>
                <select className="w-full border border-slate-300 rounded-xl p-3.5 bg-white font-bold focus:ring-2 focus:ring-red-500 focus:border-red-500 shadow-sm transition-all" value={formFaktur.supplierId} onChange={e => setFormFaktur({...formFaktur, supplierId: e.target.value})} required>
                  <option value="">-- Pilih Pabrik --</option>
                  {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div><label className="block text-[10px] font-black text-slate-500 mb-1.5 uppercase tracking-widest">No Faktur Tagihan</label><input type="text" className="w-full border border-slate-300 rounded-xl p-3.5 bg-white font-bold text-slate-800 focus:ring-2 focus:ring-red-500 focus:border-red-500 shadow-sm transition-all" placeholder="Misal: INV-2023/XX" value={formFaktur.noFaktur} onChange={e=>setFormFaktur({...formFaktur, noFaktur: e.target.value})} required/></div>
              <div>
                <label className="block text-[10px] font-black text-slate-500 mb-1.5 uppercase tracking-widest">Pilih Barang Masuk</label>
                <select className="w-full border border-slate-300 rounded-xl p-3.5 bg-white font-bold focus:ring-2 focus:ring-red-500 focus:border-red-500 shadow-sm transition-all" value={formFaktur.productId} onChange={e => setFormFaktur({...formFaktur, productId: e.target.value})} required>
                  <option value="">-- Cari Barang --</option>
                  {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div className="flex gap-4">
                <div className="flex-1"><label className="block text-[10px] font-black text-slate-500 mb-1.5 uppercase tracking-widest">Jumlah Masuk (Qty)</label><input type="number" min="1" className="w-full border border-slate-300 rounded-xl p-3.5 text-center font-black text-xl bg-white text-emerald-600 focus:ring-2 focus:ring-red-500 focus:border-red-500 shadow-sm transition-all" value={formFaktur.qty} onChange={e=>setFormFaktur({...formFaktur, qty: e.target.value})} required/></div>
                <div className="flex-1"><label className="block text-[10px] font-black text-slate-500 mb-1.5 uppercase tracking-widest">Harga Beli Satuan (Rp)</label><input type="number" min="1" className="w-full border border-slate-300 rounded-xl p-3.5 text-center font-black text-xl bg-white text-red-600 focus:ring-2 focus:ring-red-500 focus:border-red-500 shadow-sm transition-all" value={formFaktur.price} onChange={e=>setFormFaktur({...formFaktur, price: e.target.value})} required/></div>
              </div>
              
               {formFaktur.qty > 0 && formFaktur.price > 0 && (
                <div className="bg-red-50 border border-red-100 p-4 rounded-xl mt-4 flex justify-between items-center">
                    <span className="text-[10px] font-black text-red-600 uppercase tracking-widest">Total Tagihan Pabrik:</span>
                    <span className="font-black text-red-700 text-lg">Rp {(parseInt(formFaktur.qty) * parseInt(formFaktur.price)).toLocaleString()}</span>
                </div>
              )}

              <button type="submit" className="w-full bg-gradient-to-r from-red-500 to-rose-600 text-white font-black py-4 rounded-xl mt-6 shadow-lg shadow-red-500/30 hover:shadow-red-500/50 hover:-translate-y-0.5 transition-all text-lg tracking-wider">SIMPAN & UPDATE STOK</button>
            </form>
          </div>
        </div>
      )}

      {/* Modal Input Bayar Piutang */}
      {modalPay && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[70] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-sm overflow-hidden shadow-2xl border border-white/20 animate-in zoom-in-95 duration-200">
            <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-5 text-white font-black flex justify-between items-center">
              <span className="flex items-center gap-2"><DollarSign size={20}/> Terima Pembayaran Toko</span>
              <button onClick={() => setModalPay(null)} className="text-emerald-100 hover:text-white bg-white/10 p-1.5 rounded-full transition-colors"><XCircle size={20}/></button>
            </div>
            <form onSubmit={handlePayment} className="p-8 bg-slate-50/50">
              <div className="text-center mb-6">
                 <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Nama Toko</div>
                 <div className="font-black text-slate-800 text-xl">{modalPay.customerName}</div>
                 <div className="bg-red-50 text-red-600 font-black text-sm px-4 py-2 rounded-xl mt-3 inline-block border border-red-100 shadow-sm">Sisa Hutang: Rp {(modalPay.total - modalPay.paid).toLocaleString()}</div>
              </div>
              <label className="block text-[10px] font-black text-slate-500 mb-2 uppercase tracking-widest text-center">Jumlah Uang Diterima (Rp)</label>
              <input type="number" min="1" max={modalPay.total - modalPay.paid} className="w-full border-2 border-emerald-300 rounded-2xl p-4 text-center font-black text-3xl text-emerald-600 mb-6 focus:ring-4 focus:ring-emerald-500/20 focus:border-emerald-500 focus:outline-none transition-all shadow-inner bg-white" value={payAmount} onChange={e => setPayAmount(e.target.value)} required />
              <button type="submit" className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-black py-4 rounded-xl shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/50 hover:-translate-y-0.5 transition-all text-lg tracking-wider">SIMPAN PEMBAYARAN</button>
            </form>
          </div>
        </div>
      )}

      {/* Modal Cetak Invoice (Tagihan) */}
      {modalInvoice && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-[90] flex justify-center p-4 overflow-y-auto print:bg-white print:p-0">
          <div className="bg-white rounded-[2rem] w-full max-w-4xl h-max min-h-min overflow-hidden shadow-2xl my-auto print:shadow-none print:my-0 print:rounded-none animate-in zoom-in-95 duration-300 border border-slate-200 print:border-none">
            
            <div className="bg-slate-900 p-5 text-white flex justify-between items-center print:hidden sticky top-0 z-50">
              <span className="font-black flex items-center gap-2 tracking-wider text-sm"><FileText size={18} className="text-blue-400"/> PREVIEW INVOICE DIGITAL</span>
              <div className="flex gap-3">
                <button onClick={() => window.print()} className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-2 rounded-xl font-black text-sm shadow-lg hover:shadow-blue-500/50 hover:-translate-y-0.5 transition-all flex items-center gap-2"><FileText size={16}/> Cetak / PDF</button>
                <button onClick={() => setModalInvoice(null)} className="text-slate-400 hover:text-white bg-white/10 p-2 rounded-xl transition-colors"><XCircle size={18}/></button>
              </div>
            </div>
            
            <div className="p-16 print:p-8 text-slate-800 bg-white">
              <div className="flex justify-between items-start border-b-4 border-slate-900 pb-8 mb-8">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center">
                      <Package size={36} className="text-white"/>
                  </div>
                  <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tighter">WMS PRO ERP</h1>
                    <p className="text-sm font-bold text-slate-500 mt-1 tracking-widest uppercase">Pusat Distribusi Logistik</p>
                  </div>
                </div>
                <div className="text-right">
                  <h2 className="text-5xl font-black text-slate-200 uppercase tracking-tighter mb-2">INVOICE</h2>
                  <div className="text-sm font-black text-slate-600 bg-slate-100 inline-block px-3 py-1 rounded-lg">REF: {modalInvoice.receivable.noSo}</div>
                  <div className="text-sm font-bold text-slate-500 mt-2">Tanggal: {modalInvoice.receivable.date}</div>
                </div>
              </div>
              
              <div className="flex justify-between mb-10 bg-slate-50 p-6 rounded-2xl border border-slate-100">
                <div>
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Ditagihkan Kepada:</div>
                  <div className="text-2xl font-black text-blue-700">{modalInvoice.receivable.customerName}</div>
                  <div className="text-sm font-medium text-slate-600 max-w-xs mt-2 leading-relaxed">
                    {customers.find(c => c.id === modalInvoice.receivable.customerId)?.address || 'Alamat tidak tersedia'}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Status Pembayaran:</div>
                  <div className={`text-2xl font-black uppercase tracking-widest ${modalInvoice.receivable.status === 'Lunas' ? 'text-emerald-500' : 'text-red-500'}`}>
                    {modalInvoice.receivable.status}
                  </div>
                </div>
              </div>
              
              <table className="w-full text-left mb-10 border-collapse">
                <thead>
                  <tr className="bg-slate-900 text-white text-[10px] uppercase tracking-widest">
                    <th className="p-4 font-black rounded-tl-xl">Deskripsi Barang</th>
                    <th className="p-4 font-black text-center">Qty</th>
                    <th className="p-4 font-black text-right">Harga Satuan</th>
                    <th className="p-4 font-black text-right">Diskon</th>
                    <th className="p-4 font-black text-right rounded-tr-xl">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 border-b-2 border-slate-200">
                  {modalInvoice.order ? modalInvoice.order.items.map((it, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 transition-colors">
                      <td className="p-4 font-bold text-slate-800 text-base">{it.productName}</td>
                      <td className="p-4 text-center font-black bg-slate-50">{it.qty}</td>
                      <td className="p-4 text-right font-medium text-slate-600">Rp {it.price.toLocaleString()}</td>
                      <td className="p-4 text-right text-red-500 font-bold">{it.discount > 0 ? `${it.discount}%` : '-'}</td>
                      <td className="p-4 text-right font-black text-slate-800 text-lg">Rp {it.subtotal.toLocaleString()}</td>
                    </tr>
                  )) : (
                    <tr><td colSpan="5" className="p-8 text-center text-slate-400 font-medium italic">Rincian barang tidak ditemukan.</td></tr>
                  )}
                </tbody>
              </table>
              
              <div className="flex justify-end mb-16">
                <div className="w-80 space-y-4 bg-slate-50 p-6 rounded-2xl border border-slate-100">
                  <div className="flex justify-between text-sm font-bold text-slate-500">
                    <span className="uppercase tracking-widest text-[10px]">Total Keseluruhan</span>
                    <span className="text-slate-800">Rp {modalInvoice.receivable.total.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-emerald-600">
                    <span className="uppercase tracking-widest text-[10px]">Telah Dibayar</span>
                    <span>Rp {modalInvoice.receivable.paid.toLocaleString()}</span>
                  </div>
                  <div className="h-px w-full bg-slate-300 my-2"></div>
                  <div className="flex justify-between items-center text-xl font-black text-red-600">
                    <span className="uppercase tracking-widest text-xs">SISA TAGIHAN</span>
                    <span className="text-2xl">Rp {(modalInvoice.receivable.total - modalInvoice.receivable.paid).toLocaleString()}</span>
                  </div>
                </div>
              </div>
              
              <div className="flex justify-between text-center pt-8 mt-16 px-12">
                <div>
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-24">Penerima / Pelanggan</div>
                  <div className="font-bold text-slate-800 border-b-2 border-slate-800 w-56 mx-auto pb-1"></div>
                  <div className="text-xs font-bold text-slate-500 mt-2">{modalInvoice.receivable.customerName}</div>
                </div>
                <div>
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-24">Hormat Kami, Finance</div>
                  <div className="font-black text-slate-800 border-b-2 border-slate-800 w-56 mx-auto pb-1 text-lg">WMS Pro Admin</div>
                </div>
              </div>
              
              <div className="mt-16 text-center text-xs font-bold text-blue-600 print:hidden bg-blue-50 p-4 rounded-xl border border-blue-100 flex items-center justify-center gap-3">
                <Info size={20}/> Trik Presentasi: Klik "Cetak / PDF" lalu ubah tujuan printer ke "Save as PDF" untuk memamerkan dokumen rapi ini ke klien.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Edit Pesanan Sales */}
      {editOrderItem && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[90] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-sm overflow-hidden shadow-2xl border border-white/20 animate-in zoom-in-95 duration-200">
            <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-5 text-white font-black flex justify-between items-center">
              <span className="flex items-center gap-2"><Edit size={20}/> Koreksi Pesanan</span>
              <button onClick={() => setEditOrderItem(null)} className="text-blue-100 hover:text-white bg-white/10 p-1.5 rounded-full transition-colors"><XCircle size={20}/></button>
            </div>
            <div className="p-6 bg-slate-50/50 space-y-4">
              <div className="font-bold text-slate-800 text-center mb-2">{editOrderItem.item.productName}</div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-[10px] font-black text-slate-500 mb-1.5 uppercase tracking-widest">Ubah Qty</label>
                  <input type="number" min="1" className="w-full border border-slate-300 rounded-xl p-3 text-center font-black text-lg text-blue-600 focus:ring-2 focus:ring-blue-500" value={editOrderItem.newQty} onChange={e => setEditOrderItem({...editOrderItem, newQty: e.target.value})} />
                </div>
                <div className="flex-1">
                  <label className="block text-[10px] font-black text-slate-500 mb-1.5 uppercase tracking-widest">Ubah Diskon (%)</label>
                  <input type="number" min="0" max="100" className="w-full border border-slate-300 rounded-xl p-3 text-center font-black text-lg text-red-500 focus:ring-2 focus:ring-blue-500" value={editOrderItem.newDiscount} onChange={e => setEditOrderItem({...editOrderItem, newDiscount: e.target.value})} />
                </div>
              </div>
              <button onClick={() => {
                if (editOrderItem.newQty && parseInt(editOrderItem.newQty) > 0) {
                    handleEditOrderItem(editOrderItem.orderId, editOrderItem.item.id, parseInt(editOrderItem.newQty), parseFloat(editOrderItem.newDiscount || 0));
                    setEditOrderItem(null);
                }
              }} className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-black py-3.5 rounded-xl mt-2 shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 hover:-translate-y-0.5 transition-all">SIMPAN KOREKSI</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Hapus Pesanan */}
      {deleteOrderItem && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[90] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-xs overflow-hidden shadow-2xl border border-white/20 animate-in zoom-in-95 duration-200">
            <div className="p-6 text-center">
              <div className="w-16 h-16 bg-red-100 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 size={32}/>
              </div>
              <h3 className="font-black text-lg text-slate-800 mb-2">Hapus Barang?</h3>
              <p className="text-sm text-slate-500 mb-6 font-medium">Yakin ingin menghapus <b>{deleteOrderItem.productName}</b> dari pesanan ini?</p>
              <div className="flex gap-3">
                <button onClick={() => setDeleteOrderItem(null)} className="flex-1 bg-slate-100 text-slate-600 font-bold py-3 rounded-xl hover:bg-slate-200 transition-colors">Batal</button>
                <button onClick={() => {
                   handleDeleteOrderItem(deleteOrderItem.orderId, deleteOrderItem.itemId);
                   setDeleteOrderItem(null);
                }} className="flex-1 bg-red-500 text-white font-bold py-3 rounded-xl shadow-lg shadow-red-500/30 hover:shadow-red-500/50 transition-all">Ya, Hapus</button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}