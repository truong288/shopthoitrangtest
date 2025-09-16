import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Phone, Mail, MapPin, Clock, Send, Facebook, Youtube } from 'lucide-react';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });

  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Xử lý gửi form ở đây (có thể kết nối với API hoặc email service)
    console.log('Form data submitted:', formData);
    setIsSubmitted(true);
    
    // Reset form sau 3 giây
    setTimeout(() => {
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: ''
      });
      setIsSubmitted(false);
    }, 3000);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-6xl">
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
          <h1 className="text-2xl font-bold text-gray-800">Liên hệ với FaShop</h1>
          <p className="text-gray-600 text-sm mt-2">
            Chúng tôi luôn sẵn sàng hỗ trợ và lắng nghe ý kiến từ bạn
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Thông tin liên hệ */}
          <div className="md:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 h-full">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Thông tin liên hệ</h2>
              
              <div className="space-y-4">
                <div className="flex items-start">
                  <div className="bg-blue-100 p-2 rounded-full mr-3">
                    <Phone size={18} className="text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-800">Điện thoại</h3>
                    <p className="text-gray-600 text-sm">1900-xxxx</p>
                    <p className="text-gray-600 text-sm">0967.261.838</p>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <div className="bg-blue-100 p-2 rounded-full mr-3">
                    <Mail size={18} className="text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-800">Email</h3>
                    <p className="text-gray-600 text-sm">support@fashop.vn</p>
                    <p className="text-gray-600 text-sm">sales@fashop.vn</p>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <div className="bg-blue-100 p-2 rounded-full mr-3">
                    <MapPin size={18} className="text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-800">Địa chỉ</h3>
                    <p className="text-gray-600 text-sm">123 Đường Nguyễn Văn Linh, Quận 7</p>
                    <p className="text-gray-600 text-sm">TP. Hồ Chí Minh, Việt Nam</p>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <div className="bg-blue-100 p-2 rounded-full mr-3">
                    <Clock size={18} className="text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-800">Giờ làm việc</h3>
                    <p className="text-gray-600 text-sm">Thứ 2 - Thứ 6: 10:00 -22:00</p>
                    <p className="text-gray-600 text-sm">Thứ 7: 12:00 - 00:00</p>
                    <p className="text-gray-600 text-sm">Chủ nhật: 6:00 - 19:00</p>
                  </div>
                </div>
              </div>
              
              <div className="mt-6">
                <h3 className="font-medium text-gray-800 mb-2">Kết nối với chúng tôi</h3>
                <div className="flex space-x-2">
                  <a
                    href="https://www.facebook.com/minhtoan261838/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-blue-600 text-white p-2 rounded-full hover:bg-blue-700 transition-colors"
                  >
                    <Facebook size={18} />
                  </a>
                  <a
                    href="https://youtube.com/fashop"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-red-600 text-white p-2 rounded-full hover:bg-red-700 transition-colors"
                  >
                    <Youtube size={18} />
                  </a>
                  <a
                    href="https://zalo.me/0967261838"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-blue-500 text-white p-2 rounded-full hover:bg-blue-600 transition-colors"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 16H8v-6h2v6zm4 0h-2v-6h2v6zm4 0h-2v-6h2v6z"/>
                    </svg>
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Form liên hệ */}
          <div className="md:col-span-2">
            <div className="bg-white rounded-lg shadow-md p-6 h-full">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Gửi tin nhắn cho chúng tôi</h2>
              
              {isSubmitted ? (
                <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
                  <p>Cảm ơn bạn đã gửi liên hệ! Chúng tôi sẽ phản hồi trong thời gian sớm nhất.</p>
                </div>
              ) : null}
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                      Họ và tên *
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                      Email *
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                      Số điện thoại
                    </label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  
                  <div>
                    <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-1">
                      Chủ đề *
                    </label>
                    <select
                      id="subject"
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Chọn chủ đề</option>
                      <option value="product">Thông tin sản phẩm</option>
                      <option value="order">Tình trạng đơn hàng</option>
                      <option value="return">Đổi trả sản phẩm</option>
                      <option value="warranty">Bảo hành</option>
                      <option value="complaint">Khiếu nại</option>
                      <option value="other">Khác</option>
                    </select>
                  </div>
                </div>
                
                <div>
                  <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">
                    Nội dung tin nhắn *
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    rows="5"
                    value={formData.message}
                    onChange={handleChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  ></textarea>
                </div>
                
                <button
                  type="submit"
                  className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors flex items-center"
                >
                  <Send size={18} className="mr-2" />
                  Gửi tin nhắn
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Bản đồ */}
        <div className="bg-white rounded-lg shadow-md p-6 mt-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Bản đồ</h2>
          <div className="w-full h-64 bg-gray-200 rounded-lg overflow-hidden">
            {/* Đây là iframe giả, thay thế bằng iframe thật từ Google Maps */}
            <div className="w-full h-full flex items-center justify-center bg-gray-100">
              <div className="text-center text-gray-500">
                <MapPin size={32} className="mx-auto mb-2" />
                <p>Bản đồ sẽ được hiển thị tại đây</p>
                <p className="text-sm">123 Đường Nguyễn Văn Linh, Quận 7, TP. HCM</p>
              </div>
            </div>
            {/* 
            // Đoạn code thật cho Google Maps (thay thế khi triển khai)
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15678.67109190118!2d106.69158336977536!3d10.77935039999999!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31752f38f7d5b0bd%3A0x6a65b77f0baf923!2sNguy%E1%BB%85n%20V%C4%83n%20Linh%2C%20T%C3%A2n%20Ph%C3%BA%2C%20Qu%E1%BA%ADn%207%2C%20Th%C3%A0nh%20ph%E1%BB%91%20H%E1%BB%93%20Ch%C3%AD%20Minh!5e0!3m2!1svi!2s!4v1647426784982!5m2!1svi!2s"
              width="100%"
              height="100%"
              style={{border:0}}
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            ></iframe>
            */}
          </div>
        </div>
      </div>
    </div>
  );
}