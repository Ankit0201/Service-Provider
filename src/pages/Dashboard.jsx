import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function Dashboard(){
  const api = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
  const [requests, setRequests] = useState([]);

  useEffect(()=> {
    const token = localStorage.getItem('token');
    if (!token) return;
    axios.get(api + '/requests', { headers: { Authorization: 'Bearer ' + token } })
      .then(r=> setRequests(r.data))
      .catch(err=> console.error(err));
  }, []);

  return (
    <div style={{ padding: 20 }}>
      <h1>Dashboard</h1>
      <p>This is a minimal dashboard page — expand per role (SuperAdmin/Admin/Enterprise/Vendor) as needed.</p>
      <h3>Service Requests</h3>
      <ul>
        {requests.map(r=> <li key={r.id}>{r.title} - {r.status}</li>)}
      </ul>
      <p>Use the API to create enterprises, vendors, requests, and quotations.</p>
    </div>
  );
}
