import { useState, useEffect } from 'react';
import { Layout } from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import {supabase} from '../lib/supabase';
import type  {User, Enterprise, Vendor, ServiceRequest, ServiceCategory, Quotation, Job, Payment } from '../lib/supabase';
import { FileText, Plus, DollarSign, History, Clock, CheckCircle, Upload } from 'lucide-react';

type Tab = 'dashboard' | 'create' | 'requests' | 'payments' | 'history';

export function EnterpriseDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [enterpriseId, setEnterpriseId] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [newRequest, setNewRequest] = useState({
    title: '',
    description: '',
    service_category_id: '',
    location_address: '',
    attachments: [] as string[],
  });

  useEffect(() => {
    loadData();
  }, [user]);

  const loadData = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const { data: enterpriseData } = await supabase
        .from('enterprises')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle();

      if (enterpriseData) {
        setEnterpriseId(enterpriseData.id);

        const [categoriesRes, requestsRes, quotationsRes, jobsRes, paymentsRes] = await Promise.all([
          supabase.from('service_categories').select('*').eq('status', 'active'),
          supabase.from('service_requests').select('*').eq('enterprise_id', enterpriseData.id).order('created_at', { ascending: false }),
          supabase.from('quotations').select('*'),
          supabase.from('jobs').select('*').eq('enterprise_id', enterpriseData.id),
          supabase.from('payments').select('*').eq('enterprise_id', enterpriseData.id),
        ]);

        if (categoriesRes.data) setCategories(categoriesRes.data);
        if (requestsRes.data) setRequests(requestsRes.data);
        if (quotationsRes.data) setQuotations(quotationsRes.data);
        if (jobsRes.data) setJobs(jobsRes.data);
        if (paymentsRes.data) setPayments(paymentsRes.data);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const requestNumber = `REQ-${Date.now()}`;
      const { error } = await supabase.from('service_requests').insert([{
        request_number: requestNumber,
        enterprise_id: enterpriseId,
        service_category_id: newRequest.service_category_id,
        title: newRequest.title,
        description: newRequest.description,
        location_address: newRequest.location_address,
        attachments: newRequest.attachments,
        status: 'pending',
      }]);

      if (error) throw error;

      setNewRequest({
        title: '',
        description: '',
        service_category_id: '',
        location_address: '',
        attachments: [],
      });
      await loadData();
      setActiveTab('requests');
    } catch (error) {
      console.error('Error creating request:', error);
      alert('Error creating service request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptQuotation = async (quotationId: string, serviceRequestId: string, vendorId: string) => {
    setLoading(true);
    try {
      const { error: quotationError } = await supabase
        .from('quotations')
        .update({ status: 'accepted_by_enterprise' })
        .eq('id', quotationId);

      if (quotationError) throw quotationError;

      const { error: requestError } = await supabase
        .from('service_requests')
        .update({ status: 'accepted' })
        .eq('id', serviceRequestId);

      if (requestError) throw requestError;

      const jobNumber = `JOB-${Date.now()}`;
      const { error: jobError } = await supabase.from('jobs').insert([{
        job_number: jobNumber,
        service_request_id: serviceRequestId,
        quotation_id: quotationId,
        vendor_id: vendorId,
        enterprise_id: enterpriseId,
        status: 'pending',
      }]);

      if (jobError) throw jobError;

      await loadData();
    } catch (error) {
      console.error('Error accepting quotation:', error);
      alert('Error accepting quotation.');
    } finally {
      setLoading(false);
    }
  };

  const navigation = [
    { name: 'Dashboard', icon: <FileText className="w-5 h-5" />, active: activeTab === 'dashboard', onClick: () => setActiveTab('dashboard') },
    { name: 'Create Request', icon: <Plus className="w-5 h-5" />, active: activeTab === 'create', onClick: () => setActiveTab('create') },
    { name: 'My Requests', icon: <Clock className="w-5 h-5" />, active: activeTab === 'requests', onClick: () => setActiveTab('requests') },
    { name: 'Payments', icon: <DollarSign className="w-5 h-5" />, active: activeTab === 'payments', onClick: () => setActiveTab('payments') },
    { name: 'History', icon: <History className="w-5 h-5" />, active: activeTab === 'history', onClick: () => setActiveTab('history') },
  ];

  const totalDue = payments.reduce((sum, p) => sum + p.due_amount, 0);
  const totalPaid = payments.reduce((sum, p) => sum + p.paid_amount, 0);

  return (
    <Layout navigation={navigation}>
      {activeTab === 'dashboard' && (
        <div>
          <h2 className="text-3xl font-bold text-slate-900 mb-8">Dashboard</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600 mb-1">Total Requests</p>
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
                  <p className="text-sm font-medium text-slate-600 mb-1">Active Jobs</p>
                  <p className="text-3xl font-bold text-slate-900">{jobs.filter(j => j.status === 'in_progress').length}</p>
                </div>
                <div className="bg-orange-500 w-12 h-12 rounded-xl flex items-center justify-center text-white">
                  <Clock className="w-6 h-6" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600 mb-1">Completed</p>
                  <p className="text-3xl font-bold text-slate-900">{requests.filter(r => r.status === 'completed').length}</p>
                </div>
                <div className="bg-green-500 w-12 h-12 rounded-xl flex items-center justify-center text-white">
                  <CheckCircle className="w-6 h-6" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600 mb-1">Total Due</p>
                  <p className="text-3xl font-bold text-slate-900">₹{totalDue.toLocaleString()}</p>
                </div>
                <div className="bg-red-500 w-12 h-12 rounded-xl flex items-center justify-center text-white">
                  <DollarSign className="w-6 h-6" />
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h3 className="text-xl font-bold text-slate-900 mb-4">Recent Requests</h3>
              <div className="space-y-3">
                {requests.slice(0, 5).map((request) => (
                  <div key={request.id} className="border border-slate-200 rounded-lg p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-semibold text-slate-900">{request.title}</p>
                        <p className="text-sm text-slate-600 mt-1">{request.request_number}</p>
                      </div>
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700">
                        {request.status.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                ))}
                {requests.length === 0 && (
                  <p className="text-slate-600 text-center py-8">No service requests yet</p>
                )}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h3 className="text-xl font-bold text-slate-900 mb-4">Payment Summary</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between py-3 border-b border-slate-200">
                  <span className="text-slate-700 font-medium">Total Amount</span>
                  <span className="text-slate-900 font-bold text-lg">₹{(totalDue + totalPaid).toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between py-3 border-b border-slate-200">
                  <span className="text-green-700 font-medium">Paid</span>
                  <span className="text-green-700 font-bold text-lg">₹{totalPaid.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between py-3">
                  <span className="text-red-700 font-medium">Due</span>
                  <span className="text-red-700 font-bold text-lg">₹{totalDue.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'create' && (
        <div>
          <h2 className="text-3xl font-bold text-slate-900 mb-8">Create Service Request</h2>
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 max-w-3xl">
            <form onSubmit={handleCreateRequest} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Service Category</label>
                <select
                  value={newRequest.service_category_id}
                  onChange={(e) => setNewRequest({ ...newRequest, service_category_id: e.target.value })}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none"
                  required
                >
                  <option value="">Select a category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>{category.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Request Title</label>
                <input
                  type="text"
                  value={newRequest.title}
                  onChange={(e) => setNewRequest({ ...newRequest, title: e.target.value })}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none"
                  placeholder="e.g., AC Repair - Conference Room"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Description</label>
                <textarea
                  value={newRequest.description}
                  onChange={(e) => setNewRequest({ ...newRequest, description: e.target.value })}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none"
                  rows={5}
                  placeholder="Describe the issue or requirements in detail..."
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Service Location</label>
                <input
                  type="text"
                  value={newRequest.location_address}
                  onChange={(e) => setNewRequest({ ...newRequest, location_address: e.target.value })}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none"
                  placeholder="Building address or specific location"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Attachments</label>
                <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center">
                  <Upload className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                  <p className="text-slate-600 mb-2">Upload images or documents</p>
                  <p className="text-sm text-slate-500">Drag and drop or click to browse</p>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-slate-900 text-white py-4 rounded-lg font-semibold hover:bg-slate-800 transition disabled:opacity-50 text-lg"
              >
                {loading ? 'Creating Request...' : 'Submit Request'}
              </button>
            </form>
          </div>
        </div>
      )}

      {activeTab === 'requests' && (
        <div>
          <h2 className="text-3xl font-bold text-slate-900 mb-8">My Service Requests</h2>
          <div className="space-y-6">
            {requests.map((request) => {
              const requestQuotations = quotations.filter(q => q.service_request_id === request.id);
              return (
                <div key={request.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-slate-900 mb-1">{request.title}</h3>
                      <p className="text-slate-600 mb-2">{request.description}</p>
                      <p className="text-sm text-slate-500">Request #{request.request_number}</p>
                      <p className="text-sm text-slate-500">Location: {request.location_address}</p>
                    </div>
                    <span className="px-4 py-2 rounded-full text-sm font-semibold bg-blue-100 text-blue-700">
                      {request.status.replace('_', ' ')}
                    </span>
                  </div>

                  {requestQuotations.length > 0 && (
                    <div className="mt-6 border-t border-slate-200 pt-6">
                      <h4 className="font-bold text-slate-900 mb-4">Quotations Received</h4>
                      <div className="space-y-3">
                        {requestQuotations.map((quotation) => (
                          <div key={quotation.id} className="border border-slate-200 rounded-lg p-4">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <p className="font-semibold text-slate-900 mb-2">Quotation #{quotation.quotation_number}</p>
                                <p className="text-slate-600 text-sm mb-3">{quotation.description}</p>
                                <div className="flex gap-6 text-sm">
                                  <div>
                                    <p className="text-slate-500">Total Amount</p>
                                    <p className="font-bold text-slate-900 text-lg">₹{quotation.amount.toLocaleString()}</p>
                                  </div>
                                  <div>
                                    <p className="text-slate-500">Materials</p>
                                    <p className="font-semibold text-slate-700">₹{quotation.materials_cost.toLocaleString()}</p>
                                  </div>
                                  <div>
                                    <p className="text-slate-500">Labor</p>
                                    <p className="font-semibold text-slate-700">₹{quotation.labor_cost.toLocaleString()}</p>
                                  </div>
                                </div>
                                <div className="mt-3">
                                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                    quotation.status === 'approved' ? 'bg-green-100 text-green-700' :
                                    quotation.status === 'rejected' ? 'bg-red-100 text-red-700' :
                                    quotation.status === 'accepted_by_enterprise' ? 'bg-emerald-100 text-emerald-700' :
                                    'bg-yellow-100 text-yellow-700'
                                  }`}>
                                    {quotation.status.replace('_', ' ')}
                                  </span>
                                </div>
                              </div>
                              {quotation.status === 'approved' && request.status !== 'accepted' && (
                                <button
                                  onClick={() => handleAcceptQuotation(quotation.id, request.id, quotation.vendor_id)}
                                  className="bg-slate-900 text-white px-4 py-2 rounded-lg font-semibold hover:bg-slate-800 transition text-sm"
                                >
                                  Accept & Confirm
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
            {requests.length === 0 && (
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center">
                <FileText className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-600 text-lg mb-4">No service requests yet</p>
                <button
                  onClick={() => setActiveTab('create')}
                  className="bg-slate-900 text-white px-6 py-3 rounded-lg font-semibold hover:bg-slate-800 transition"
                >
                  Create Your First Request
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'payments' && (
        <div>
          <h2 className="text-3xl font-bold text-slate-900 mb-8">Payments</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <p className="text-sm font-medium text-slate-600 mb-1">Total Amount</p>
              <p className="text-3xl font-bold text-slate-900">₹{(totalDue + totalPaid).toLocaleString()}</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <p className="text-sm font-medium text-green-600 mb-1">Paid</p>
              <p className="text-3xl font-bold text-green-700">₹{totalPaid.toLocaleString()}</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <p className="text-sm font-medium text-red-600 mb-1">Due</p>
              <p className="text-3xl font-bold text-red-700">₹{totalDue.toLocaleString()}</p>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="text-left py-4 px-6 font-semibold text-slate-700">Job</th>
                    <th className="text-left py-4 px-6 font-semibold text-slate-700">Total</th>
                    <th className="text-left py-4 px-6 font-semibold text-slate-700">Paid</th>
                    <th className="text-left py-4 px-6 font-semibold text-slate-700">Due</th>
                    <th className="text-left py-4 px-6 font-semibold text-slate-700">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((payment) => {
                    const job = jobs.find(j => j.id === payment.job_id);
                    return (
                      <tr key={payment.id} className="border-t border-slate-100 hover:bg-slate-50">
                        <td className="py-4 px-6 text-slate-900 font-medium">{job?.job_number || 'N/A'}</td>
                        <td className="py-4 px-6 text-slate-900">₹{payment.total_amount.toLocaleString()}</td>
                        <td className="py-4 px-6 text-green-700 font-semibold">₹{payment.paid_amount.toLocaleString()}</td>
                        <td className="py-4 px-6 text-red-700 font-semibold">₹{payment.due_amount.toLocaleString()}</td>
                        <td className="py-4 px-6">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            payment.payment_status === 'paid' ? 'bg-green-100 text-green-700' :
                            payment.payment_status === 'partial' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-red-100 text-red-700'
                          }`}>
                            {payment.payment_status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {payments.length === 0 && (
              <p className="text-slate-600 text-center py-12">No payment records yet</p>
            )}
          </div>
        </div>
      )}

      {activeTab === 'history' && (
        <div>
          <h2 className="text-3xl font-bold text-slate-900 mb-8">Job History</h2>
          <div className="space-y-4">
            {jobs.filter(j => j.status === 'completed').map((job) => {
              const request = requests.find(r => r.id === job.service_request_id);
              return (
                <div key={job.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900 mb-1">Job #{job.job_number}</h3>
                      <p className="text-slate-600 mb-2">{request?.title}</p>
                      <p className="text-sm text-slate-500">Completed: {job.completed_at ? new Date(job.completed_at).toLocaleDateString() : 'N/A'}</p>
                    </div>
                    <span className="px-4 py-2 rounded-full text-sm font-semibold bg-green-100 text-green-700">
                      Completed
                    </span>
                  </div>
                </div>
              );
            })}
            {jobs.filter(j => j.status === 'completed').length === 0 && (
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center">
                <History className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-600">No completed jobs yet</p>
              </div>
            )}
          </div>
        </div>
      )}
    </Layout>
  );
}
