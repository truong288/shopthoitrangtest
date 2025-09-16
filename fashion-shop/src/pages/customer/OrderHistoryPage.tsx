import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Package, Eye, ArrowLeft, Clock, CheckCircle, XCircle, Truck, Edit, Trash2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase, Order, OrderItem } from '@/lib/supabase';
import { toast } from 'sonner';
import { vietnamAddressData } from "@/lib/vietnamData";

interface OrderWithItems extends Order {
  order_items: OrderItem[];
}

interface AddressFormData {
  address: string;
  province: string;
  district: string;
  ward: string;
}

const statusConfig = {
  pending: { label: 'Đang xử lý', color: 'text-yellow-600 bg-yellow-100', icon: Clock },
  confirmed: { label: 'Đã xác nhận', color: 'text-blue-600 bg-blue-100', icon: CheckCircle },
  shipping: { label: 'Đang giao hàng', color: 'text-purple-600 bg-purple-100', icon: Truck },
  delivered: { label: 'Đã giao hàng', color: 'text-green-600 bg-green-100', icon: CheckCircle },
  cancelled: { label: 'Đã hủy', color: 'text-red-600 bg-red-100', icon: XCircle }
};

// Hàm helper để lấy tên địa chỉ
const getProvinceNameByCode = (code: string): string => {
  if (!code) return 'Không xác định';
  const province = vietnamAddressData.find(p => p.code === code);
  return province ? province.name : code;
};

const getDistrictNameByCode = (provinceCode: string, districtCode: string): string => {
  if (!provinceCode || !districtCode) return 'Không xác định';
  const province = vietnamAddressData.find(p => p.code === provinceCode);
  if (!province || !province.districts) return districtCode;
  const district = province.districts.find(d => d.code === districtCode);
  return district ? district.name : districtCode;
};

const getWardNameByCode = (provinceCode: string, districtCode: string, wardCode: string): string => {
  if (!provinceCode || !districtCode || !wardCode) return 'Không xác định';
  const province = vietnamAddressData.find(p => p.code === provinceCode);
  if (!province || !province.districts) return wardCode;
  const district = province.districts.find(d => d.code === districtCode);
  if (!district || !district.wards) return wardCode;
  const ward = district.wards.find(w => w.code === wardCode);
  return ward ? ward.name : wardCode;
};

const getFullAddress = (provinceCode: string, districtCode: string, wardCode: string): string => {
  const wardName = getWardNameByCode(provinceCode, districtCode, wardCode);
  const districtName = getDistrictNameByCode(provinceCode, districtCode);
  const provinceName = getProvinceNameByCode(provinceCode);
  return `${wardName}, ${districtName}, ${provinceName}`;
};

