import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type UserRole = 'super_admin' | 'admin' | 'enterprise' | 'vendor';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  full_name: string;
  phone: string | null;
  status: 'active' | 'inactive';
  created_at: string;
  updated_at: string;
}

export interface Enterprise {
  id: string;
  user_id: string;
  company_name: string;
  address: string;
  location_lat: number | null;
  location_lng: number | null;
  custom_plan_id: string | null;
  status: 'active' | 'inactive';
  created_at: string;
  updated_at: string;
}

export interface Vendor {
  id: string;
  user_id: string;
  company_name: string;
  services_offered: string[];
  status: 'active' | 'inactive';
  created_at: string;
  updated_at: string;
}

export interface ServiceCategory {
  id: string;
  name: string;
  description: string | null;
  status: 'active' | 'inactive';
  created_at: string;
}

export interface ServiceRequest {
  id: string;
  request_number: string;
  enterprise_id: string;
  service_category_id: string;
  title: string;
  description: string;
  location_address: string;
  location_lat: number | null;
  location_lng: number | null;
  status: 'pending' | 'sent_to_vendors' | 'quoted' | 'accepted' | 'in_progress' | 'completed' | 'cancelled';
  attachments: string[];
  created_at: string;
  updated_at: string;
}

export interface Quotation {
  id: string;
  service_request_id: string;
  vendor_id: string;
  quotation_number: string;
  amount: number;
  description: string;
  materials_cost: number;
  labor_cost: number;
  breakdown: Record<string, unknown>;
  status: 'pending' | 'approved' | 'rejected' | 'accepted_by_enterprise';
  site_visited: boolean;
  visited_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Job {
  id: string;
  service_request_id: string;
  quotation_id: string;
  vendor_id: string;
  enterprise_id: string;
  job_number: string;
  status: 'pending' | 'accepted' | 'in_progress' | 'completed' | 'cancelled';
  proof_of_work: string[];
  started_at: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Payment {
  id: string;
  job_id: string;
  enterprise_id: string;
  vendor_id: string;
  total_amount: number;
  paid_amount: number;
  due_amount: number;
  transaction_details: Array<{ date: string; amount: number; method: string; notes?: string }>;
  payment_status: 'pending' | 'partial' | 'paid';
  created_at: string;
  updated_at: string;
}
