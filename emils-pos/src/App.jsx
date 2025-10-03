import React, { useState, useEffect } from 'react';

export default function App() {
  const initialProducts = [
    { id: 1, name: 'Draft Pint', category: 'beer', price: 5.0, qty: 120, par: 40 },
    { id: 2, name: 'Bottle Wine', category: 'wine', price: 8.0, qty: 30, par: 10 },
    { id: 3, name: 'Burger', category: 'food', price: 10.0, qty: 50, par: 20 },
    { id: 4, name: 'Toilet Paper (case)', category: 'paper', price: 15.0, qty: 10, par: 5 },
    { id: 5, name: 'Vodka Shot', category: 'liquor', price: 6.0, qty: 80, par: 30 },
  ];

  const [products, setProducts] = useState(() => {
    const saved = localStorage.getItem('emils_products');
    return saved ? JSON.parse(saved) : initialProducts;
  });
  const [cart, setCart] = useState([]);
  const [salesLog, setSalesLog] = useState(() => {
    const saved = localStorage.getItem('emils_sales');
    return saved ? JSON.parse(saved) : [];
  });
  const [newProduct, setNewProduct] = useState({ name: '', category: 'food', price: '', qty: '', par: '' });
  const [activeCategory, setActiveCategory] = useState('all');

  useEffect(() => {
    localStorage.setItem('emils_products', JSON.stringify(products));
  }, [products]);
  useEffect(() => {
    localStorage.setItem('emils_sales', JSON.stringify(salesLog));
  }, [salesLog]);

  function addToCart(product) {
    setCart(prev => [...prev, { ...product, timestamp: Date.now() }]);
  }

  function checkout() {
    if (cart.length === 0) return;
    const counts = cart.reduce((acc, item) => {
      acc[item.id] = (acc[item.id] || 0) + 1;
      return acc;
    }, {});
    setProducts(prev => prev.map(p => ({ ...p, qty: p.qty - (counts[p.id] || 0) })));
    const sale = { id: Date.now(), items: cart.map(c => ({ id: c.id, name: c.name, price: c.price })), total: cart.reduce((s, i) => s + i.price, 0), date: new Date().toISOString() };
    setSalesLog(prev => [sale, ...prev].slice(0, 200));
    setCart([]);
  }

  function addProduct() {
    if (!newProduct.name || !newProduct.price || !newProduct.qty) return;
    const id = Date.now();
    setProducts(prev => [...prev, { id, name: newProduct.name, category: newProduct.category, price: parseFloat(newProduct.price), qty: parseInt(newProduct.qty), par: parseInt(newProduct.par) || 0 }]);
    setNewProduct({ name: '', category: 'food', price: '', qty: '', par: '' });
  }

  function manualCount(id, qty) {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, qty: parseInt(qty) } : p));
  }

  function lowStockProducts() {
    return products.filter(p => p.par && p.qty <= p.par);
  }

  return (
    <div className="p-6 font-sans max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Emil's POS Prototype</h1>
      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-2 bg-white rounded shadow p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold">Products</h2>
            <select value={activeCategory} onChange={e => setActiveCategory(e.target.value)} className="border rounded px-2 py-1">
              <option value="all">All</option>
              <option value="food">Food</option>
              <option value="beer">Beer</option>
              <option value="wine">Wine</option>
              <option value="liquor">Liquor</option>
              <option value="paper">Paper</option>
            </select>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {products.filter(p => activeCategory === 'all' ? true : p.category === activeCategory).map(p => (
              <div key={p.id} className="border rounded p-2 flex flex-col justify-between">
                <div>
                  <div className="font-medium">{p.name}</div>
                  <div className="text-xs text-gray-500">{p.category} • ${p.price.toFixed(2)}</div>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <div className="text-sm">Qty: <span className={p.qty <= (p.par||0) ? 'text-red-600 font-bold' : 'font-semibold'}>{p.qty}</span></div>
                  <div className="flex">
                    <button onClick={() => addToCart(p)} className="bg-green-500 text-white px-2 py-1 rounded mr-1">+Sale</button>
                    <button onClick={() => manualCount(p.id, Math.max(0, p.qty-1))} className="bg-gray-200 px-2 py-1 rounded">-1</button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 bg-gray-50 p-3 rounded">
            <div className="flex items-center justify-between">
              <div className="font-semibold">Current Cart ({cart.length})</div>
              <div>
                <button onClick={() => setCart([])} className="mr-2 text-sm text-red-500">Clear</button>
                <button onClick={checkout} className="bg-blue-600 text-white px-3 py-1 rounded">Checkout ${cart.reduce((s,i)=>s+i.price,0).toFixed(2)}</button>
              </div>
            </div>
            <div className="mt-2">
              {cart.map((c, idx) => (
                <div key={idx} className="text-sm">{c.name} — ${c.price.toFixed(2)}</div>
              ))}
            </div>
          </div>
        </div>

        <div className="col-span-1 bg-white rounded shadow p-4">
          <h2 className="text-lg font-semibold">Inventory Admin</h2>
          <div className="mt-3">
            <div className="text-sm font-medium">Add Product</div>
            <input className="w-full border rounded px-2 py-1 mt-1" placeholder="Name" value={newProduct.name} onChange={e=>setNewProduct({...newProduct,name:e.target.value})} />
            <select className="w-full border rounded px-2 py-1 mt-2" value={newProduct.category} onChange={e=>setNewProduct({...newProduct,category:e.target.value})}>
              <option value="food">Food</option>
              <option value="beer">Beer</option>
              <option value="wine">Wine</option>
              <option value="liquor">Liquor</option>
              <option value="paper">Paper</option>
            </select>
            <div className="flex gap-2 mt-2">
              <input className="flex-1 border rounded px-2 py-1" placeholder="Price" value={newProduct.price} onChange={e=>setNewProduct({...newProduct,price:e.target.value})} />
              <input className="w-24 border rounded px-2 py-1" placeholder="Qty" value={newProduct.qty} onChange={e=>setNewProduct({...newProduct,qty:e.target.value})} />
            </div>
            <input className="w-full border rounded px-2 py-1 mt-2" placeholder="Par (optional)" value={newProduct.par} onChange={e=>setNewProduct({...newProduct,par:e.target.value})} />
            <button onClick={addProduct} className="mt-2 bg-indigo-600 text-white px-3 py-1 rounded">Add</button>
          </div>

          <div className="mt-4">
            <div className="text-sm font-medium">Low Stock</div>
            <div className="mt-2 text-sm">
              {lowStockProducts().length === 0 ? <div className="text-gray-500">No low stock items</div> : lowStockProducts().map(p=> (
                <div key={p.id} className="mb-1">{p.name} — Qty: {p.qty} (Par: {p.par})</div>
              ))}
            </div>
          </div>

          <div className="mt-4">
            <div className="text-sm font-medium">Recent Sales</div>
            <div className="mt-2 text-xs text-gray-600 max-h-40 overflow-auto">
              {salesLog.length===0? <div className="text-gray-500">No sales yet</div> : salesLog.map(s=> (
                <div key={s.id} className="mb-2 border-b pb-1">{new Date(s.date).toLocaleString()} — ${s.total.toFixed(2)} <div className="text-xs text-gray-500">{s.items.map(i=>i.name).join(', ')}</div></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