export default function OrderHistoryPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [editingOrderId, setEditingOrderId] = useState<string | null>(null);
  const [addressForm, setAddressForm] = useState<AddressFormData>({
    address: '',
    province: '',
    district: '',
    ward: ''
  });
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [orderToDelete, setOrderToDelete] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      loadOrders();
    }
  }, [user]);

  const loadOrders = async () => {
    try {
      setLoading(true);
      
      // Load orders
      const { data: ordersData, error: ordersError } = await supabase
        .from('orders')
        .select('*')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false });

      if (ordersError) throw ordersError;

      if (ordersData && ordersData.length > 0) {
        // Load order items for each order
        const ordersWithItems = await Promise.all(
          ordersData.map(async (order) => {
            const { data: itemsData, error: itemsError } = await supabase
              .from('order_items')
              .select('*')
              .eq('order_id', order.id)
              .order('created_at', { ascending: true });

            if (itemsError) {
              console.error('Error loading order items for order', order.id, itemsError);
              return { ...order, order_items: [] };
            }

            return { ...order, order_items: itemsData || [] };
          })
        );

        setOrders(ordersWithItems);
      } else {
        setOrders([]);
      }
    } catch (error) {
      console.error('Error loading orders:', error);
      toast.error('Không thể tải lịch sử đơn hàng');
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(price);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const filteredOrders = selectedStatus === 'all' 
    ? orders 
    : orders.filter(order => order.status === selectedStatus);

  const getStatusConfig = (status: string) => {
    return statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
  };

  const canEditOrder = (order: Order) => {
    return order.status === 'pending';
  };

  const canDeleteOrder = (order: Order) => {
    return order.status === 'pending';
  };

  const handleEditAddress = (order: Order) => {
    if (!order.shipping_address) return;
    
    setEditingOrderId(order.id);
    setAddressForm({
      address: order.shipping_address.address || '',
      province: order.shipping_address.province || '',
      district: order.shipping_address.district || '',
      ward: order.shipping_address.ward || ''
    });
    setShowEditModal(true);
  };

  const handleSaveAddress = async () => {
    if (!editingOrderId) return;

    try {
      const { error } = await supabase
        .from('orders')
        .update({
          shipping_address: {
            ...orders.find(o => o.id === editingOrderId)?.shipping_address,
            ...addressForm
          },
          updated_at: new Date().toISOString()
        })
        .eq('id', editingOrderId);

      if (error) throw error;

      toast.success('Cập nhật địa chỉ thành công');
      setShowEditModal(false);
      setEditingOrderId(null);
      loadOrders(); // Reload orders to reflect changes
    } catch (error) {
      console.error('Error updating address:', error);
      toast.error('Không thể cập nhật địa chỉ');
    }
  };

  const handleDeleteOrder = async () => {
    if (!orderToDelete) return;

    try {
      const { error } = await supabase
        .from('orders')
        .update({
          status: 'cancelled',
          updated_at: new Date().toISOString()
        })
        .eq('id', orderToDelete);

      if (error) throw error;

      toast.success('Đã hủy đơn hàng thành công');
      setShowDeleteConfirm(false);
      setOrderToDelete(null);
      loadOrders(); // Reload orders to reflect changes
    } catch (error) {
      console.error('Error cancelling order:', error);
      toast.error('Không thể hủy đơn hàng');
    }
  };

  const confirmDeleteOrder = (orderId: string) => {
    setOrderToDelete(orderId);
    setShowDeleteConfirm(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Lịch sử đơn hàng</h1>
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft size={20} className="mr-2" />
          Quay lại
        </button>
      </div>

      {/* Status Filter */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4 mb-6">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedStatus('all')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              selectedStatus === 'all'
                ? 'bg-black text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Tất cả
          </button>
          {Object.entries(statusConfig).map(([status, config]) => (
            <button
              key={status}
              onClick={() => setSelectedStatus(status)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                selectedStatus === status
                  ? 'bg-black text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {config.label}
            </button>
          ))}
        </div>
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="text-center py-16">
          <Package className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            {selectedStatus === 'all' ? 'Chưa có đơn hàng nào' : `Không có đơn hàng ${getStatusConfig(selectedStatus).label.toLowerCase()}`}
          </h2>
          <p className="text-gray-600 mb-6">
            Hãy khám phá các sản phẩm tuyệt vời và đặt hàng ngay hôm nay!
          </p>
          <Link
            to="/san-pham"
            className="inline-flex items-center bg-black text-white px-6 py-3 rounded-md font-medium hover:bg-gray-800 transition-colors"
          >
            Khám phá sản phẩm
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredOrders.map((order) => {
            const statusConf = getStatusConfig(order.status);
            const StatusIcon = statusConf.icon;
            
            return (
              <div key={order.id} className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
                {/* Order Header */}
                <div className="p-6 border-b border-gray-100">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                    <div className="flex items-center space-x-4 mb-4 md:mb-0">
                      <div className="bg-gray-100 rounded-full p-2">
                        <Package className="h-5 w-5 text-gray-600" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          Đơn hàng #{order.id}
                        </h3>
                        <p className="text-sm text-gray-500">
                          Đặt hàng: {formatDate(order.created_at)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${statusConf.color}`}>
                        <StatusIcon className="h-3 w-3 mr-1" />
                        {statusConf.label}
                      </span>
                      <span className="text-lg font-bold text-gray-900">
                        {formatPrice(order.total_amount)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Order Items */}
                <div className="p-6">
                  <div className="space-y-4">
                    {order.order_items.map((item) => (
                      <div key={item.id} className="flex items-center space-x-4">
                        <div className="w-16 h-16 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
                          {item.product_image_url ? (
                            <img
                              src={item.product_image_url}
                              alt={item.product_name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gray-200">
                              <Package className="h-6 w-6 text-gray-400" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900">{item.product_name}</h4>
                          <p className="text-sm text-gray-500">
                            Số lượng: {item.quantity} × {formatPrice(item.price_at_time)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-gray-900">
                            {formatPrice(item.price_at_time * item.quantity)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Order Summary */}
                  <div className="mt-6 pt-4 border-t border-gray-100">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-gray-600">Tạm tính:</span>
                      <span className="font-medium">
                        {formatPrice(order.total_amount - order.shipping_fee)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-gray-600">Phí vận chuyển:</span>
                      <span className="font-medium">
                        {order.shipping_fee > 0 ? formatPrice(order.shipping_fee) : 'Miễn phí'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-lg font-bold">
                      <span>Tổng cộng:</span>
                      <span>{formatPrice(order.total_amount)}</span>
                    </div>
                  </div>

                  {/* Payment Method and Shipping Address */}
                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-gray-600">Phương thức thanh toán:</span>
                      <span className="font-medium">
                        {order.payment_method === 'cod' ? 'Thanh toán khi nhận hàng' : 'Chuyển khoản'}
                      </span>
                    </div>
                    {order.shipping_address && (
                      <div className="mt-3">
                        <div className="flex justify-between items-start">
                          <span className="text-gray-600">Giao đến:</span>
                          {canEditOrder(order) && (
                            <button 
                              onClick={() => handleEditAddress(order)}
                              className="text-blue-600 hover:text-blue-800 text-sm flex items-center"
                            >
                              <Edit className="h-3 w-3 mr-1" />
                              Sửa
                            </button>
                          )}
                        </div>
                        <p className="text-sm text-gray-900 mt-1">
                          {order.shipping_address.address}, {" "}
                          {getFullAddress(
                            order.shipping_address.province,
                            order.shipping_address.district,
                            order.shipping_address.ward
                          )}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-6 flex flex-col sm:flex-row gap-3">
                    <button 
                      onClick={() => navigate(`/don-hang/${order.id}`)}
                      className="flex items-center justify-center px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors"
                    >
                      <Eye className="h-4 w-4 mr-2" />
                      Xem chi tiết
                    </button>
                    
                    {canDeleteOrder(order) && (
                      <button 
                        onClick={() => confirmDeleteOrder(order.id)}
                        className="flex items-center justify-center px-4 py-2 bg-red-100 text-red-700 rounded-md hover:bg-red-200 transition-colors"
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Hủy đơn hàng
                      </button>
                    )}
                    
                    {order.status === 'delivered' && (
                      <button className="flex items-center justify-center px-4 py-2 bg-black text-white rounded-md hover:bg-gray-800 transition-colors">
                        Mua lại
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Edit Address Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg w-full max-w-md p-6">
            <h3 className="text-lg font-semibold mb-4">Sửa địa chỉ giao hàng</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Địa chỉ cụ thể</label>
                <input
                  type="text"
                  value={addressForm.address}
                  onChange={(e) => setAddressForm({...addressForm, address: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Số nhà, tên đường"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tỉnh/Thành phố</label>
                <select
                  value={addressForm.province}
                  onChange={(e) => setAddressForm({...addressForm, province: e.target.value, district: '', ward: ''})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Chọn tỉnh/thành phố</option>
                  {vietnamAddressData.map(province => (
                    <option key={province.code} value={province.code}>
                      {province.name}
                    </option>
                  ))}
                </select>
              </div>
              
              {addressForm.province && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Quận/Huyện</label>
                  <select
                    value={addressForm.district}
                    onChange={(e) => setAddressForm({...addressForm, district: e.target.value, ward: ''})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Chọn quận/huyện</option>
                    {vietnamAddressData
                      .find(p => p.code === addressForm.province)
                      ?.districts?.map(district => (
                        <option key={district.code} value={district.code}>
                          {district.name}
                        </option>
                      ))}
                  </select>
                </div>
              )}
              
              {addressForm.district && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phường/Xã</label>
                  <select
                    value={addressForm.ward}
                    onChange={(e) => setAddressForm({...addressForm, ward: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Chọn phường/xã</option>
                    {vietnamAddressData
                      .find(p => p.code === addressForm.province)
                      ?.districts?.find(d => d.code === addressForm.district)
                      ?.wards?.map(ward => (
                        <option key={ward.code} value={ward.code}>
                          {ward.name}
                        </option>
                      ))}
                  </select>
                </div>
              )}
            </div>
            
            <div className="mt-6 flex justify-end space-x-3">
              <button
                onClick={() => setShowEditModal(false)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Hủy
              </button>
              <button
                onClick={handleSaveAddress}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Lưu thay đổi
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg w-full max-w-md p-6">
            <h3 className="text-lg font-semibold mb-4">Xác nhận hủy đơn hàng</h3>
            <p className="text-gray-600 mb-6">Bạn có chắc chắn muốn hủy đơn hàng này? Hành động này không thể hoàn tác.</p>
            
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Hủy
              </button>
              <button
                onClick={handleDeleteOrder}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
              >
                Xác nhận hủy
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}