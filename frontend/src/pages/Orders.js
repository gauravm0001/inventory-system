import React, { useEffect, useState } from 'react';
import { getOrders, getOrder, createOrder, deleteOrder, getProducts, getCustomers } from '../api';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState({ customer_id: '', items: [{ product_id: '', quantity: 1 }] });
  const [detail, setDetail] = useState(null);
  const [msg, setMsg] = useState({ text: '', type: '' });

  const load = () => getOrders().then(r => setOrders(r.data));
  useEffect(() => { load(); getProducts().then(r => setProducts(r.data)); getCustomers().then(r => setCustomers(r.data)); }, []);

  const addItem = () => setForm({...form, items: [...form.items, { product_id: '', quantity: 1 }]});
  const removeItem = (i) => setForm({...form, items: form.items.filter((_, idx) => idx !== i)});
  const updateItem = (i, field, val) => { const items = [...form.items]; items[i][field] = val; setForm({...form, items}); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createOrder({ customer_id: parseInt(form.customer_id), items: form.items.map(i => ({ product_id: parseInt(i.product_id), quantity: parseInt(i.quantity) })) });
      setForm({ customer_id: '', items: [{ product_id: '', quantity: 1 }] });
      setMsg({ text: 'Order placed!', type: 'success' });
      load();
    } catch (err) {
      setMsg({ text: err.response?.data?.detail || 'Error occurred', type: 'error' });
    }
  };

  return (
    <div>
      <h1>Orders</h1>
      <div className="card">
        <h2>Create New Order</h2>
        <form onSubmit={handleSubmit}>
          <select value={form.customer_id} onChange={e => setForm({...form, customer_id: e.target.value})} required>
            <option value="">Select a customer</option>
            {customers.map(c => <option key={c.id} value={c.id}>{c.full_name}</option>)}
          </select>
          {form.items.map((item, i) => (
            <div key={i} style={{display:'flex', gap:8, alignItems:'center'}}>
              <select value={item.product_id} onChange={e => updateItem(i,'product_id',e.target.value)} required style={{flex:2}}>
                <option value="">Select a product</option>
                {products.map(p => <option key={p.id} value={p.id}>{p.name} — ${p.price} (stock: {p.quantity})</option>)}
              </select>
              <input type="number" min="1" value={item.quantity} onChange={e => updateItem(i,'quantity',e.target.value)} style={{width:80}} required />
              {form.items.length > 1 && <button type="button" className="btn-sm btn-danger" onClick={() => removeItem(i)}>✕</button>}
            </div>
          ))}
          <div style={{display:'flex', gap:8}}>
            <button type="button" className="btn-secondary" onClick={addItem}>+ Add item</button>
            <button type="submit" className="btn-primary">Place Order</button>
          </div>
          {msg.text && <p className={msg.type}>{msg.text}</p>}
        </form>
      </div>
      <div className="card">
        <h2 style={{marginBottom:8}}>All Orders</h2>
        <table>
          <thead><tr><th>Order ID</th><th>Customer</th><th>Total</th><th>Date</th><th>Actions</th></tr></thead>
          <tbody>
            {orders.map(o => (
              <tr key={o.id}>
                <td>#{o.id}</td>
                <td>{customers.find(c => c.id === o.customer_id)?.full_name || o.customer_id}</td>
                <td>${o.total_amount.toFixed(2)}</td>
                <td>{new Date(o.created_at).toLocaleDateString()}</td>
                <td style={{display:'flex', gap:6}}>
                  <button className="btn-sm btn-primary" onClick={() => getOrder(o.id).then(r => setDetail(r.data))}>View</button>
                  <button className="btn-sm btn-danger" onClick={() => { if(window.confirm('Cancel order?')) deleteOrder(o.id).then(load); }}>Cancel</button>
                </td>
              </tr>
            ))}
            {orders.length === 0 && <tr><td colSpan="5" style={{textAlign:'center', color:'#94a3b8'}}>No orders yet</td></tr>}
          </tbody>
        </table>
      </div>
      {detail && (
        <div className="card">
          <h2>Order #{detail.id} — Details</h2>
          <p style={{margin:'8px 0', color:'#64748b'}}>Total: <strong>${detail.total_amount.toFixed(2)}</strong></p>
          <table>
            <thead><tr><th>Product</th><th>Qty</th><th>Unit Price</th><th>Subtotal</th></tr></thead>
            <tbody>
              {detail.items.map((item, i) => (
                <tr key={i}>
                  <td>{products.find(p => p.id === item.product_id)?.name || item.product_id}</td>
                  <td>{item.quantity}</td>
                  <td>${item.unit_price.toFixed(2)}</td>
                  <td>${(item.quantity * item.unit_price).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <button style={{marginTop:12}} className="btn-secondary" onClick={() => setDetail(null)}>Close</button>
        </div>
      )}
    </div>
  );
}