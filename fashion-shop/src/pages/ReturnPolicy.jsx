import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, RefreshCw, Clock, Shield, Package, XCircle, CheckCircle } from 'lucide-react';

export default function ReturnPolicy() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Nút quay lại */}
        <Link 
          to="/" 
          className="inline-flex items-center text-blue-600 hover:text-blue-800 mb-6 text-sm"
        >
          <ArrowLeft size={16} className="mr-1" />
          Quay lại trang chủ
        </Link>

        {/* Tiêu đề trang */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-4">Chính Sách Đổi Trả</h1>
          <p className="text-gray-600">
            Tại FaShop, chúng tôi luôn cam kết mang đến sự hài lòng tuyệt đối cho khách hàng. 
            Dưới đây là chính sách đổi trả chi tiết để đảm bảo quyền lợi của bạn.
          </p>
        </div>

        {/* Điều kiện đổi trả */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex items-center mb-4">
            <RefreshCw className="text-blue-600 mr-2" size={24} />
            <h2 className="text-2xl font-semibold text-gray-800">Điều Kiện Đổi Trả</h2>
          </div>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-green-50 p-4 rounded-lg">
              <div className="flex items-center mb-2">
                <CheckCircle className="text-green-600 mr-2" size={20} />
                <h3 className="font-medium text-green-800">Được chấp nhận</h3>
              </div>
              <ul className="text-sm text-green-700 space-y-1">
                <li>• Sản phẩm bị lỗi do nhà sản xuất</li>
                <li>• Sản phẩm không đúng với mô tả</li>
                <li>• Sản phẩm bị hư hỏng trong quá trình vận chuyển</li>
                <li>• Sai kích cỡ, màu sắc so với đơn đặt hàng</li>
                <li>• Còn nguyên tem, nhãn mác và chưa qua sử dụng</li>
              </ul>
            </div>

            <div className="bg-red-50 p-4 rounded-lg">
              <div className="flex items-center mb-2">
                <XCircle className="text-red-600 mr-2" size={20} />
                <h3 className="font-medium text-red-800">Không được chấp nhận</h3>
              </div>
              <ul className="text-sm text-red-700 space-y-1">
                <li>• Sản phẩm đã qua sử dụng</li>
                <li>• Mất tem, nhãn mác hoặc phụ kiện đi kèm</li>
                <li>• Sản phẩm giặt, ủi làm biến dạng</li>
                <li>• Sản phẩm mua quá 15 ngày</li>
                <li>• Sản phẩm giảm giá, khuyến mãi đặc biệt</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Thời gian đổi trả */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex items-center mb-4">
            <Clock className="text-blue-600 mr-2" size={24} />
            <h2 className="text-2xl font-semibold text-gray-800">Thời Gian Đổi Trả</h2>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-start">
              <div className="bg-blue-100 text-blue-600 rounded-full p-2 mr-4">
                <Package size={20} />
              </div>
              <div>
                <h3 className="font-medium text-gray-800">Đổi trả trong vòng 07 ngày</h3>
                <p className="text-gray-600 text-sm mt-1">
                  Kể từ ngày nhận hàng, bạn có thể yêu cầu đổi trả sản phẩm nếu có bất kỳ vấn đề nào.
                </p>
              </div>
            </div>

            <div className="flex items-start">
              <div className="bg-blue-100 text-blue-600 rounded-full p-2 mr-4">
                <Shield size={20} />
              </div>
              <div>
                <h3 className="font-medium text-gray-800">Bảo hành 30 ngày</h3>
                <p className="text-gray-600 text-sm mt-1">
                  Đối với các lỗi kỹ thuật từ nhà sản xuất, chúng tôi hỗ trợ bảo hành trong vòng 30 ngày.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Quy trình đổi trả */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">Quy Trình Đổi Trả</h2>
          
          <div className="space-y-6">
            <div className="flex">
              <div className="bg-blue-600 text-white rounded-full h-8 w-8 flex items-center justify-center mr-4 flex-shrink-0">
                1
              </div>
              <div>
                <h3 className="font-medium text-gray-800">Liên hệ hỗ trợ</h3>
                <p className="text-gray-600 text-sm mt-1">
                  Gọi đến hotline 1900-XXXX hoặc gửi email đến support@fashop.com để thông báo về việc đổi trả. 
                  Cung cấp mã đơn hàng và lý do đổi trả.
                </p>
              </div>
            </div>

            <div className="flex">
              <div className="bg-blue-600 text-white rounded-full h-8 w-8 flex items-center justify-center mr-4 flex-shrink-0">
                2
              </div>
              <div>
                <h3 className="font-medium text-gray-800">Gửi sản phẩm về FaShop</h3>
                <p className="text-gray-600 text-sm mt-1">
                  Đóng gói sản phẩm nguyên vẹn cùng hóa đơn mua hàng và gửi về địa chỉ của chúng tôi. 
                  Chi phí vận chuyển đổi trả sẽ được FaShop hỗ trợ.
                </p>
              </div>
            </div>

            <div className="flex">
              <div className="bg-blue-600 text-white rounded-full h-8 w-8 flex items-center justify-center mr-4 flex-shrink-0">
                3
              </div>
              <div>
                <h3 className="font-medium text-gray-800">Kiểm tra và xác nhận</h3>
                <p className="text-gray-600 text-sm mt-1">
                  Chúng tôi sẽ kiểm tra tình trạng sản phẩm và thông báo kết quả cho bạn trong vòng 3-5 ngày làm việc.
                </p>
              </div>
            </div>

            <div className="flex">
              <div className="bg-blue-600 text-white rounded-full h-8 w-8 flex items-center justify-center mr-4 flex-shrink-0">
                4
              </div>
              <div>
                <h3 className="font-medium text-gray-800">Hoàn tất đổi trả</h3>
                <p className="text-gray-600 text-sm mt-1">
                  Sau khi xác nhận, chúng tôi sẽ tiến hành đổi sản phẩm mới hoặc hoàn tiền theo yêu cầu của bạn.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Chính sách hoàn tiền */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">Chính Sách Hoàn Tiền</h2>
          
          <div className="space-y-4">
            <div className="bg-yellow-50 p-4 rounded-lg">
              <h3 className="font-medium text-yellow-800 mb-2">Thời gian xử lý hoàn tiền</h3>
              <p className="text-yellow-700 text-sm">
                Sau khi nhận được sản phẩm đổi trả và xác nhận điều kiện, chúng tôi sẽ xử lý hoàn tiền trong vòng 7-10 ngày làm việc.
              </p>
            </div>

            <div className="bg-purple-50 p-4 rounded-lg">
              <h3 className="font-medium text-purple-800 mb-2">Phương thức hoàn tiền</h3>
              <p className="text-purple-700 text-sm">
                Tiền sẽ được hoàn lại theo phương thức thanh toán ban đầu: thẻ ngân hàng, ví điện tử hoặc tài khoản FaShop.
              </p>
            </div>
          </div>
        </div>

        {/* Liên hệ hỗ trợ */}
        <div className="bg-blue-50 rounded-lg p-6 text-center">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Cần hỗ trợ thêm về đổi trả?</h2>
          <p className="text-gray-600 mb-4">Đội ngũ hỗ trợ của chúng tôi luôn sẵn sàng giúp đỡ bạn</p>
          <div className="flex flex-col sm:flex-row justify-center space-y-2 sm:space-y-0 sm:space-x-4">
            <a href="tel:1900xxxx" className="inline-flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors">
              Gọi 1900-XXXX
            </a>
            <a href="mailto:support@fashop.com" className="inline-flex items-center justify-center px-4 py-2 border border-blue-600 text-blue-600 rounded hover:bg-blue-600 hover:text-white transition-colors">
              Email hỗ trợ
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}