import { createClient } from '@supabase/supabase-js'

const supabaseUrl = "https://rhxeofycvbykexewwqhw.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJoeGVvZnljdmJ5a2V4ZXd3cWh3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc0OTMyODMsImV4cCI6MjA3MzA2OTI4M30.c4xF-Bc2AcX_DIEwnHIvQFmD4GYtK1MNyfyVblcEfs4";

// Create Supabase client instance
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database types
export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  created_at: string;
}

export interface Product {
  id: number;
  name: string;
  description?: string;
  price: number;
  sale_price?: number;
  category_id: number;
  stock_quantity: number;
  image_url?: string;
  is_featured: boolean;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface User {
  id: string;
  email: string;
  full_name: string;
  phone?: string;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

export interface Admin {
  id: string;
  email: string;
  full_name: string;
  role: string;
  is_super_admin: boolean;
  created_at: string;
}

export interface Order {
  id: number;
  user_id: string;
  total_amount: number;
  status: string;
  payment_method: string;
  shipping_address?: any;
  customer_info?: any;
  shipping_fee: number;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  quantity: number;
  price_at_time: number;
  product_name: string;
  product_image_url?: string;
  created_at: string;
}

export interface CartItem {
  id: number;
  user_id: string;
  product_id: number;
  quantity: number;
  created_at: string;
  updated_at: string;
}

export interface Review {
  id: number;
  product_id: number;
  user_id: string;
  rating: number;
  comment?: string;
  created_at: string;
}

export interface ShippingSetting {
  id: number;
  province: string;
  district?: string;
  fee: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}export interface GeneralSetting {
  id: number;
  key: string;
  value: string;
  created_at: string;
  updated_at: string;
}