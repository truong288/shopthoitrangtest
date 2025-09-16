import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { CheckCircle, Package, ArrowLeft } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

export default function PaymentSuccessPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [orderInfo, setOrderInfo] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const paymentIntent = searchParams.get('payment_intent');
  const paymentIntentClientSecret = searchParams.get('payment_intent_client_secret');
  const redirectStatus = searchParams.get('redirect_status');

  useEffect(() => {
    const fetchOrderInfo = async () => {
      if (!paymentIntent) {
        toast.error('Không tìm thấy thông tin thanh toán');
        setLoading(false);
        return;
      }

      try {
        // Tìm order dựa trên payment intent ID
        const { data, error } = await supabase
          .from('orders')
          .select('*')
          .eq('stripe_payment_intent_id', paymentIntent)
          .single();

        if (error) {
          console.error('Error fetching order:', error);
          toast.error('Không tìm thấy thông tin đơn hàng');
        } else {
          setOrderInfo(data);
          
          // Nếu thanh toán thành công và trạng thái đơn hàng vẫn là pending, cập nhật thành confirmed
          if (redirectStatus === 'succeeded' && data.status === 'pending') {
            const { error: updateError } = await supabase
              .from('orders')
              .update({ 
                status: 'confirmed',
                updated_at: new Date().toISOString()
              })
              .eq('id', data.id);

            if (updateError) {
              console.error('Error updating order status:', updateError);
            } else {
              setOrderInfo(prev => ({ ...prev, status: 'confirmed' }));
            }
          }
        }
      } catch (error) {
        console.error('Error:', error);
        toast.error('Có lỗi xảy ra khi tải thông tin đơn hàng');
      } finally {
        setLoading(false);
      }
    };

    fetchOrderInfo();
  }, [paymentIntent, redirectStatus]);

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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-black mx-auto mb-4"></div>
          <p className="text-gray-600">Đang tải thông tin thanh toán...</p>
        </div>
      </div>
    );
  }

  if (redirectStatus !== 'succeeded') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-6 text-center">
          <div className="text-red-500 mb-4">
            <Package className="h-16 w-16 mx-auto" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Thanh toán không thành công</h1>
          <p className="text-gray-600 mb-6">
            Có lỗi xảy ra trong quá trình thanh toán. Vui lòng thử lại.
          </p>
          <div className="space-y-3">
            <button
              onClick={() => navigate('/gio-hang')}
              className="w-full bg-black text-white py-2 px-4 rounded-md hover:bg-gray-800 transition-colors"
            >
              Quay lại giỏ hàng
            </button>
            <button
              onClick={() => navigate('/')}
              className="w-full border border-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-50 transition-colors flex items-center justify-center"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Về trang chủ
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-2xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {/* Header */}
          <div className="bg-green-50 px-6 py-8 text-center border-b">
            <div className="text-green-500 mb-4">
              <CheckCircle className="h-20 w-20 mx-auto" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Thanh toán thành công!
            </h1>
            <p className="text-gray-600">
              Cảm ơn bạn đã mua hàng. Đơn hàng của bạn đã được xác nhận.
            </p>
          </div>

          {/* Order Info */}
          {orderInfo && (
            <div className="px-6 py-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Thông tin đơn hàng</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Mã đơn hàng:</span>
                      <span className="font-mono font-semibold">#{orderInfo.id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Ngày đặt:</span>
                      <span>{formatDate(orderInfo.created_at)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Trạng thái:</span>
                      <span className="inline-block px-2 py-1 text-xs font-semibold text-green-800 bg-green-100 rounded-full">
                        Đã xác nhận
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Tổng tiền:</span>
                      <span className="font-bold text-lg text-green-600">
                        {formatPrice(orderInfo.total_amount)}
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Thông tin giao hàng</h3>
                  {orderInfo.customer_info && (
                    <div className="space-y-2 text-sm">
                      <div>
                        <span className="text-gray-600">Người nhận:</span>
                        <p className="font-medium">{orderInfo.customer_info.fullName}</p>
                      </div>
                      <div>
                        <span className="text-gray-600">Số điện thoại:</span>
                        <p>{orderInfo.customer_info.phone}</p>
                      </div>
                      <div>
                        <span className="text-gray-600">Email:</span>
                        <p>{orderInfo.customer_info.email}</p>
                      </div>
                      {orderInfo.shipping_address && (
                        <div>
                          <span className="text-gray-600">Địa chỉ:</span>
                          <p>
                            {orderInfo.shipping_address.address}, {orderInfo.shipping_address.ward}, {orderInfo.shipping_address.district}, {orderInfo.shipping_address.province}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Next Steps */}
              <div className="border-t pt-6">
                <h3 className="font-semibold text-gray-900 mb-3">Bước tiếp theo</h3>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <Package className="h-5 w-5 text-blue-600 mt-0.5" />
                    <div>
                      <p className="font-medium text-blue-900">Đơn hàng đang được xử lý</p>
                      <p className="text-sm text-blue-700 mt-1">
                        Chúng tôi sẽ chuẩn bị và giao hàng trong vòng 1-2 ngày làm việc. 
                        Bạn sẽ nhận được email thông báo khi đơn hàng được giao.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 mt-8">
                <button
                  onClick={() => navigate('/lich-su-don-hang')}
                  className="flex-1 bg-black text-white py-3 px-6 rounded-md font-semibold hover:bg-gray-800 transition-colors"
                >
                  Xem lịch sử đơn hàng
                </button>
                <button
                  onClick={() => navigate('/')}
                  className="flex-1 border border-gray-300 text-gray-700 py-3 px-6 rounded-md font-semibold hover:bg-gray-50 transition-colors flex items-center justify-center"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Tiếp tục mua sắm
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
