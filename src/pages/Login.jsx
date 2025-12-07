import React, { useState } from 'react';
import axios from 'axios';
export default function Login(){
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const api = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
  const handle = async () => {
    try {
      const r = await axios.post(api + '/auth/login', { email, password });
      localStorage.setItem('token', r.data.token);
      alert('Login success: ' + (r.data.user?.role || 'unknown'));
      window.location.href = '/';
    } catch (err) {
      alert('Login failed: ' + (err?.response?.data?.error || err.message));
    }
  };
  return (
    <div style={{ padding: 20 }}>
      <h2>Login</h2>
      <div>
        <input placeholder="email" value={email} onChange={e=>setEmail(e.target.value)} />
      </div>
      <div>
        <input placeholder="password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
      </div>
      <div>
        <button onClick={handle}>Login</button>
      </div>
      <div style={{ marginTop: 10 }}>
        <strong>Test user:</strong> superadmin@example.com (password: pass123)
      </div>
    </div>
  );
}
