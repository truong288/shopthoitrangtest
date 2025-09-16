import React, { useState, useEffect, useCallback } from 'react';
import { Search, Eye, Package, Clock, CheckCircle, XCircle, Truck, Filter, Trash2, RotateCw } from 'lucide-react';
import { supabase, Order, OrderItem } from '@/lib/supabase';
import { toast } from 'sonner';
import { vietnamAddressData } from "@/lib/vietnamData";

interface OrderWithItems extends Order {
  order_items: OrderItem[];
  customer_name?: string;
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
  return province ? province.name : code; // Trả về name nếu tìm thấy, nếu không trả về code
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
export default function AdminOrders() {
  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [selectedOrder, setSelectedOrder] = useState<OrderWithItems | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [deletingOrderId, setDeletingOrderId] = useState<number | null>(null);
  const [isMounted, setIsMounted] = useState(true);

  // Cleanup effect để tránh memory leaks
  useEffect(() => {
    setIsMounted(true);
    return () => {
      setIsMounted(false);
    };
  }, []);

  const loadOrders = useCallback(async () => {
    if (!isMounted) return;
    
    try {
      setLoading(true);
      
      let query = supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (selectedStatus) {
        query = query.eq('status', selectedStatus);
      }

      const { data: ordersData, error: ordersError } = await query;
      if (ordersError) throw ordersError;

      if (ordersData && ordersData.length > 0) {
        const ordersWithDetails = await Promise.all(
          ordersData.map(async (order) => {
            // Get order items
            const { data: itemsData, error: itemsError } = await supabase
              .from('order_items')
              .select('*')
              .eq('order_id', order.id)
              .order('created_at', { ascending: true });

            if (itemsError) {
              console.error('Error loading order items for order', order.id, itemsError);
            }

            // Get customer name
            let customerName = 'Khách hàng';
            if (order.customer_info?.fullName) {
              customerName = order.customer_info.fullName;
            } else if (order.user_id) {
              const { data: userData } = await supabase
                .from('users')
                .select('full_name')
                .eq('id', order.user_id)
                .maybeSingle();
              
              if (userData?.full_name) {
                customerName = userData.full_name;
              }
            }

            return {
              ...order,
              order_items: itemsData || [],
              customer_name: customerName
            };
          })
        );

        // Apply search filter
        let filteredOrders = ordersWithDetails;
        if (searchTerm) {
          filteredOrders = ordersWithDetails.filter(order => 
            order.id.toString().includes(searchTerm) ||
            order.customer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            order.customer_info?.email?.toLowerCase().includes(searchTerm.toLowerCase())
          );
        }

        if (isMounted) {
          setOrders(filteredOrders);
        }
      } else if (isMounted) {
        setOrders([]);
      }
    } catch (error) {
      console.error('Error loading orders:', error);
      if (isMounted) {
        toast.error('Không thể tải danh sách đơn hàng');
      }
    } finally {
      if (isMounted) {
        setLoading(false);
      }
    }
  }, [searchTerm, selectedStatus, isMounted]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadOrders();
    }, 300); // Debounce search

