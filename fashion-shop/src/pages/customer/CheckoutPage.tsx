import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CreditCard, Truck, Copy, Loader } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import AddressSelector from '@/components/AddressSelector';
import StripePaymentWrapper from '@/components/StripePaymentForm';

interface CustomerInfo {
  fullName: string;
  phone: string;
  email: string;
  province: string;
  district: string;
  ward: string;
  address: string;
  notes: string;
}

export default function CheckoutPage() {
  const { cartItems, totalAmount, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [customerInfo, setCustomerInfo] = useState<CustomerInfo>({
    fullName: '',
    phone: '',
    email: user?.email || '',
    province: '',
    district: '',
    ward: '',
    address: '',
    notes: ''
  });
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [shippingFee, setShippingFee] = useState(0);
  const [freeShippingThreshold, setFreeShippingThreshold] = useState(6000000);
  const [submitting, setSubmitting] = useState(false);
  
  // Stripe states
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [stripeOrderId, setStripeOrderId] = useState<number | null>(null);
  const [creatingPaymentIntent, setCreatingPaymentIntent] = useState(false);

  const actualShippingFee = totalAmount >= freeShippingThreshold ? 0 : shippingFee;
  const actualTotal = totalAmount + actualShippingFee;

  // Load user profile data
  useEffect(() => {
    if (user) {
      loadUserProfile();
    }
  }, [user]);

  // Calculate shipping fee when province/district or total amount changes
  useEffect(() => {
	  if (customerInfo.province && customerInfo.district) {
		calculateShippingFee();
	  }
	}, [customerInfo.province, customerInfo.district, totalAmount]);

  useEffect(() => {
	  const loadFreeShippingThreshold = async () => {
		try {
		  const { data: generalSettings, error: settingsError } = await supabase
			.from('general_settings')
			.select('free_shipping_threshold')
			.order('updated_at', { ascending: false })
			.limit(1)
			.single();

		  if (!settingsError && generalSettings) {
			setFreeShippingThreshold(generalSettings.free_shipping_threshold);
		  }
		} catch (error) {
		  console.error('Error loading free shipping threshold:', error);
		}
	  };

	  loadFreeShippingThreshold();
	}, []);
  // Redirect if cart is empty
  useEffect(() => {
    if (cartItems.length === 0) {
      navigate('/gio-hang');
    }
  }, [cartItems, navigate]);

  const loadUserProfile = async () => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', user!.id)
        .maybeSingle();

      if (error) throw error;
      
      if (data) {
        setCustomerInfo(prev => ({
          ...prev,
          fullName: data.full_name || '',
          phone: data.phone || '',
          email: data.email || ''
        }));
      }
    } catch (error) {
      console.error('Error loading user profile:', error);
    }
  };

  const calculateShippingFee = async () => {
	  try {
		// Lấy ngưỡng miễn phí vận chuyển
		const { data: generalSettings, error: settingsError } = await supabase
		  .from('general_settings')
		  .select('free_shipping_threshold')
		  .order('updated_at', { ascending: false })
		  .limit(1)
		  .single();

		let currentFreeShippingThreshold = freeShippingThreshold;
		
		if (!settingsError && generalSettings) {
		  currentFreeShippingThreshold = generalSettings.free_shipping_threshold;
		  setFreeShippingThreshold(currentFreeShippingThreshold);
		}

		// Kiểm tra nếu đơn hàng đạt ngưỡng miễn phí
		if (totalAmount >= currentFreeShippingThreshold) {
		  setShippingFee(0);
		  return;
		}

		// Nếu không đạt ngưỡng, tính phí theo khu vực
		if (customerInfo.province) {
		  // Tìm phí vận chuyển cho quận cụ thể (chuẩn hóa chuỗi)
		  if (customerInfo.district) {
			const { data: districtData, error: districtError } = await supabase
			  .from('shipping_settings')
			  .select('fee')
			  .eq('province', customerInfo.province.trim())
			  .eq('district', customerInfo.district.trim())
			  .eq('is_active', true)
			  .single();

			if (!districtError && districtData) {
			  setShippingFee(districtData.fee);
			  return;
			}
		  }

		  // Nếu không tìm thấy cho quận, tìm cho toàn tỉnh
		  const { data: provinceData, error: provinceError } = await supabase
			.from('shipping_settings')
			.select('fee')
			.eq('province', customerInfo.province.trim())
			.is('district', null)
			.eq('is_active', true)
			.single();

		  if (!provinceError && provinceData) {
			setShippingFee(provinceData.fee);
			return;
		  }
		}

		// Nếu không tìm thấy, tìm phí cho khu vực "Khác"
		const { data: otherData, error: otherError } = await supabase
		  .from('shipping_settings')
		  .select('fee')
		  .ilike('province', '%Khác%') // Dùng ilike để tìm không phân biệt hoa thường
		  .eq('is_active', true)
		  .single();

		if (!otherError && otherData) {
		  setShippingFee(otherData.fee);
		  return;
		}

		// Phí mặc định
		setShippingFee(100000);

	  } catch (error) {
		console.error('Error calculating shipping fee:', error);
		setShippingFee(100000);
	  }
	};

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(price);
  };
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setCustomerInfo(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      toast.success('Đã sao chép vào clipboard');
    }).catch(() => {
      toast.error('Không thể sao chép');
    });
  };

  const validateForm = () => {
    const required = ['fullName', 'phone', 'email', 'province', 'district', 'ward', 'address'];
    const missing = required.filter(field => !customerInfo[field as keyof CustomerInfo]);
    
    if (missing.length > 0) {
      toast.error('Vui lòng điền đầy đủ thông tin bắt buộc');
      return false;
    }

    // Validate phone number
    const phoneRegex = /^[0-9]{10,11}$/;
    if (!phoneRegex.test(customerInfo.phone)) {
      toast.error('Số điện thoại không hợp lệ');
      return false;
    }

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(customerInfo.email)) {
      toast.error('Email không hợp lệ');
      return false;
    }

    return true;
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    if (paymentMethod === 'stripe') {
      await handleStripePayment();
    } else {
      await handleTraditionalOrder();
    }
  };
  
  const handleStripePayment = async () => {
    setCreatingPaymentIntent(true);
    try {
      const { data, error } = await supabase.functions.invoke('stripe-payment-intent', {
        body: {
          amount: actualTotal,
          currency: 'vnd',
          cartItems: cartItems,
          customerEmail: customerInfo.email,
          shippingAddress: {
            province: customerInfo.province,
            district: customerInfo.district,
            ward: customerInfo.ward,
            address: customerInfo.address,
            shipping_fee: actualShippingFee,
            notes: customerInfo.notes
          }
        }
      });
      
      if (error) {
        throw error;
      }
      
      if (data?.data?.clientSecret) {
        setClientSecret(data.data.clientSecret);
        setStripeOrderId(data.data.orderId);
      } else {
        throw new Error('Không nhận được client secret từ Stripe');
      }
    } catch (error: any) {
      console.error('Error creating payment intent:', error);
      toast.error(error.message || 'Không thể tạo thanh toán');
    } finally {
      setCreatingPaymentIntent(false);
    }
  };
  
  const handleStripeSuccess = async (paymentIntentId: string) => {
    try {
      // Update order status to confirmed
      if (stripeOrderId) {
        const { error } = await supabase
          .from('orders')
          .update({
            status: 'confirmed',
            updated_at: new Date().toISOString()
          })
          .eq('id', stripeOrderId);
        
        if (error) {
          console.error('Error updating order status:', error);
        }
        
        // Update product stock
        for (const item of cartItems) {
          const { error: stockError } = await supabase
            .from('products')
            .update({
              stock_quantity: Math.max(0, item.stock_quantity - item.quantity),
              updated_at: new Date().toISOString()
            })
            .eq('id', item.id);

          if (stockError) {
            console.error('Error updating stock for product', item.id, stockError);
          }
        }
      }
      
      // Clear cart
      clearCart();
      
      toast.success('Thanh toán thành công!');
      navigate('/lich-su-don-hang');
    } catch (error) {
      console.error('Error handling payment success:', error);
      toast.error('Thanh toán thành công nhưng có lỗi xảy ra');
    }
  };
  
  const handleStripeError = (error: string) => {
    toast.error(error);
    // Reset stripe states to allow retry
    setClientSecret(null);
    setStripeOrderId(null);
  };
  
  const handleTraditionalOrder = async () => {
    setSubmitting(true);
    try {
      // Create order
      const orderData = {
        user_id: user!.id,
        total_amount: totalAmount + shippingFee,
        status: 'pending',
        payment_method: paymentMethod,
        shipping_address: {
          province: customerInfo.province,
          district: customerInfo.district,
          ward: customerInfo.ward,
          address: customerInfo.address
        },
        customer_info: {
          fullName: customerInfo.fullName,
          phone: customerInfo.phone,
          email: customerInfo.email
        },
        shipping_fee: shippingFee,
        notes: customerInfo.notes,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert(orderData)
        .select()
        .single();

      if (orderError) throw orderError;

      // Create order items
      const orderItems = cartItems.map(item => ({
        order_id: order.id,
        product_id: item.id,
        quantity: item.quantity,
        price_at_time: item.sale_price || item.price,
        product_name: item.name,
        product_image_url: item.image_url,
        created_at: new Date().toISOString()
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems);

      if (itemsError) throw itemsError;

      // Update product stock
      for (const item of cartItems) {
        const { error: stockError } = await supabase
          .from('products')
          .update({
            stock_quantity: Math.max(0, item.stock_quantity - item.quantity),
            updated_at: new Date().toISOString()
          })
          .eq('id', item.id);

        if (stockError) {
          console.error('Error updating stock for product', item.id, stockError);
        }
      }

      // Clear cart
      clearCart();

      toast.success('Đặt hàng thành công!');
      navigate('/lich-su-don-hang');
    } catch (error) {
      console.error('Error creating order:', error);
      toast.error('Có lỗi xảy ra khi đặt hàng');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Thanh toán</h1>
        <button
          onClick={() => navigate('/gio-hang')}
          className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft size={20} className="mr-2" />
          Quay lại giỏ hàng
        </button>
      </div>

      <form onSubmit={handleSubmitOrder}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Customer Information */}
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
              <h2 className="text-xl font-semibold mb-4">Thông tin khách hàng</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Họ và tên *
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    value={customerInfo.fullName}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-black focus:border-black"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Số điện thoại *
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={customerInfo.phone}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-black focus:border-black"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={customerInfo.email}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-black focus:border-black"
                  />
                </div>
              </div>
            </div>

            {/* Shipping Address */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
              <h2 className="text-xl font-semibold mb-4">Thông tin giao hàng</h2>
              <div className="space-y-4">
                <AddressSelector
                  provinceValue={customerInfo.province}
                  districtValue={customerInfo.district}
                  wardValue={customerInfo.ward}
                  onProvinceChange={(value) => setCustomerInfo(prev => ({...prev, province: value}))}
                  onDistrictChange={(value) => setCustomerInfo(prev => ({...prev, district: value}))}
                  onWardChange={(value) => setCustomerInfo(prev => ({...prev, ward: value}))}
                  required={true}
                  disabled={submitting}
                />
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Địa chỉ cụ thể *
                  </label>
                  <input
                    type="text"
                    name="address"
                    value={customerInfo.address}
                    onChange={handleInputChange}
                    placeholder="Số nhà, tên đường..."
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-black focus:border-black"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ghi chú
                  </label>
                  <textarea
                    name="notes"
                    value={customerInfo.notes}
                    onChange={handleInputChange}
                    placeholder="Ghi chú cho đơn hàng (tùy chọn)"
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-black focus:border-black"
                  />
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
              <h2 className="text-xl font-semibold mb-4">Phương thức thanh toán</h2>
              <div className="space-y-3">
                <label className="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cod"
                    checked={paymentMethod === 'cod'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="mr-3"
                  />
                  <Truck className="h-5 w-5 mr-3 text-gray-600" />
                  <div>
                    <div className="font-medium">Thanh toán khi nhận hàng (COD)</div>
                    <div className="text-sm text-gray-500">Thanh toán bằng tiền mặt khi nhận hàng</div>
                  </div>
                </label>
                <label className="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="stripe"
                    checked={paymentMethod === 'stripe'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="mr-3"
                  />
                  <CreditCard className="h-5 w-5 mr-3 text-gray-600" />
                  <div>
                    <div className="font-medium">Thanh toán qua thẻ</div>
                    <div className="text-sm text-gray-500">Thanh toán an toàn với Visa, Mastercard</div>
                  </div>
                </label>
                <label className="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="bank_transfer"
                    checked={paymentMethod === 'bank_transfer'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="mr-3"
                  />
                  <CreditCard className="h-5 w-5 mr-3 text-gray-600" />
                  <div>
                    <div className="font-medium">Chuyển khoản ngân hàng</div>
                    <div className="text-sm text-gray-500">Chuyển khoản trước khi giao hàng</div>
                  </div>
                </label>
              </div>
              
              {/* Bank Transfer Details */}
              {paymentMethod === 'bank_transfer' && (
                <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h3 className="font-semibold text-blue-900 mb-3">Thông tin chuyển khoản</h3>
                  <div className="space-y-3">
                    <div className="bg-white rounded border p-3">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium text-gray-700">Ngân hàng:</span>
                        <span className="font-semibold">Vietcombank</span>
                      </div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium text-gray-700">Số tài khoản:</span>
                        <div className="flex items-center">
                          <span className="font-mono font-semibold mr-2">1234567890</span>
                          <button
                            type="button"
                            onClick={() => copyToClipboard('1234567890')}
                            className="text-blue-600 hover:text-blue-800 p-1"
                          >
                            <Copy size={14} />
                          </button>
                        </div>
                      </div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium text-gray-700">Chủ tài khoản:</span>
                        <span className="font-semibold">SHOP THỜI TRANG ABC</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-gray-700">Số tiền:</span>
                        <div className="flex items-center">
                          <span className="font-bold text-lg text-red-600 mr-2">{formatPrice(actualTotal)}</span>
                          <button
                            type="button"
                            onClick={() => copyToClipboard(actualTotal.toString())}
                            className="text-blue-600 hover:text-blue-800 p-1"
                          >
                            <Copy size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                    
                    <div className="bg-white rounded border p-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-gray-700">Nội dung chuyển khoản:</span>
                        <div className="flex items-center">
                          <span className="font-mono text-sm mr-2">DH{Date.now().toString().slice(-6)} {customerInfo.fullName}</span>
                          <button
                            type="button"
                            onClick={() => copyToClipboard(`DH${Date.now().toString().slice(-6)} ${customerInfo.fullName}`)}
                            className="text-blue-600 hover:text-blue-800 p-1"
                          >
                            <Copy size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-4 text-sm text-blue-800 bg-blue-100 rounded p-3">
                    <div className="font-semibold mb-1">Lưu ý quan trọng:</div>
                    <ul className="list-disc list-inside space-y-1">
                      <li>Vui lòng chuyển khoản chính xác số tiền và ghi đúng nội dung</li>
                      <li>Đơn hàng sẽ được xác nhận trong vòng 2-4 giờ sau khi nhận được chuyển khoản</li>
                      <li>Liên hệ hotline 1900-xxxx nếu cần hỗ trợ</li>
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>
      
          {/* Order Summary */}
          <div>
            <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6 sticky top-6">
              <h2 className="text-xl font-semibold mb-4">Đơn hàng của bạn</h2>
              
              {/* Order Items */}
              <div className="space-y-3 mb-6 max-h-60 overflow-y-auto">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex justify-between items-center py-2 border-b border-gray-100">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-gray-200 rounded overflow-hidden">
                        {item.image_url ? (
                          <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full bg-gray-200"></div>
                        )}
                      </div>
                      <div>
                        <div className="font-medium text-sm">{item.name}</div>
                        <div className="text-xs text-gray-500">Số lượng: {item.quantity}</div>
                      </div>
                    </div>
                    <div className="font-medium">
                      {formatPrice((item.sale_price || item.price) * item.quantity)}
                    </div>
                  </div>
                ))}
              </div>

              {/* Summary */}
              <div className="space-y-3 mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-600">Tạm tính:</span>
                  <span className="font-medium">{formatPrice(totalAmount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Phí vận chuyển:</span>
                  <span className="font-medium">
                    {totalAmount >= freeShippingThreshold ? (
                      <span className="text-green-600">Miễn phí</span>
                    ) : (
                      formatPrice(shippingFee)
                    )}
                  </span>
                </div>
                {totalAmount >= freeShippingThreshold && (
                  <div className="text-sm text-green-600">
                    🎉 Bạn được miễn phí giao hàng!
                  </div>
                )}
                <div className="border-t border-gray-200 pt-3">
                  <div className="flex justify-between">
                    <span className="text-lg font-semibold">Tổng cộng:</span>
                    <span className="text-lg font-bold text-black">{formatPrice(actualTotal)}</span>
                  </div>
                </div>
              </div>
              
              {/* Stripe Payment Form */}
              {paymentMethod === 'stripe' && clientSecret && (
                <div className="mb-4">
                  <StripePaymentWrapper
                    clientSecret={clientSecret}
                    onSuccess={handleStripeSuccess}
                    onError={handleStripeError}
                  />
                </div>
              )}
              
              {/* Conditional submit button */}
              {paymentMethod === 'stripe' && clientSecret ? (
                <div className="text-center">
                  <p className="text-sm text-gray-600 mb-4">
                    Vui lòng hoàn tất thanh toán bằng thẻ ở trên
                  </p>
                </div>
              ) : (
                <button
                  type="submit"
                  disabled={submitting || creatingPaymentIntent}
                  className="w-full bg-black text-white py-3 px-4 rounded-md font-semibold hover:bg-gray-800 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  {creatingPaymentIntent ? (
                    <>
                      <Loader size={18} className="animate-spin mr-2" />
                      Đang tạo thanh toán...
                    </>
                  ) : submitting ? (
                    'Đang xử lý...'
                  ) : paymentMethod === 'stripe' ? (
                    'Tạo phiên thanh toán'
                  ) : (
                    'Đặt hàng'
                  )}
                </button>
              )}
              
              <div className="text-center mt-4">
                <p className="text-xs text-gray-500">
                  Tổng đơn hàng thanh toán từ {formatPrice(freeShippingThreshold)} trở lên đều được miễn phí ship.
                </p>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}