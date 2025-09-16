import React, { useState, useEffect } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { 
  TrendingUp, 
  TrendingDown, 
  ShoppingBag, 
  Users, 
  Package, 
  DollarSign,
  Calendar,
  Star,
  Eye,
  BarChart3
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { format, subDays, startOfDay, endOfDay, parseISO } from 'date-fns';
import { vi } from 'date-fns/locale';

interface DashboardStats {
  totalRevenue: number;
  totalOrders: number;
  totalCustomers: number;
  totalProducts: number;
  revenueGrowth: number;
  ordersGrowth: number;
  customersGrowth: number;
  productsGrowth: number;
}

interface RevenueData {
  date: string;
  revenue: number;
  orders: number;
}

interface TopProduct {
  id: number;
  name: string;
  total_sold: number;
  total_revenue: number;
  image_url?: string;
}

interface CategoryData {
  name: string;
  value: number;
  percentage: number;
}

interface OrderStatusData {
  status: string;
  count: number;
  percentage: number;
}

export default function AdvancedAdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('7'); // 7, 30, 90 days
  const [stats, setStats] = useState<DashboardStats>({
    totalRevenue: 0,
    totalOrders: 0,
    totalCustomers: 0,
    totalProducts: 0,
    revenueGrowth: 0,
    ordersGrowth: 0,
    customersGrowth: 0,
    productsGrowth: 0
  });
  const [revenueData, setRevenueData] = useState<RevenueData[]>([]);
  const [topProducts, setTopProducts] = useState<TopProduct[]>([]);
  const [categoryData, setCategoryData] = useState<CategoryData[]>([]);
  const [orderStatusData, setOrderStatusData] = useState<OrderStatusData[]>([]);

  useEffect(() => {
    loadDashboardData();
  }, [timeRange]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        loadStats(),
        loadRevenueData(),
        loadTopProducts(),
        loadCategoryData(),
        loadOrderStatusData()
      ]);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    const days = parseInt(timeRange);
    const currentPeriodStart = startOfDay(subDays(new Date(), days));
    const previousPeriodStart = startOfDay(subDays(new Date(), days * 2));
    const previousPeriodEnd = endOfDay(subDays(new Date(), days + 1));

    // Current period stats
    const [revenueResult, ordersResult, customersResult, productsResult] = await Promise.all([
      // Revenue
      supabase
        .from('orders')
        .select('total_amount')
        .eq('status', 'delivered')
        .gte('created_at', currentPeriodStart.toISOString()),
      
      // Orders
      supabase
        .from('orders')
        .select('id', { count: 'exact' })
        .gte('created_at', currentPeriodStart.toISOString()),
      
      // Customers
      supabase
        .from('users')
        .select('id', { count: 'exact' })
        .gte('created_at', currentPeriodStart.toISOString()),
      
      // Products
      supabase
        .from('products')
        .select('id', { count: 'exact' })
        .eq('status', 'active')
    ]);

    // Previous period for growth calculation
    const [prevRevenueResult, prevOrdersResult, prevCustomersResult] = await Promise.all([
      supabase
        .from('orders')
        .select('total_amount')
        .eq('status', 'delivered')
        .gte('created_at', previousPeriodStart.toISOString())
        .lte('created_at', previousPeriodEnd.toISOString()),
      
      supabase
        .from('orders')
        .select('id', { count: 'exact' })
        .gte('created_at', previousPeriodStart.toISOString())
        .lte('created_at', previousPeriodEnd.toISOString()),
      
      supabase
        .from('users')
        .select('id', { count: 'exact' })
        .gte('created_at', previousPeriodStart.toISOString())
        .lte('created_at', previousPeriodEnd.toISOString())
    ]);

    const currentRevenue = revenueResult.data?.reduce((sum, order) => sum + order.total_amount, 0) || 0;
    const previousRevenue = prevRevenueResult.data?.reduce((sum, order) => sum + order.total_amount, 0) || 0;
    
    const currentOrders = ordersResult.count || 0;
    const previousOrders = prevOrdersResult.count || 0;
    
    const currentCustomers = customersResult.count || 0;
    const previousCustomers = prevCustomersResult.count || 0;

    setStats({
      totalRevenue: currentRevenue,
      totalOrders: currentOrders,
      totalCustomers: customersResult.count || 0, // Total customers ever
      totalProducts: productsResult.count || 0,
      revenueGrowth: previousRevenue > 0 ? ((currentRevenue - previousRevenue) / previousRevenue) * 100 : 0,
      ordersGrowth: previousOrders > 0 ? ((currentOrders - previousOrders) / previousOrders) * 100 : 0,
      customersGrowth: previousCustomers > 0 ? ((currentCustomers - previousCustomers) / previousCustomers) * 100 : 0,
      productsGrowth: 0
    });
  };

  const loadRevenueData = async () => {
    const days = parseInt(timeRange);
    const data: RevenueData[] = [];
    
    for (let i = days - 1; i >= 0; i--) {
      const date = subDays(new Date(), i);
      const dayStart = startOfDay(date);
      const dayEnd = endOfDay(date);
      
      const [revenueResult, ordersResult] = await Promise.all([
        supabase
          .from('orders')
          .select('total_amount')
          .eq('status', 'delivered')
          .gte('created_at', dayStart.toISOString())
          .lte('created_at', dayEnd.toISOString()),
        
        supabase
          .from('orders')
          .select('id', { count: 'exact' })
          .gte('created_at', dayStart.toISOString())
          .lte('created_at', dayEnd.toISOString())
      ]);
      
      const revenue = revenueResult.data?.reduce((sum, order) => sum + order.total_amount, 0) || 0;
      const orders = ordersResult.count || 0;
      
      data.push({
        date: format(date, 'dd/MM', { locale: vi }),
        revenue,
        orders
      });
    }
    
    setRevenueData(data);
  };

  const loadTopProducts = async () => {
    const days = parseInt(timeRange);
    const startDate = startOfDay(subDays(new Date(), days));
    
    const { data, error } = await supabase
      .from('order_items')
      .select(`
        product_id,
        product_name,
        product_image_url,
        quantity,
        price_at_time,
        orders!inner(created_at, status)
      `)
      .gte('orders.created_at', startDate.toISOString())
      .eq('orders.status', 'delivered');
    
    if (error) {
      console.error('Error loading top products:', error);
      return;
    }

    const productMap = new Map<number, TopProduct>();
    
    data?.forEach(item => {
      const existing = productMap.get(item.product_id);
      if (existing) {
        existing.total_sold += item.quantity;
        existing.total_revenue += item.quantity * item.price_at_time;
      } else {
        productMap.set(item.product_id, {
          id: item.product_id,
          name: item.product_name,
          total_sold: item.quantity,
          total_revenue: item.quantity * item.price_at_time,
          image_url: item.product_image_url
        });
      }
    });
    
    const sortedProducts = Array.from(productMap.values())
      .sort((a, b) => b.total_revenue - a.total_revenue)
      .slice(0, 5);
    
    setTopProducts(sortedProducts);
  };

  const loadCategoryData = async () => {
    const { data: categories, error } = await supabase
      .from('categories')
      .select(`
        id,
        name,
        products(id)
      `);
    
    if (error) {
      console.error('Error loading category data:', error);
      return;
    }

    const total = categories?.reduce((sum, cat) => sum + (cat.products?.length || 0), 0) || 0;
    
    const categoryStats = categories?.map(cat => ({
      name: cat.name,
      value: cat.products?.length || 0,
      percentage: total > 0 ? ((cat.products?.length || 0) / total) * 100 : 0
    })) || [];
    
    setCategoryData(categoryStats);
  };

  const loadOrderStatusData = async () => {
    const { data, error } = await supabase
      .from('orders')
      .select('status');
    
    if (error) {
      console.error('Error loading order status data:', error);
      return;
    }

    const statusMap = new Map<string, number>();
    data?.forEach(order => {
      statusMap.set(order.status, (statusMap.get(order.status) || 0) + 1);
    });
    
    const total = data?.length || 0;
    const statusLabels = {
      'pending': 'Chờ xử lý',
      'confirmed': 'Đã xác nhận',
      'shipping': 'Đang giao',
      'delivered': 'Đã giao',
      'cancelled': 'Đã hủy'
    };
    
    const statusStats = Array.from(statusMap.entries()).map(([status, count]) => ({
      status: statusLabels[status as keyof typeof statusLabels] || status,
      count,
      percentage: total > 0 ? (count / total) * 100 : 0
    }));
    
    setOrderStatusData(statusStats);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(price);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('vi-VN').format(num);
  };

  const colors = ['#000000', '#FFD700', '#666666', '#CCCCCC', '#F5F5F5'];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard Analytics</h1>
          <p className="text-gray-600">Tổng quan hoạt động kinh doanh</p>
        </div>
        <div className="flex items-center space-x-2">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-black focus:border-black"
          >
            <option value="7">7 ngày qua</option>
            <option value="30">30 ngày qua</option>
            <option value="90">90 ngày qua</option>
          </select>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Doanh thu</p>
              <p className="text-2xl font-bold text-gray-900">{formatPrice(stats.totalRevenue)}</p>
            </div>
            <div className="bg-green-100 p-3 rounded-lg">
              <DollarSign className="h-6 w-6 text-green-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center">
            {stats.revenueGrowth >= 0 ? (
              <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-500 mr-1" />
            )}
            <span className={`text-sm font-medium ${
              stats.revenueGrowth >= 0 ? 'text-green-600' : 'text-red-600'
            }`}>
              {Math.abs(stats.revenueGrowth).toFixed(1)}%
            </span>
            <span className="text-sm text-gray-500 ml-1">so với kỳ trước</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Đơn hàng</p>
              <p className="text-2xl font-bold text-gray-900">{formatNumber(stats.totalOrders)}</p>
            </div>
            <div className="bg-blue-100 p-3 rounded-lg">
              <ShoppingBag className="h-6 w-6 text-blue-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center">
            {stats.ordersGrowth >= 0 ? (
              <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-500 mr-1" />
            )}
            <span className={`text-sm font-medium ${
              stats.ordersGrowth >= 0 ? 'text-green-600' : 'text-red-600'
            }`}>
              {Math.abs(stats.ordersGrowth).toFixed(1)}%
            </span>
            <span className="text-sm text-gray-500 ml-1">so với kỳ trước</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Khách hàng</p>
              <p className="text-2xl font-bold text-gray-900">{formatNumber(stats.totalCustomers)}</p>
            </div>
            <div className="bg-purple-100 p-3 rounded-lg">
              <Users className="h-6 w-6 text-purple-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center">
            {stats.customersGrowth >= 0 ? (
              <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-500 mr-1" />
            )}
            <span className={`text-sm font-medium ${
              stats.customersGrowth >= 0 ? 'text-green-600' : 'text-red-600'
            }`}>
              {Math.abs(stats.customersGrowth).toFixed(1)}%
            </span>
            <span className="text-sm text-gray-500 ml-1">khách hàng mới</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Sản phẩm</p>
              <p className="text-2xl font-bold text-gray-900">{formatNumber(stats.totalProducts)}</p>
            </div>
            <div className="bg-orange-100 p-3 rounded-lg">
              <Package className="h-6 w-6 text-orange-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center">
            <Eye className="h-4 w-4 text-gray-400 mr-1" />
            <span className="text-sm text-gray-500">sản phẩm đang bán</span>
          </div>
        </div>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Doanh thu theo ngày</h3>
            <BarChart3 className="h-5 w-5 text-gray-500" />
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip 
                formatter={(value: number, name: string) => [
                  name === 'revenue' ? formatPrice(value) : formatNumber(value),
                  name === 'revenue' ? 'Doanh thu' : 'Đơn hàng'
                ]}
                labelStyle={{ color: '#666' }}
              />
              <Area 
                type="monotone" 
                dataKey="revenue" 
                stroke="#000000" 
                fill="#FFD700" 
                fillOpacity={0.3}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Orders Chart */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Đơn hàng theo ngày</h3>
            <TrendingUp className="h-5 w-5 text-gray-500" />
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip 
                formatter={(value: number) => [formatNumber(value), 'Đơn hàng']}
                labelStyle={{ color: '#666' }}
              />
              <Line 
                type="monotone" 
                dataKey="orders" 
                stroke="#000000" 
                strokeWidth={2}
                dot={{ fill: '#FFD700', strokeWidth: 2, r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top Products */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Sản phẩm bán chạy</h3>
          <div className="space-y-4">
            {topProducts.map((product, index) => (
              <div key={product.id} className="flex items-center space-x-3">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 bg-gray-200 rounded-lg overflow-hidden">
                    {product.image_url ? (
                      <img 
                        src={product.image_url} 
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gray-300 flex items-center justify-center">
                        <Package className="h-4 w-4 text-gray-500" />
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{product.name}</p>
                  <p className="text-xs text-gray-500">{formatNumber(product.total_sold)} đã bán</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-900">{formatPrice(product.total_revenue)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Category Distribution */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Phân bố danh mục</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                innerRadius={40}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number) => [formatNumber(value), 'Sản phẩm']} />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-4 space-y-2">
            {categoryData.map((category, index) => (
              <div key={category.name} className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: colors[index % colors.length] }}
                  ></div>
                  <span className="text-sm text-gray-600">{category.name}</span>
                </div>
                <span className="text-sm font-medium text-gray-900">
                  {category.percentage.toFixed(1)}%
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Order Status */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Trạng thái đơn hàng</h3>
          <div className="space-y-4">
            {orderStatusData.map((status, index) => (
              <div key={status.status} className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-600">{status.status}</span>
                  <span className="text-sm font-semibold text-gray-900">{formatNumber(status.count)}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-black h-2 rounded-full transition-all duration-300"
                    style={{ width: `${status.percentage}%` }}
                  ></div>
                </div>
                <div className="text-right">
                  <span className="text-xs text-gray-500">{status.percentage.toFixed(1)}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}