    return () => clearTimeout(timer);
  }, [loadOrders]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(price);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusConfig = (status: string) => {
    return statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
  };

  // Hàm hiển thị thông tin địa chỉ đầy đủ
  const renderShippingAddress = (shippingAddress: any) => {
    if (!shippingAddress) return 'Không có thông tin giao hàng';
  
    const { address, province, district, ward } = shippingAddress;
  
    try {
      const fullAddress = getFullAddress(province, district, ward);
      return `${address}, ${fullAddress}`;
    } catch (error) {
      console.error('Error rendering address:', error);
      return `${address}, ${ward}, ${district}, ${province}`;
    }
  };
    
      // Sử dụng hàm getFullAddress để lấy tên đầy đủ
    const getFullAddress = (provinceCode: string, districtCode: string, wardCode: string): string => {
	  const wardName = getWardNameByCode(provinceCode, districtCode, wardCode);
	  const districtName = getDistrictNameByCode(provinceCode, districtCode);
	  const provinceName = getProvinceNameByCode(provinceCode);
  
	  return `${wardName}, ${districtName}, ${provinceName}`;
  };

  const handleViewOrder = (order: OrderWithItems) => {
    setSelectedOrder(order);
    setShowModal(true);
  };

  const handleUpdateStatus = async (orderId: number, newStatus: string) => {
    setUpdatingStatus(true);
    try {
      const { error } = await supabase
        .from('orders')
        .update({
          status: newStatus,
          updated_at: new Date().toISOString()
        })
        .eq('id', orderId);

      if (error) throw error;

      // Update stock if order is being delivered
      if (newStatus === 'delivered' && selectedOrder) {
        try {
          const { error: stockError } = await supabase.functions.invoke('update-product-stock', {
            body: { orderId }
          });
          
          if (stockError) {
            console.error('Error updating stock:', stockError);
            toast.error('Cập nhật trạng thái thành công nhưng không thể cập nhật tồn kho');
          }
        } catch (stockError) {
          console.error('Error calling stock update function:', stockError);
        }
      }

      toast.success('Cập nhật trạng thái đơn hàng thành công!');
      loadOrders();
      setShowModal(false);
    } catch (error) {
      console.error('Error updating order status:', error);
      toast.error('Không thể cập nhật trạng thái đơn hàng');
    } finally {
      setUpdatingStatus(false);
    }
  };

  // Hàm xử lý xóa đơn hàng
  const handleDeleteOrder = async (orderId: number) => {
    if (!confirm('Bạn có chắc chắn muốn xóa đơn hàng này? Hành động này không thể hoàn tác.')) {
      return;
    }

    setDeletingOrderId(orderId);
    try {
      // Xóa các order_items trước (do ràng buộc khóa ngoại)
      const { error: itemsError } = await supabase
        .from('order_items')
        .delete()
        .eq('order_id', orderId);

      if (itemsError) throw itemsError;

      // Sau đó xóa order
      const { error: orderError } = await supabase
        .from('orders')
        .delete()
        .eq('id', orderId);

      if (orderError) throw orderError;

      toast.success('Xóa đơn hàng thành công!');
      // Cập nhật danh sách đơn hàng
      setOrders(orders.filter(order => order.id !== orderId));
    } catch (error) {
      console.error('Error deleting order:', error);
      toast.error('Không thể xóa đơn hàng');
    } finally {
      setDeletingOrderId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Quản lý đơn hàng</h1>
          <p className="text-gray-600">Quản lý tất cả đơn hàng trong hệ thống</p>
        </div>
        <button
          onClick={loadOrders}
          disabled={loading}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors flex items-center disabled:opacity-50"
        >
          <RotateCw size={16} className="mr-2" />
          Làm mới
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Tìm kiếm theo mã đơn hàng, tên khách hàng..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-black focus:border-black"
            />
          </div>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-black focus:border-black"
          >
            <option value="">Tất cả trạng thái</option>
            {Object.entries(statusConfig).map(([status, config]) => (
              <option key={status} value={status}>
                {config.label}
              </option>
            ))}
          </select>
          <button
            onClick={() => {
              setSearchTerm('');
              setSelectedStatus('');
            }}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors flex items-center justify-center"
          >
            <Filter size={16} className="mr-2" />
            Xóa bộ lọc
          </button>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Mã đơn hàng
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Khách hàng
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tổng tiền
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Trạng thái
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ngày đặt
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {orders.map((order) => {
                  const statusConf = getStatusConfig(order.status);
                  const StatusIcon = statusConf.icon;
                  
                  return (
                    <tr key={order.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <Package className="h-5 w-5 text-gray-400 mr-2" />
                          <span className="text-sm font-medium text-gray-900">#{order.id}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {order.customer_name}
                          </div>
                          <div className="text-sm text-gray-500">
                            {order.customer_info?.email || 'Email không xác định'}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-medium text-gray-900">
                          {formatPrice(order.total_amount)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${statusConf.color}`}>
                          <StatusIcon className="h-3 w-3 mr-1" />
                          {statusConf.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatDate(order.created_at)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end space-x-2">
                          <button
                            onClick={() => handleViewOrder(order)}
                            className="text-blue-600 hover:text-blue-900 flex items-center"
                          >
                            <Eye size={16} className="mr-1" />
                            Xem
                          </button>
                          <button
                            onClick={() => handleDeleteOrder(order.id)}
                            disabled={deletingOrderId === order.id}
                            className="text-red-600 hover:text-red-900 flex items-center disabled:opacity-50"
                          >
                            {deletingOrderId === order.id ? (
                              <>
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600 mr-1"></div>
                                Đang xóa...
                              </>
                            ) : (
                              <>
                                <Trash2 size={16} className="mr-1" />
                                Xóa
                              </>
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {!loading && orders.length === 0 && (
          <div className="text-center py-12">
            <Package className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">Không tìm thấy đơn hàng nào</p>
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      {showModal && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-xl font-semibold">Chi tiết đơn hàng #{selectedOrder.id}</h2>
                  <p className="text-gray-500">Đặt hàng: {formatDate(selectedOrder.created_at)}</p>
                </div>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  &times;
                </button>
              </div>
            </div>
            
            <div className="p-6 space-y-6">
              {/* Customer Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-medium mb-3">Thông tin khách hàng</h3>
                  <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                    <div><strong>Họ tên:</strong> {selectedOrder.customer_name}</div>
                    <div><strong>Email:</strong> {selectedOrder.customer_info?.email || 'Không có'}</div>
                    <div><strong>SĐT:</strong> {selectedOrder.customer_info?.phone || 'Không có'}</div>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-medium mb-3">Thông tin giao hàng</h3>
                  <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                    {selectedOrder.shipping_address ? (
                      <>
                        <div>
                          <strong>Phường/Xã:</strong>{" "}
                          {getWardNameByCode(
                            selectedOrder.shipping_address.province,
                            selectedOrder.shipping_address.district,
                            selectedOrder.shipping_address.ward
                          )}
                        </div>
                        <div>
                          <strong>Quận/Huyện:</strong>{" "}
                          {getDistrictNameByCode(
                            selectedOrder.shipping_address.province,
                            selectedOrder.shipping_address.district
                          )}
                        </div>
                        <div>
                          <strong>Tỉnh/TP:</strong>{" "}
                          {getProvinceNameByCode(selectedOrder.shipping_address.province)}
                        </div>
                        <div><strong>Địa chỉ chi tiết:</strong> {selectedOrder.shipping_address.address}</div>
                        <div><strong>Phí ship:</strong> {formatPrice(selectedOrder.shipping_fee)}</div>
                        <div><strong>Phương thức TT:</strong> {selectedOrder.payment_method === 'cod' ? 'COD' : 'Chuyển khoản'}</div>
                      </>
                    ) : (
                      <div>Không có thông tin giao hàng</div>
                    )}
                  </div>
                </div>
              </div>

              {/* Order Items */}
              <div>
                <h3 className="text-lg font-medium mb-3">Sản phẩm</h3>
                <div className="space-y-3">
                  {selectedOrder.order_items.map((item) => (
                    <div key={item.id} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
                      <div className="w-16 h-16 bg-gray-200 rounded-lg overflow-hidden">
                        {item.product_image_url ? (
                          <img
                            src={item.product_image_url}
                            alt={item.product_name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-gray-200"></div>
                        )}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium">{item.product_name}</h4>
                        <p className="text-sm text-gray-500">
                          {formatPrice(item.price_at_time)} x {item.quantity}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{formatPrice(item.price_at_time * item.quantity)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Order Summary */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Tạm tính:</span>
                    <span>{formatPrice(selectedOrder.total_amount - selectedOrder.shipping_fee)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Phí vận chuyển:</span>
                    <span>{formatPrice(selectedOrder.shipping_fee)}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold border-t pt-2">
                    <span>Tổng cộng:</span>
                    <span>{formatPrice(selectedOrder.total_amount)}</span>
                  </div>
                </div>
              </div>

              {/* Notes */}
              {selectedOrder.notes && (
                <div>
                  <h3 className="text-lg font-medium mb-2">Ghi chú</h3>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p>{selectedOrder.notes}</p>
                  </div>
                </div>
              )}

              {/* Update Status */}
              <div>
                <h3 className="text-lg font-medium mb-3">Cập nhật trạng thái</h3>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(statusConfig).map(([status, config]) => {
                    const StatusIcon = config.icon;
                    const isDisabled = status === selectedOrder.status;
                    
                    return (
                      <button
                        key={status}
                        onClick={() => handleUpdateStatus(selectedOrder.id, status)}
                        disabled={isDisabled || updatingStatus}
                        className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                          isDisabled
                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                            : 'bg-white border border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        <StatusIcon className="h-4 w-4 mr-2" />
                        {config.label}
                      </button>
                    );
                  })}
                </div>
                {updatingStatus && (
                  <p className="text-sm text-gray-500 mt-2">Đang cập nhật...</p>
                )}
              </div>

              {/* Delete Order Button in Modal */}
              <div className="pt-4 border-t border-gray-200">
                <button
                  onClick={() => {
                    setShowModal(false);
                    handleDeleteOrder(selectedOrder.id);
                  }}
                  disabled={deletingOrderId === selectedOrder.id}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors flex items-center disabled:opacity-50"
                >
                  <Trash2 size={16} className="mr-2" />
                  {deletingOrderId === selectedOrder.id ? 'Đang xóa...' : 'Xóa đơn hàng'}
                </button>
                <p className="text-sm text-gray-500 mt-2">
                  Lưu ý: Hành động này sẽ xóa vĩnh viễn đơn hàng và không thể hoàn tác.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}