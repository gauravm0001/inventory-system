import React, { useEffect, useState } from 'react';
import { getDashboard } from '../api';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getDashboard()
      .then(r => setData(r.data))
      .catch(() => setError('Could not connect to backend.'));
  }, []);

  if (error) return <div className="error">{error}</div>;
  if (!data) return <p>Loading...</p>;

  return (
    <div>
      <h1>Dashboard</h1>
      <div className="stats">
        <div className="stat"><h3>{data.total_products}</h3><p>Total Products</p></div>
        <div className="stat"><h3>{data.total_customers}</h3><p>Total Customers</p></div>
        <div className="stat"><h3>{data.total_orders}</h3><p>Total Orders</p></div>
        <div className="stat"><h3>{data.low_stock_products.length}</h3><p>Low Stock</p></div>
      </div>
      {data.low_stock_products.length > 0 && (
        <div className="card">
          <h2 style={{marginBottom: 12}}>⚠️ Low Stock Alerts</h2>
          <table>
            <thead><tr><th>Product</th><th>Quantity</th></tr></thead>
            <tbody>
              {data.low_stock_products.map(p => (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td><span className="badge-danger">{p.quantity}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}