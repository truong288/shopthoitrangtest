import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ShoppingCart, CreditCard, Truck, CheckCircle } from 'lucide-react';

export default function ShoppingGuide() {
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
          <h1 className="text-3xl font-bold text-gray-800 mb-4">Hướng Dẫn Mua Hàng</h1>
          <p className="text-gray-600">
            Hướng dẫn chi tiết các bước mua hàng tại FaShop để bạn có trải nghiệm mua sắm dễ dàng và thuận tiện nhất.
          </p>
        </div>

        {/* Các bước mua hàng */}
        <div className="space-y-6">
          {/* Bước 1 */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-start mb-4">
              <div className="bg-blue-100 text-blue-600 rounded-full p-3 mr-4">
                <ShoppingCart size={24} />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-800">Bước 1: Tìm kiếm sản phẩm</h2>
                <p className="text-gray-600 mt-2">
                  - Sử dụng thanh tìm kiếm hoặc duyệt danh mục sản phẩm để tìm sản phẩm bạn muốn mua.<br />
                  - Xem chi tiết sản phẩm, hình ảnh, mô tả và giá cả trước khi quyết định mua.
                </p>
              </div>
            </div>
          </div>

          {/* Bước 2 */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-start mb-4">
              <div className="bg-green-100 text-green-600 rounded-full p-3 mr-4">
                <CheckCircle size={24} />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-800">Bước 2: Thêm vào giỏ hàng</h2>
                <p className="text-gray-600 mt-2">
                  - Chọn kích thước, màu sắc và số lượng sản phẩm bạn muốn mua.<br />
                  - Nhấn nút "Thêm vào giỏ hàng" để đưa sản phẩm vào giỏ của bạn.<br />
                  - Bạn có thể tiếp tục mua sắm hoặc vào giỏ hàng để tiến hành thanh toán.
                </p>
              </div>
            </div>
          </div>

          {/* Bước 3 */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-start mb-4">
              <div className="bg-purple-100 text-purple-600 rounded-full p-3 mr-4">
                <CreditCard size={24} />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-800">Bước 3: Thanh toán</h2>
                <p className="text-gray-600 mt-2">
                  - Kiểm tra kỹ thông tin sản phẩm, số lượng và tổng tiền trong giỏ hàng.<br />
                  - Điền đầy đủ thông tin giao hàng: họ tên, địa chỉ, số điện thoại.<br />
                  - Chọn phương thức thanh toán phù hợp (thanh toán khi nhận hàng, chuyển khoản, ví điện tử).<br />
                  - Xác nhận đơn hàng và chờ xác nhận từ hệ thống.
                </p>
              </div>
            </div>
          </div>

          {/* Bước 4 */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-start mb-4">
              <div className="bg-yellow-100 text-yellow-600 rounded-full p-3 mr-4">
                <Truck size={24} />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-800">Bước 4: Nhận hàng và kiểm tra</h2>
                <p className="text-gray-600 mt-2">
                  - Theo dõi trạng thái đơn hàng trong tài khoản của bạn.<br />
                  - Khi nhận hàng, kiểm tra kỹ sản phẩm, số lượng và chất lượng.<br />
                  - Thanh toán nếu bạn chọn phương thức thanh toán khi nhận hàng.<br />
                  - Liên hệ ngay với chúng tôi nếu có bất kỳ vấn đề gì với đơn hàng.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Câu hỏi thường gặp */}
        <div className="bg-white rounded-lg shadow-md p-6 mt-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">Câu Hỏi Thường Gặp</h2>
          
          <div className="space-y-4">
            <div>
              <h3 className="font-medium text-gray-800">Làm thế nào để theo dõi đơn hàng của tôi?</h3>
              <p className="text-gray-600 mt-1">
                Sau khi đặt hàng thành công, bạn có thể theo dõi trạng thái đơn hàng trong mục "Lịch sử đơn hàng" trên tài khoản của bạn.
              </p>
            </div>
            
            <div>
              <h3 className="font-medium text-gray-800">Tôi có thể đổi/trả sản phẩm không?</h3>
              <p className="text-gray-600 mt-1">
                Chúng tôi chấp nhận đổi/trả sản phẩm trong vòng 7 ngày kể từ khi nhận hàng nếu sản phẩm có lỗi từ nhà sản xuất hoặc không đúng với mô tả.
              </p>
            </div>
            
            <div>
              <h3 className="font-medium text-gray-800">Phí vận chuyển được tính như thế nào?</h3>
              <p className="text-gray-600 mt-1">
                Phí vận chuyển phụ thuộc vào địa chỉ giao hàng và trọng lượng đơn hàng. Đơn hàng trên 500.000đ thường được miễn phí vận chuyển.
              </p>
            </div>
          </div>
        </div>

        {/* Liên hệ hỗ trợ */}
        <div className="bg-blue-50 rounded-lg p-6 mt-8 text-center">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Cần thêm trợ giúp?</h2>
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