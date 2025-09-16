import React from 'react';
import { useNavigate } from 'react-router-dom';
import { XCircle, ArrowLeft, RefreshCw } from 'lucide-react';

export default function PaymentCancelPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {/* Header */}
          <div className="bg-red-50 px-6 py-8 text-center border-b">
            <div className="text-red-500 mb-4">
              <XCircle className="h-20 w-20 mx-auto" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Thanh toán bị hủy
            </h1>
            <p className="text-gray-600">
              Giao dịch của bạn đã bị hủy. Đơn hàng không được tạo.
            </p>
          </div>

          {/* Content */}
          <div className="px-6 py-6">
            <div className="text-center mb-6">
              <p className="text-gray-700 mb-4">
                Không có gì để lo lắng! Bạn có thể thử lại bất cứ lúc nào.
              </p>
              <p className="text-sm text-gray-500">
                Nếu bạn gặp sự cố khi thanh toán, vui lòng liên hệ với chúng tôi để được hỗ trợ.
              </p>
            </div>

            {/* Possible Reasons */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <h3 className="font-semibold text-yellow-900 mb-2">Lý do có thể:</h3>
              <ul className="text-sm text-yellow-800 space-y-1">
                <li>• Bạn đã nhấn nút "Hủy" trong quá trình thanh toán</li>
                <li>• Thông tin thẻ không chính xác</li>
                <li>• Thẻ không đủ số dư hoặc bị khóa</li>
                <li>• Sự cố kết nối mạng</li>
              </ul>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <button
                onClick={() => navigate('/gio-hang')}
                className="w-full bg-black text-white py-3 px-4 rounded-md font-semibold hover:bg-gray-800 transition-colors flex items-center justify-center"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Thử lại thanh toán
              </button>
              
              <button
                onClick={() => navigate('/')}
                className="w-full border border-gray-300 text-gray-700 py-3 px-4 rounded-md font-semibold hover:bg-gray-50 transition-colors flex items-center justify-center"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Về trang chủ
              </button>
            </div>

            {/* Contact Info */}
            <div className="mt-6 text-center">
              <p className="text-sm text-gray-500 mb-2">
                Cần hỗ trợ?
              </p>
              <div className="space-y-1">
                <p className="text-sm text-gray-700">
                  <span className="font-medium">Hotline:</span> 1900-xxxx
                </p>
                <p className="text-sm text-gray-700">
                  <span className="font-medium">Email:</span> support@fashionshop.com
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
