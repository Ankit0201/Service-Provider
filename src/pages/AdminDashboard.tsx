import { useState, useEffect } from 'react';
import { Layout } from '../components/Layout';
import {supabase} from '../lib/supabase';
import type  {User, Enterprise, Vendor, ServiceRequest, ServiceCategory, Quotation } from '../lib/supabase';
import { Building2, Wrench, FileText, List, BarChart3, Plus } from 'lucide-react';

type Tab = 'dashboard' | 'enterprises' | 'vendors' | 'categories' | 'requests';

export function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [enterprises, setEnterprises] = useState<Enterprise[]>([{
  id: "ent_001",
  user_id: "user_123",
  company_name: "Tech Solutions Pvt Ltd",
  address: "123 MG Road, Bangalore, Karnataka",
  location_lat: 12.9716,
  location_lng: 77.5946,
  custom_plan_id: "plan_basic",
  status: "active",
  created_at: "2025-01-15T10:30:00.000Z",
  updated_at: "2025-01-20T12:45:00.000Z",
}]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [loading, setLoading] = useState(false);
  const [showAddEnterprise, setShowAddEnterprise] = useState(false);
  const [showAddVendor, setShowAddVendor] = useState(false);
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newEnterprise, setNewEnterprise] = useState({
    email: '', password: '', full_name: '', phone: '', company_name: '', address: '', location_lat: '', location_lng: ''
  });
  const [newVendor, setNewVendor] = useState({
    email: '', password: '', full_name: '', phone: '', company_name: '', services: [] as string[]
  });
  const [newCategory, setNewCategory] = useState({ name: '', description: '' });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [categoriesRes, enterprisesRes, vendorsRes, requestsRes, quotationsRes] = await Promise.all([
        supabase.from('service_categories').select('*').eq('status', 'active'),
        supabase.from('enterprises').select('*'),
        supabase.from('vendors').select('*'),
        supabase.from('service_requests').select('*'),
        supabase.from('quotations').select('*'),
      ]);

      if (categoriesRes.data) setCategories(categoriesRes.data);
      if (enterprisesRes.data) setEnterprises(enterprisesRes.data);
      if (vendorsRes.data) setVendors(vendorsRes.data);
      if (requestsRes.data) setRequests(requestsRes.data);
      if (quotationsRes.data) setQuotations(quotationsRes.data);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddEnterprise = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: newEnterprise.email,
        password: newEnterprise.password,
      });

      if (authError) throw authError;

      if (authData.user) {
        const { error: userError } = await supabase.from('users').insert([{
          id: authData.user.id,
          email: newEnterprise.email,
          full_name: newEnterprise.full_name,
          phone: newEnterprise.phone,
          role: 'enterprise',
          status: 'active',
        }]);

        if (userError) throw userError;

        const { error: enterpriseError } = await supabase.from('enterprises').insert([{
          user_id: authData.user.id,
          company_name: newEnterprise.company_name,
          address: newEnterprise.address,
          location_lat: newEnterprise.location_lat ? parseFloat(newEnterprise.location_lat) : null,
          location_lng: newEnterprise.location_lng ? parseFloat(newEnterprise.location_lng) : null,
          status: 'active',
        }]);

        if (enterpriseError) throw enterpriseError;
      }

      setNewEnterprise({ email: '', password: '', full_name: '', phone: '', company_name: '', address: '', location_lat: '', location_lng: '' });
      setShowAddEnterprise(false);
      await loadData();
    } catch (error) {
      console.error('Error adding enterprise:', error);
      alert('Error adding enterprise. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddVendor = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: newVendor.email,
        password: newVendor.password,
      });

      if (authError) throw authError;

      if (authData.user) {
        const { error: userError } = await supabase.from('users').insert([{
          id: authData.user.id,
          email: newVendor.email,
          full_name: newVendor.full_name,
          phone: newVendor.phone,
          role: 'vendor',
          status: 'active',
        }]);

        if (userError) throw userError;

        const { error: vendorError } = await supabase.from('vendors').insert([{
          user_id: authData.user.id,
          company_name: newVendor.company_name,
          services_offered: newVendor.services,
          status: 'active',
        }]);

        if (vendorError) throw vendorError;
      }

      setNewVendor({ email: '', password: '', full_name: '', phone: '', company_name: '', services: [] });
      setShowAddVendor(false);
      await loadData();
    } catch (error) {
      console.error('Error adding vendor:', error);
      alert('Error adding vendor. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await supabase.from('service_categories').insert([{
        name: newCategory.name,
        description: newCategory.description,
        status: 'active',
      }]);

      if (error) throw error;

      setNewCategory({ name: '', description: '' });
      setShowAddCategory(false);
      await loadData();
    } catch (error) {
      console.error('Error adding category:', error);
      alert('Error adding category. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleApproveQuotation = async (quotationId: string) => {
    try {
      const { error } = await supabase
        .from('quotations')
        .update({ status: 'approved' })
        .eq('id', quotationId);

      if (error) throw error;
      await loadData();
    } catch (error) {
      console.error('Error approving quotation:', error);
      alert('Error approving quotation.');
    }
  };

  const handleRejectQuotation = async (quotationId: string) => {
    try {
      const { error } = await supabase
        .from('quotations')
        .update({ status: 'rejected' })
        .eq('id', quotationId);

      if (error) throw error;
      await loadData();
    } catch (error) {
      console.error('Error rejecting quotation:', error);
      alert('Error rejecting quotation.');
    }
  };

  const navigation = [
    { name: 'Dashboard', icon: <BarChart3 className="w-5 h-5" />, active: activeTab === 'dashboard', onClick: () => setActiveTab('dashboard') },
    { name: 'Enterprises', icon: <Building2 className="w-5 h-5" />, active: activeTab === 'enterprises', onClick: () => setActiveTab('enterprises') },
    { name: 'Vendors', icon: <Wrench className="w-5 h-5" />, active: activeTab === 'vendors', onClick: () => setActiveTab('vendors') },
    { name: 'Categories', icon: <List className="w-5 h-5" />, active: activeTab === 'categories', onClick: () => setActiveTab('categories') },
    { name: 'Requests', icon: <FileText className="w-5 h-5" />, active: activeTab === 'requests', onClick: () => setActiveTab('requests') },
  ];

  return (
    <Layout navigation={navigation}>
      {activeTab === 'dashboard' && (
        <div>
          <h2 className="text-3xl font-bold text-slate-900 mb-8">Admin Dashboard</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600 mb-1">Total Enterprises</p>
                  <p className="text-3xl font-bold text-slate-900">{enterprises.length}</p>
                </div>
                <div className="bg-emerald-500 w-12 h-12 rounded-xl flex items-center justify-center text-white">
                  <Building2 className="w-6 h-6" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600 mb-1">Total Vendors</p>
                  <p className="text-3xl font-bold text-slate-900">{vendors.length}</p>
                </div>
                <div className="bg-orange-500 w-12 h-12 rounded-xl flex items-center justify-center text-white">
                  <Wrench className="w-6 h-6" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600 mb-1">Service Requests</p>
                  <p className="text-3xl font-bold text-slate-900">{requests.length}</p>
                </div>
                <div className="bg-slate-500 w-12 h-12 rounded-xl flex items-center justify-center text-white">
                  <FileText className="w-6 h-6" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600 mb-1">Pending Approvals</p>
                  <p className="text-3xl font-bold text-slate-900">{quotations.filter(q => q.status === 'pending').length}</p>
                </div>
                <div className="bg-amber-500 w-12 h-12 rounded-xl flex items-center justify-center text-white">
                  <List className="w-6 h-6" />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h3 className="text-xl font-bold text-slate-900 mb-4">Pending Quotations</h3>
            <div className="space-y-4">
              {quotations.filter(q => q.status === 'pending').map((quotation) => (
                <div key={quotation.id} className="border border-slate-200 rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="font-semibold text-slate-900 mb-1">Quotation #{quotation.quotation_number}</p>
                      <p className="text-slate-600 text-sm mb-2">{quotation.description}</p>
                      <p className="text-lg font-bold text-slate-900">Amount: ₹{quotation.amount.toLocaleString()}</p>
                      <div className="flex gap-4 mt-2 text-sm text-slate-600">
                        <span>Materials: ₹{quotation.materials_cost.toLocaleString()}</span>
                        <span>Labor: ₹{quotation.labor_cost.toLocaleString()}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleApproveQuotation(quotation.id)}
                        className="bg-green-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-600 transition text-sm"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleRejectQuotation(quotation.id)}
                        className="bg-red-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-600 transition text-sm"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {quotations.filter(q => q.status === 'pending').length === 0 && (
                <p className="text-slate-600 text-center py-8">No pending quotations</p>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'enterprises' && (
        <div>
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold text-slate-900">Enterprise Management</h2>
            <button
              onClick={() => setShowAddEnterprise(true)}
              className="flex items-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-lg font-semibold hover:bg-slate-800 transition"
            >
              <Plus className="w-5 h-5" />
              Add Enterprise
            </button>
          </div>

          {showAddEnterprise && (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
              <h3 className="text-xl font-bold text-slate-900 mb-4">Add New Enterprise</h3>
              <form onSubmit={handleAddEnterprise} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Company Name</label>
                    <input
                      type="text"
                      value={newEnterprise.company_name}
                      onChange={(e) => setNewEnterprise({ ...newEnterprise, company_name: e.target.value })}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Contact Name</label>
                    <input
                      type="text"
                      value={newEnterprise.full_name}
                      onChange={(e) => setNewEnterprise({ ...newEnterprise, full_name: e.target.value })}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Email</label>
                    <input
                      type="email"
                      value={newEnterprise.email}
                      onChange={(e) => setNewEnterprise({ ...newEnterprise, email: e.target.value })}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Phone</label>
                    <input
                      type="tel"
                      value={newEnterprise.phone}
                      onChange={(e) => setNewEnterprise({ ...newEnterprise, phone: e.target.value })}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-slate-700 mb-2">Address</label>
                    <input
                      type="text"
                      value={newEnterprise.address}
                      onChange={(e) => setNewEnterprise({ ...newEnterprise, address: e.target.value })}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Password</label>
                    <input
                      type="password"
                      value={newEnterprise.password}
                      onChange={(e) => setNewEnterprise({ ...newEnterprise, password: e.target.value })}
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
                    {loading ? 'Creating...' : 'Create Enterprise'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddEnterprise(false)}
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
                    <th className="text-left py-4 px-6 font-semibold text-slate-700">Company</th>
                    <th className="text-left py-4 px-6 font-semibold text-slate-700">Address</th>
                    <th className="text-left py-4 px-6 font-semibold text-slate-700">Status</th>
                    <th className="text-left py-4 px-6 font-semibold text-slate-700">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {[{
  id: "ent_001",
  user_id: "user_123",
  company_name: "Tech Solutions Pvt Ltd",
  address: "123 MG Road, Bangalore, Karnataka",
  location_lat: 12.9716,
  location_lng: 77.5946,
  custom_plan_id: "plan_basic",
  status: "active",
  created_at: "2025-01-15T10:30:00.000Z",
  updated_at: "2025-01-20T12:45:00.000Z",
},{
  id: "ent_001",
  user_id: "user_123",
  company_name: "Tech Solutions Pvt Ltd",
  address: "123 MG Road, Bangalore, Karnataka",
  location_lat: 12.9716,
  location_lng: 77.5946,
  custom_plan_id: "plan_basic",
  status: "active",
  created_at: "2025-01-15T10:30:00.000Z",
  updated_at: "2025-01-20T12:45:00.000Z",
},{
  id: "ent_001",
  user_id: "user_123",
  company_name: "Tech Solutions Pvt Ltd",
  address: "123 MG Road, Bangalore, Karnataka",
  location_lat: 12.9716,
  location_lng: 77.5946,
  custom_plan_id: "plan_basic",
  status: "active",
  created_at: "2025-01-15T10:30:00.000Z",
  updated_at: "2025-01-20T12:45:00.000Z",
},{
  id: "ent_001",
  user_id: "user_123",
  company_name: "Tech Solutions Pvt Ltd",
  address: "123 MG Road, Bangalore, Karnataka",
  location_lat: 12.9716,
  location_lng: 77.5946,
  custom_plan_id: "plan_basic",
  status: "active",
  created_at: "2025-01-15T10:30:00.000Z",
  updated_at: "2025-01-20T12:45:00.000Z",
},{
  id: "ent_001",
  user_id: "user_123",
  company_name: "Tech Solutions Pvt Ltd",
  address: "123 MG Road, Bangalore, Karnataka",
  location_lat: 12.9716,
  location_lng: 77.5946,
  custom_plan_id: "plan_basic",
  status: "active",
  created_at: "2025-01-15T10:30:00.000Z",
  updated_at: "2025-01-20T12:45:00.000Z",
},{
  id: "ent_001",
  user_id: "user_123",
  company_name: "Tech Solutions Pvt Ltd",
  address: "123 MG Road, Bangalore, Karnataka",
  location_lat: 12.9716,
  location_lng: 77.5946,
  custom_plan_id: "plan_basic",
  status: "active",
  created_at: "2025-01-15T10:30:00.000Z",
  updated_at: "2025-01-20T12:45:00.000Z",
},{
  id: "ent_001",
  user_id: "user_123",
  company_name: "Tech Solutions Pvt Ltd",
  address: "123 MG Road, Bangalore, Karnataka",
  location_lat: 12.9716,
  location_lng: 77.5946,
  custom_plan_id: "plan_basic",
  status: "active",
  created_at: "2025-01-15T10:30:00.000Z",
  updated_at: "2025-01-20T12:45:00.000Z",
},{
  id: "ent_001",
  user_id: "user_123",
  company_name: "Tech Solutions Pvt Ltd",
  address: "123 MG Road, Bangalore, Karnataka",
  location_lat: 12.9716,
  location_lng: 77.5946,
  custom_plan_id: "plan_basic",
  status: "active",
  created_at: "2025-01-15T10:30:00.000Z",
  updated_at: "2025-01-20T12:45:00.000Z",
},{
  id: "ent_001",
  user_id: "user_123",
  company_name: "Tech Solutions Pvt Ltd",
  address: "123 MG Road, Bangalore, Karnataka",
  location_lat: 12.9716,
  location_lng: 77.5946,
  custom_plan_id: "plan_basic",
  status: "active",
  created_at: "2025-01-15T10:30:00.000Z",
  updated_at: "2025-01-20T12:45:00.000Z",
},{
  id: "ent_001",
  user_id: "user_123",
  company_name: "Tech Solutions Pvt Ltd",
  address: "123 MG Road, Bangalore, Karnataka",
  location_lat: 12.9716,
  location_lng: 77.5946,
  custom_plan_id: "plan_basic",
  status: "active",
  created_at: "2025-01-15T10:30:00.000Z",
  updated_at: "2025-01-20T12:45:00.000Z",
},{
  id: "ent_001",
  user_id: "user_123",
  company_name: "Tech Solutions Pvt Ltd",
  address: "123 MG Road, Bangalore, Karnataka",
  location_lat: 12.9716,
  location_lng: 77.5946,
  custom_plan_id: "plan_basic",
  status: "active",
  created_at: "2025-01-15T10:30:00.000Z",
  updated_at: "2025-01-20T12:45:00.000Z",
},{
  id: "ent_001",
  user_id: "user_123",
  company_name: "Tech Solutions Pvt Ltd",
  address: "123 MG Road, Bangalore, Karnataka",
  location_lat: 12.9716,
  location_lng: 77.5946,
  custom_plan_id: "plan_basic",
  status: "active",
  created_at: "2025-01-15T10:30:00.000Z",
  updated_at: "2025-01-20T12:45:00.000Z",
},{
  id: "ent_001",
  user_id: "user_123",
  company_name: "Tech Solutions Pvt Ltd",
  address: "123 MG Road, Bangalore, Karnataka",
  location_lat: 12.9716,
  location_lng: 77.5946,
  custom_plan_id: "plan_basic",
  status: "active",
  created_at: "2025-01-15T10:30:00.000Z",
  updated_at: "2025-01-20T12:45:00.000Z",
},{
  id: "ent_001",
  user_id: "user_123",
  company_name: "Tech Solutions Pvt Ltd",
  address: "123 MG Road, Bangalore, Karnataka",
  location_lat: 12.9716,
  location_lng: 77.5946,
  custom_plan_id: "plan_basic",
  status: "active",
  created_at: "2025-01-15T10:30:00.000Z",
  updated_at: "2025-01-20T12:45:00.000Z",
},{
  id: "ent_001",
  user_id: "user_123",
  company_name: "Tech Solutions Pvt Ltd",
  address: "123 MG Road, Bangalore, Karnataka",
  location_lat: 12.9716,
  location_lng: 77.5946,
  custom_plan_id: "plan_basic",
  status: "active",
  created_at: "2025-01-15T10:30:00.000Z",
  updated_at: "2025-01-20T12:45:00.000Z",
},{
  id: "ent_001",
  user_id: "user_123",
  company_name: "Tech Solutions Pvt Ltd",
  address: "123 MG Road, Bangalore, Karnataka",
  location_lat: 12.9716,
  location_lng: 77.5946,
  custom_plan_id: "plan_basic",
  status: "active",
  created_at: "2025-01-15T10:30:00.000Z",
  updated_at: "2025-01-20T12:45:00.000Z",
},{
  id: "ent_001",
  user_id: "user_123",
  company_name: "Tech Solutions Pvt Ltd",
  address: "123 MG Road, Bangalore, Karnataka",
  location_lat: 12.9716,
  location_lng: 77.5946,
  custom_plan_id: "plan_basic",
  status: "active",
  created_at: "2025-01-15T10:30:00.000Z",
  updated_at: "2025-01-20T12:45:00.000Z",
},].map((enterprise) => (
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
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold text-slate-900">Vendor Management</h2>
            <button
              onClick={() => setShowAddVendor(true)}
              className="flex items-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-lg font-semibold hover:bg-slate-800 transition"
            >
              <Plus className="w-5 h-5" />
              Add Vendor
            </button>
          </div>

          {showAddVendor && (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
              <h3 className="text-xl font-bold text-slate-900 mb-4">Add New Vendor</h3>
              <form onSubmit={handleAddVendor} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Company Name</label>
                    <input
                      type="text"
                      value={newVendor.company_name}
                      onChange={(e) => setNewVendor({ ...newVendor, company_name: e.target.value })}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Contact Name</label>
                    <input
                      type="text"
                      value={newVendor.full_name}
                      onChange={(e) => setNewVendor({ ...newVendor, full_name: e.target.value })}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Email</label>
                    <input
                      type="email"
                      value={newVendor.email}
                      onChange={(e) => setNewVendor({ ...newVendor, email: e.target.value })}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Phone</label>
                    <input
                      type="tel"
                      value={newVendor.phone}
                      onChange={(e) => setNewVendor({ ...newVendor, phone: e.target.value })}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Password</label>
                    <input
                      type="password"
                      value={newVendor.password}
                      onChange={(e) => setNewVendor({ ...newVendor, password: e.target.value })}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none"
                      required
                      minLength={6}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Services Offered</label>
                    <select
                      multiple
                      value={newVendor.services}
                      onChange={(e) => setNewVendor({ ...newVendor, services: Array.from(e.target.selectedOptions, option => option.value) })}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none"
                      size={5}
                    >
                      {categories.map((category) => (
                        <option key={category.id} value={category.name}>{category.name}</option>
                      ))}
                    </select>
                    <p className="text-xs text-slate-500 mt-1">Hold Ctrl/Cmd to select multiple</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={loading}
                    className="bg-slate-900 text-white px-6 py-2 rounded-lg font-semibold hover:bg-slate-800 transition disabled:opacity-50"
                  >
                    {loading ? 'Creating...' : 'Create Vendor'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddVendor(false)}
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
                    <th className="text-left py-4 px-6 font-semibold text-slate-700">Company</th>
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
                          : 'No services'}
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

      {activeTab === 'categories' && (
        <div>
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold text-slate-900">Service Categories</h2>
            <button
              onClick={() => setShowAddCategory(true)}
              className="flex items-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-lg font-semibold hover:bg-slate-800 transition"
            >
              <Plus className="w-5 h-5" />
              Add Category
            </button>
          </div>

          {showAddCategory && (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
              <h3 className="text-xl font-bold text-slate-900 mb-4">Add New Category</h3>
              <form onSubmit={handleAddCategory} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Category Name</label>
                  <input
                    type="text"
                    value={newCategory.name}
                    onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Description</label>
                  <textarea
                    value={newCategory.description}
                    onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none"
                    rows={3}
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={loading}
                    className="bg-slate-900 text-white px-6 py-2 rounded-lg font-semibold hover:bg-slate-800 transition disabled:opacity-50"
                  >
                    {loading ? 'Creating...' : 'Create Category'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddCategory(false)}
                    className="bg-slate-100 text-slate-700 px-6 py-2 rounded-lg font-semibold hover:bg-slate-200 transition"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((category) => (
              <div key={category.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <h3 className="text-lg font-bold text-slate-900 mb-2">{category.name}</h3>
                <p className="text-slate-600 text-sm">{category.description || 'No description'}</p>
              </div>
            ))}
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
                        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700">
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
    </Layout>
  );
}
