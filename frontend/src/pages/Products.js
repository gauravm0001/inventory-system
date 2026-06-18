import React, { useEffect, useState } from 'react';
import { getProducts, createProduct, updateProduct, deleteProduct } from '../api';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ name: '', sku: '', price: '', quantity: '' });
  const [editing, setEditing] = useState(null);
  const [msg, setMsg] = useState({ text: '', type: '' });

  const load = () => getProducts().then(r => setProducts(r.data));
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await updateProduct(editing, { name: form.name, price: parseFloat(form.price), quantity: parseInt(form.quantity) });
        setEditing(null);
      } else {
        await createProduct({ ...form, price: parseFloat(form.price), quantity: parseInt(form.quantity) });
      }
      setForm({ name: '', sku: '', price: '', quantity: '' });
      setMsg({ text: 'Saved successfully!', type: 'success' });
      load();
    } catch (err) {
      setMsg({ text: err.response?.data?.detail || 'Error occurred', type: 'error' });
    }
  };

  return (
    <div>
      <h1>Products</h1>
      <div className="card">
        <h2>{editing ? 'Edit Product' : 'Add New Product'}</h2>
        <form onSubmit={handleSubmit}>
          <input placeholder="Product name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
          {!editing && <input placeholder="SKU (unique code)" value={form.sku} onChange={e => setForm({...form, sku: e.target.value})} required />}
          <input placeholder="Price" type="number" step="0.01" value={form.price} onChange={e => setForm({...form, price: e.target.value})} required />
          <input placeholder="Quantity in stock" type="number" value={form.quantity} onChange={e => setForm({...form, quantity: e.target.value})} required />
          <div style={{display:'flex', gap:8}}>
            <button type="submit" className="btn-primary">{editing ? 'Update Product' : 'Add Product'}</button>
            {editing && <button type="button" className="btn-secondary" onClick={() => { setEditing(null); setForm({ name:'', sku:'', price:'', quantity:'' }); }}>Cancel</button>}
          </div>
          {msg.text && <p className={msg.type}>{msg.text}</p>}
        </form>
      </div>
      <div className="card">
        <h2 style={{marginBottom:8}}>All Products</h2>
        <table>
          <thead><tr><th>Name</th><th>SKU</th><th>Price</th><th>Stock</th><th>Actions</th></tr></thead>
          <tbody>
            {products.map(p => (
              <tr key={p.id}>
                <td>{p.name}</td>
                <td>{p.sku}</td>
                <td>${p.price.toFixed(2)}</td>
                <td>{p.quantity < 10 ? <span className="badge-danger">{p.quantity}</span> : p.quantity}</td>
                <td style={{display:'flex', gap:6}}>
                  <button className="btn-sm btn-primary" onClick={() => { setEditing(p.id); setForm({name:p.name, sku:p.sku, price:p.price, quantity:p.quantity}); }}>Edit</button>
                  <button className="btn-sm btn-danger" onClick={() => { if(window.confirm('Delete?')) deleteProduct(p.id).then(load); }}>Delete</button>
                </td>
              </tr>
            ))}
            {products.length === 0 && <tr><td colSpan="5" style={{textAlign:'center', color:'#94a3b8'}}>No products yet</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}