import React, { useEffect, useState } from 'react';
import { getCustomers, createCustomer, deleteCustomer } from '../api';

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState({ full_name: '', email: '', phone: '' });
  const [msg, setMsg] = useState({ text: '', type: '' });

  const load = () => getCustomers().then(r => setCustomers(r.data));
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createCustomer(form);
      setForm({ full_name: '', email: '', phone: '' });
      setMsg({ text: 'Customer added!', type: 'success' });
      load();
    } catch (err) {
      setMsg({ text: err.response?.data?.detail || 'Error occurred', type: 'error' });
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this customer?')) {
      await deleteCustomer(id);
      load();
    }
  };

  return (
    <div>
      <h1>Customers</h1>
      <div className="card">
        <h2>Add New Customer</h2>
        <form onSubmit={handleSubmit}>
          <input
            placeholder="Full name"
            value={form.full_name}
            onChange={e => setForm({...form, full_name: e.target.value})}
            required
          />
          <input
            placeholder="Email address"
            type="email"
            value={form.email}
            onChange={e => setForm({...form, email: e.target.value})}
            required
          />
          <input
            placeholder="Phone number (optional)"
            value={form.phone}
            onChange={e => setForm({...form, phone: e.target.value})}
          />
          <button type="submit" className="btn-primary">Add Customer</button>
          {msg.text && <p className={msg.type}>{msg.text}</p>}
        </form>
      </div>
      <div className="card">
        <h2 style={{marginBottom: 8}}>All Customers</h2>
        <table>
          <thead>
            <tr><th>Name</th><th>Email</th><th>Phone</th><th>Action</th></tr>
          </thead>
          <tbody>
            {customers.map(c => (
              <tr key={c.id}>
                <td>{c.full_name}</td>
                <td>{c.email}</td>
                <td>{c.phone || '—'}</td>
                <td>
                  <button
                    className="btn-sm btn-danger"
                    onClick={() => handleDelete(c.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {customers.length === 0 && (
              <tr>
                <td colSpan="4" style={{textAlign:'center', color:'#94a3b8'}}>
                  No customers yet
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}