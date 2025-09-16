import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Shield, Lock, EyeOff, UserCheck } from 'lucide-react';

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Nút quay lại */}
        <Link 
          to="/"
          className="inline-flex items-center text-sm text-gray-600 hover:text-black mb-6 transition-colors"
        >
          <ArrowLeft size={16} className="mr-1" />
          Quay lại trang chủ
        </Link>

        {/* Tiêu đề trang */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex items-center mb-4">
            <Shield className="text-blue-600 mr-3" size={28} />
            <h1 className="text-2xl font-bold text-gray-800">Chính sách bảo mật</h1>
          </div>
          <p className="text-gray-600 text-sm">
            Cập nhật lần cuối: 01/01/2025
          </p>
        </div>

        {/* Nội dung chính sách bảo mật */}
        <div className="bg-white rounded-lg shadow-md p-6 space-y-6">
          <section>
            <h2 className="text-xl font-semibold text-gray-800 mb-3 flex items-center">
              <Lock size={20} className="mr-2 text-blue-500" />
              1. Mục đích thu thập thông tin
            </h2>
            <p className="text-gray-600 text-sm leading-relaxed">
              FaShop thu thập thông tin cá nhân của khách hàng để:
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-1 text-sm text-gray-600">
              <li>Xử lý đơn hàng và giao hàng đến đúng địa chỉ</li>
              <li>Cung cấp thông tin về sản phẩm mới, khuyến mãi</li>
              <li>Hỗ trợ khách hàng khi có yêu cầu</li>
              <li>Nâng cao trải nghiệm mua sắm của khách hàng</li>
              <li>Đảm bảo an ninh và ngăn chặn gian lận</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-800 mb-3 flex items-center">
              <EyeOff size={20} className="mr-2 text-blue-500" />
              2. Thông tin được thu thập
            </h2>
            <p className="text-gray-600 text-sm leading-relaxed">
              Chúng tôi có thể thu thập các thông tin sau khi bạn sử dụng trang web:
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-1 text-sm text-gray-600">
              <li>Thông tin cá nhân: Họ tên, địa chỉ email, số điện thoại, địa chỉ giao hàng</li>
              <li>Thông tin thanh toán: Số thẻ tín dụng, tài khoản ngân hàng (được mã hóa)</li>
              <li>Thông tin truy cập: Địa chỉ IP, trình duyệt, thiết bị truy cập, hành vi trên website</li>
              <li>Dữ liệu đơn hàng: Lịch sử mua hàng, sở thích mua sắm</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-800 mb-3 flex items-center">
              <UserCheck size={20} className="mr-2 text-blue-500" />
              3. Bảo mật thông tin
            </h2>
            <p className="text-gray-600 text-sm leading-relaxed">
              FaShop cam kết bảo vệ thông tin cá nhân của khách hàng bằng các biện pháp:
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-1 text-sm text-gray-600">
              <li>Mã hóa dữ liệu nhạy cảm bằng công nghệ SSL</li>
              <li>Hạn chế truy cập thông tin chỉ cho nhân viên có thẩm quyền</li>
              <li>Tuân thủ các tiêu chuẩn bảo mật PCI DSS trong xử lý thanh toán</li>
              <li>Kiểm tra định kỳ hệ thống bảo mật</li>
              <li>Không bán, chia sẻ thông tin cho bên thứ ba không liên quan</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-800 mb-3">
              4. Cookie và công nghệ theo dõi
            </h2>
            <p className="text-gray-600 text-sm leading-relaxed">
              Chúng tôi sử dụng cookie để cải thiện trải nghiệm người dùng, phân tích lưu lượng truy cập 
              và cá nhân hóa nội dung. Bạn có thể tùy chỉnh cài đặt cookie trong trình duyệt của mình, 
              nhưng điều này có thể ảnh hưởng đến một số chức năng của website.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-800 mb-3">
              5. Quyền của khách hàng
            </h2>
            <p className="text-gray-600 text-sm leading-relaxed">
              Khách hàng có quyền:
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-1 text-sm text-gray-600">
              <li>Truy cập và xem thông tin cá nhân đã lưu trữ</li>
              <li>Yêu cầu chỉnh sửa hoặc cập nhật thông tin không chính xác</li>
              <li>Yêu cầu ngừng nhận thông tin marketing</li>
              <li>Yêu cầu xóa thông tin cá nhân (trừ những thông tin pháp luật yêu cầu lưu trữ)</li>
              <li>Khiếu nại về việc xử lý thông tin cá nhân</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-800 mb-3">
              6. Liên hệ
            </h2>
            <p className="text-gray-600 text-sm leading-relaxed">
              Nếu bạn có bất kỳ câu hỏi nào về chính sách bảo mật của chúng tôi, vui lòng liên hệ:
            </p>
            <ul className="list-none pl-0 mt-2 space-y-1 text-sm text-gray-600">
              <li>Email: privacy@fashop.vn</li>
              <li>Điện thoại: 1900-xxxx</li>
              <li>Địa chỉ: Tòa nhà FaShop, Quận 1, TP. Hồ Chí Minh</li>
            </ul>
          </section>

          <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
            <p className="text-sm text-blue-700">
              <strong>Lưu ý:</strong> Chính sách bảo mật này có thể được cập nhật định kỳ. 
              Chúng tôi sẽ thông báo trên website về bất kỳ thay đổi quan trọng nào.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}