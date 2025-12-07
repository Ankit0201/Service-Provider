import { useState, useEffect } from 'react';
import { Layout } from '../components/Layout';
import {supabase} from '../lib/supabase';
import type  {User, Enterprise, Vendor, ServiceRequest } from '../lib/supabase';
import { Users, Building2, Wrench, FileText, BarChart3, UserPlus, DollarSign, CheckCircle } from 'lucide-react';

type Tab = 'dashboard' | 'admins' | 'enterprises' | 'vendors' | 'requests' | 'analytics';

export function SuperAdminDashboard() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [admins, setAdmins] = useState<User[]>([]);
  const [enterprises, setEnterprises] = useState<Enterprise[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [stats, setStats] = useState({
    totalAdmins: 0,
    totalEnterprises: 0,
    totalVendors: 0,
    totalRequests: 0,
    activeRequests: 0,
    completedRequests: 0,
  });
  const [loading, setLoading] = useState(false);
  const [showAddAdmin, setShowAddAdmin] = useState(false);
  const [newAdmin, setNewAdmin] = useState({ email: '', full_name: '', phone: '', password: '' });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [adminsRes, enterprisesRes, vendorsRes, requestsRes] = await Promise.all([
        supabase.from('users').select('*').eq('role', 'admin'),
        supabase.from('enterprises').select('*'),
        supabase.from('vendors').select('*'),
        supabase.from('service_requests').select('*'),
      ]);

      if (adminsRes.data) setAdmins(adminsRes.data);
      if (enterprisesRes.data) setEnterprises(enterprisesRes.data);
      if (vendorsRes.data) setVendors(vendorsRes.data);
      if (requestsRes.data) {
        setRequests(requestsRes.data);
        setStats({
          totalAdmins: adminsRes.data?.length || 0,
          totalEnterprises: enterprisesRes.data?.length || 0,
          totalVendors: vendorsRes.data?.length || 0,
          totalRequests: requestsRes.data.length,
          activeRequests: requestsRes.data.filter(r => !['completed', 'cancelled'].includes(r.status)).length,
          completedRequests: requestsRes.data.filter(r => r.status === 'completed').length,
        });
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: newAdmin.email,
        password: newAdmin.password,
      });

      if (authError) throw authError;

      if (authData.user) {
        const { error: userError } = await supabase.from('users').insert([{
          id: authData.user.id,
          email: newAdmin.email,
          full_name: newAdmin.full_name,
          phone: newAdmin.phone,
          role: 'admin',
          status: 'active',
        }]);

        if (userError) throw userError;
      }

      setNewAdmin({ email: '', full_name: '', phone: '', password: '' });
      setShowAddAdmin(false);
      await loadData();
    } catch (error) {
      console.error('Error adding admin:', error);
      alert('Error adding admin. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const navigation = [
    { name: 'Dashboard', icon: <BarChart3 className="w-5 h-5" />, active: activeTab === 'dashboard', onClick: () => setActiveTab('dashboard') },
    { name: 'Admins', icon: <Users className="w-5 h-5" />, active: activeTab === 'admins', onClick: () => setActiveTab('admins') },
    { name: 'Enterprises', icon: <Building2 className="w-5 h-5" />, active: activeTab === 'enterprises', onClick: () => setActiveTab('enterprises') },
    { name: 'Vendors', icon: <Wrench className="w-5 h-5" />, active: activeTab === 'vendors', onClick: () => setActiveTab('vendors') },
    { name: 'Service Requests', icon: <FileText className="w-5 h-5" />, active: activeTab === 'requests', onClick: () => setActiveTab('requests') },
    { name: 'Analytics', icon: <BarChart3 className="w-5 h-5" />, active: activeTab === 'analytics', onClick: () => setActiveTab('analytics') },
  ];

  return (
    <Layout navigation={navigation}>
      {activeTab === 'dashboard' && (
        <div>
          <h2 className="text-3xl font-bold text-slate-900 mb-8">Super Admin Dashboard</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            <StatCard
              icon={<Users className="w-6 h-6" />}
              title="Total Admins"
              value={stats.totalAdmins}
              color="bg-blue-500"
            />
            <StatCard
              icon={<Building2 className="w-6 h-6" />}
              title="Active Enterprises"
              value={stats.totalEnterprises}
              color="bg-emerald-500"
            />
            <StatCard
              icon={<Wrench className="w-6 h-6" />}
              title="Active Vendors"
              value={stats.totalVendors}
              color="bg-orange-500"
            />
            <StatCard
              icon={<FileText className="w-6 h-6" />}
              title="Total Requests"
              value={stats.totalRequests}
              color="bg-slate-500"
            />
            <StatCard
              icon={<DollarSign className="w-6 h-6" />}
              title="Active Requests"
              value={stats.activeRequests}
              color="bg-amber-500"
            />
            <StatCard
              icon={<CheckCircle className="w-6 h-6" />}
              title="Completed"
              value={stats.completedRequests}
              color="bg-green-500"
            />
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h3 className="text-xl font-bold text-slate-900 mb-4">Recent Service Requests</h3>
            {loading ? (
              <p className="text-slate-600">Loading...</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-200">
                      <th className="text-left py-3 px-4 font-semibold text-slate-700">Request #</th>
                      <th className="text-left py-3 px-4 font-semibold text-slate-700">Title</th>
                      <th className="text-left py-3 px-4 font-semibold text-slate-700">Status</th>
                      <th className="text-left py-3 px-4 font-semibold text-slate-700">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {requests.slice(0, 5).map((request) => (
                      <tr key={request.id} className="border-b border-slate-100 hover:bg-slate-50">
                        <td className="py-3 px-4 text-slate-900">{request.request_number}</td>
                        <td className="py-3 px-4 text-slate-900">{request.title}</td>
                        <td className="py-3 px-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(request.status)}`}>
                            {request.status.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-600">{new Date(request.created_at).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'admins' && (
        <div>
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold text-slate-900">Admin Management</h2>
            <button
              onClick={() => setShowAddAdmin(true)}
              className="flex items-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-lg font-semibold hover:bg-slate-800 transition"
            >
              <UserPlus className="w-5 h-5" />
              Add Admin
            </button>
          </div>

          {showAddAdmin && (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
              <h3 className="text-xl font-bold text-slate-900 mb-4">Add New Admin</h3>
              <form onSubmit={handleAddAdmin} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Full Name</label>
                    <input
                      type="text"
                      value={newAdmin.full_name}
                      onChange={(e) => setNewAdmin({ ...newAdmin, full_name: e.target.value })}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Email</label>
                    <input
                      type="email"
                      value={newAdmin.email}
                      onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Phone</label>
                    <input
                      type="tel"
                      value={newAdmin.phone}
                      onChange={(e) => setNewAdmin({ ...newAdmin, phone: e.target.value })}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Password</label>
                    <input
                      type="password"
                      value={newAdmin.password}
                      onChange={(e) => setNewAdmin({ ...newAdmin, password: e.target.value })}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none"
                      required
                      minLength={6}
                    />
                  </div>
                </div>
                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={loading}
                    className="bg-slate-900 text-white px-6 py-2 rounded-lg font-semibold hover:bg-slate-800 transition disabled:opacity-50"
                  >
                    {loading ? 'Creating...' : 'Create Admin'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddAdmin(false)}
                    className="bg-slate-100 text-slate-700 px-6 py-2 rounded-lg font-semibold hover:bg-slate-200 transition"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="text-left py-4 px-6 font-semibold text-slate-700">Name</th>
                    <th className="text-left py-4 px-6 font-semibold text-slate-700">Email</th>
                    <th className="text-left py-4 px-6 font-semibold text-slate-700">Phone</th>
                    <th className="text-left py-4 px-6 font-semibold text-slate-700">Status</th>
                    <th className="text-left py-4 px-6 font-semibold text-slate-700">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {admins.map((admin) => (
                    <tr key={admin.id} className="border-t border-slate-100 hover:bg-slate-50">
                      <td className="py-4 px-6 text-slate-900">{admin.full_name}</td>
                      <td className="py-4 px-6 text-slate-600">{admin.email}</td>
                      <td className="py-4 px-6 text-slate-600">{admin.phone || '-'}</td>
                      <td className="py-4 px-6">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          admin.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {admin.status}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-slate-600">{new Date(admin.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'enterprises' && (
        <div>
          <h2 className="text-3xl font-bold text-slate-900 mb-8">Enterprise Management</h2>
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="text-left py-4 px-6 font-semibold text-slate-700">Company Name</th>
                    <th className="text-left py-4 px-6 font-semibold text-slate-700">Address</th>
                    <th className="text-left py-4 px-6 font-semibold text-slate-700">Status</th>
                    <th className="text-left py-4 px-6 font-semibold text-slate-700">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {enterprises.map((enterprise) => (
                    <tr key={enterprise.id} className="border-t border-slate-100 hover:bg-slate-50">
                      <td className="py-4 px-6 text-slate-900 font-medium">{enterprise.company_name}</td>
                      <td className="py-4 px-6 text-slate-600">{enterprise.address}</td>
                      <td className="py-4 px-6">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          enterprise.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {enterprise.status}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-slate-600">{new Date(enterprise.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'vendors' && (
        <div>
          <h2 className="text-3xl font-bold text-slate-900 mb-8">Vendor Management</h2>
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="text-left py-4 px-6 font-semibold text-slate-700">Company Name</th>
                    <th className="text-left py-4 px-6 font-semibold text-slate-700">Services</th>
                    <th className="text-left py-4 px-6 font-semibold text-slate-700">Status</th>
                    <th className="text-left py-4 px-6 font-semibold text-slate-700">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {vendors.map((vendor) => (
                    <tr key={vendor.id} className="border-t border-slate-100 hover:bg-slate-50">
                      <td className="py-4 px-6 text-slate-900 font-medium">{vendor.company_name}</td>
                      <td className="py-4 px-6 text-slate-600">
                        {Array.isArray(vendor.services_offered) && vendor.services_offered.length > 0
                          ? vendor.services_offered.join(', ')
                          : 'No services listed'}
                      </td>
                      <td className="py-4 px-6">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          vendor.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {vendor.status}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-slate-600">{new Date(vendor.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'requests' && (
        <div>
          <h2 className="text-3xl font-bold text-slate-900 mb-8">Service Requests</h2>
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="text-left py-4 px-6 font-semibold text-slate-700">Request #</th>
                    <th className="text-left py-4 px-6 font-semibold text-slate-700">Title</th>
                    <th className="text-left py-4 px-6 font-semibold text-slate-700">Status</th>
                    <th className="text-left py-4 px-6 font-semibold text-slate-700">Created</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map((request) => (
                    <tr key={request.id} className="border-t border-slate-100 hover:bg-slate-50">
                      <td className="py-4 px-6 text-slate-900 font-medium">{request.request_number}</td>
                      <td className="py-4 px-6 text-slate-900">{request.title}</td>
                      <td className="py-4 px-6">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(request.status)}`}>
                          {request.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-slate-600">{new Date(request.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'analytics' && (
        <div>
          <h2 className="text-3xl font-bold text-slate-900 mb-8">Analytics</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h3 className="text-lg font-bold text-slate-900 mb-4">Request Status Breakdown</h3>
              <div className="space-y-3">
                {Object.entries(
                  requests.reduce((acc, req) => {
                    acc[req.status] = (acc[req.status] || 0) + 1;
                    return acc;
                  }, {} as Record<string, number>)
                ).map(([status, count]) => (
                  <div key={status} className="flex items-center justify-between">
                    <span className="text-slate-700 capitalize">{status.replace('_', ' ')}</span>
                    <span className="font-bold text-slate-900">{count}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h3 className="text-lg font-bold text-slate-900 mb-4">Platform Summary</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-slate-700">Active Admins</span>
                  <span className="font-bold text-slate-900">{admins.filter(a => a.status === 'active').length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-700">Active Enterprises</span>
                  <span className="font-bold text-slate-900">{enterprises.filter(e => e.status === 'active').length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-700">Active Vendors</span>
                  <span className="font-bold text-slate-900">{vendors.filter(v => v.status === 'active').length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-700">Completion Rate</span>
                  <span className="font-bold text-slate-900">
                    {stats.totalRequests > 0
                      ? Math.round((stats.completedRequests / stats.totalRequests) * 100)
                      : 0}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}

function StatCard({ icon, title, value, color }: { icon: any; title: string; value: number; color: string }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-600 mb-1">{title}</p>
          <p className="text-3xl font-bold text-slate-900">{value}</p>
        </div>
        <div className={`${color} w-12 h-12 rounded-xl flex items-center justify-center text-white`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

function getStatusColor(status: string) {
  const colors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-700',
    sent_to_vendors: 'bg-blue-100 text-blue-700',
    quoted: 'bg-cyan-100 text-cyan-700',
    accepted: 'bg-emerald-100 text-emerald-700',
    in_progress: 'bg-orange-100 text-orange-700',
    completed: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-700',
  };
  return colors[status] || 'bg-slate-100 text-slate-700';
}
