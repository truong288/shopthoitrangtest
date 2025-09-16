import React, { useState, useEffect } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';
import { 
  ShoppingBag, User, Menu, X, Heart, Search, 
  Facebook, Youtube, CreditCard, DollarSign, 
  MapPin, Phone, Mail, Clock, Star, Trash2, Eye
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import CartSidebar from '@/components/CartSidebar';
import logo from '@/logo/logochinh.jpg';
import { toast } from 'sonner';

export default function CustomerLayout() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [wishlistItems, setWishlistItems] = useState([]);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const { user, signOut } = useAuth();
  const { totalItems, setIsCartOpen } = useCart();
  const navigate = useNavigate();

  // Tải danh sách yêu thích
  useEffect(() => {
    if (user) {
      loadWishlist();
    } else {
      setWishlistItems([]);
    }
  }, [user]);

  const loadWishlist = async () => {
    if (!user) return;
    
    setWishlistLoading(true);
    try {
      const { data, error } = await supabase
        .from('favorites')
        .select(`
          id,
          created_at,
          products (*)
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      setWishlistItems(data || []);
    } catch (error) {
      console.error('Error loading wishlist:', error);
      toast.error('Không thể tải danh sách yêu thích');
    } finally {
      setWishlistLoading(false);
    }
  };

  const handleRemoveFromWishlist = async (favoriteId, productId) => {
    try {
      const { error } = await supabase
        .from('favorites')
        .delete()
        .eq('id', favoriteId);

      if (error) throw error;

      setWishlistItems(prev => prev.filter(item => item.id !== favoriteId));
      toast.success('Đã xóa khỏi danh sách yêu thích');
    } catch (error) {
      console.error('Error removing from wishlist:', error);
      toast.error('Có lỗi xảy ra khi xóa sản phẩm');
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      setWishlistItems([]);
      navigate('/');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const navigationItems = [
    { name: 'Trang chủ', path: '/' },
    { name: 'Sản phẩm', path: '/san-pham' },
    { name: 'Thời trang Nam', path: '/san-pham?category=thoi-trang-nam' },
    { name: 'Thời trang Nữ', path: '/san-pham?category=thoi-trang-nu' },
    { name: 'Phụ Kiện', path: '/san-pham?category=phu-kien' },
    { name: 'Liên hệ', path: '/lien-he' }
  ];

  const socialLinks = [
    {
      name: 'Facebook',
      url: 'https://www.facebook.com/minhtoan261838/',
      icon: <Facebook size={14} />,
      color: 'bg-blue-600 hover:bg-blue-700'
    },
    {
      name: 'Zalo',
      url: 'https://zalo.me/0967261838',
      icon: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 16H8v-6h2v6zm4 0h-2v-6h2v6zm4 0h-2v-6h2v6z"/>
        </svg>
      ),
      color: 'bg-blue-500 hover:bg-blue-600'
    },
    {
      name: 'YouTube',
      url: 'https://youtube.com/fashop',
      icon: <Youtube size={14} />,
      color: 'bg-red-600 hover:bg-red-700'
    }
  ];

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(price);
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-40">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-2">
              <img 
                src={logo} 
                alt="FASHOP Logo" 
                className="h-8 w-auto object-contain"
              />
              <div className="flex flex-col">
                <span className="text-lg font-bold text-black leading-tight">FA<span className="text-yellow-600">SHOP</span></span>
                <span className="text-xs text-gray-500">Thời trang đẳng cấp</span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-6">
              {navigationItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className="text-gray-700 hover:text-black transition-colors font-medium text-sm"
                >
                  {item.name}
                </Link>
              ))}
            </nav>

            {/* Right side actions */}
            <div className="flex items-center space-x-3">
              {/* Search */}
              <button className="p-1 text-gray-700 hover:text-black transition-colors">
                <Search size={18} />
              </button>

              {/* Wishlist */}
              <div className="relative group">
                <button 
                  onClick={() => setIsWishlistOpen(!isWishlistOpen)}
                  className="relative p-1 text-gray-700 hover:text-black transition-colors"
                >
                  <Heart size={18} />
                  {wishlistItems.length > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                      {wishlistItems.length}
                    </span>
                  )}
                </button>

                {/* Wishlist Dropdown */}
                {isWishlistOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
                    <div className="p-4">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold text-gray-900">Sản phẩm yêu thích</h3>
                        <button 
                          onClick={() => setIsWishlistOpen(false)}
                          className="text-gray-400 hover:text-gray-600"
                        >
                          <X size={16} />
                        </button>
                      </div>

                      {wishlistLoading ? (
                        <div className="flex justify-center py-8">
                          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900"></div>
                        </div>
                      ) : wishlistItems.length === 0 ? (
                        <div className="text-center py-8">
                          <Heart className="h-12 w-12 text-gray-300 mx-auto mb-2" />
                          <p className="text-gray-500 text-sm">Chưa có sản phẩm yêu thích</p>
                          {!user && (
                            <p className="text-gray-400 text-xs mt-1">Đăng nhập để lưu sản phẩm yêu thích</p>
                          )}
                        </div>
                      ) : (
                        <div className="max-h-96 overflow-y-auto">
                          {wishlistItems.map((item) => (
                            <div key={item.id} className="flex items-center space-x-3 py-3 border-b border-gray-100 last:border-b-0">
                              <img
                                src={item.products?.image_url || '/placeholder-image.jpg'}
                                alt={item.products?.name}
                                className="w-12 h-12 object-cover rounded"
                              />
                              <div className="flex-1 min-w-0">
                                <h4 className="text-sm font-medium text-gray-900 truncate">
                                  {item.products?.name}
                                </h4>
                                <p className="text-sm text-red-600 font-semibold">
                                  {formatPrice(item.products?.price || 0)}
                                </p>
                              </div>
                              <div className="flex space-x-1">
                                <button
                                  onClick={() => navigate(`/san-pham/${item.products?.id}`)}
                                  className="p-1 text-blue-600 hover:text-blue-800"
                                  title="Xem sản phẩm"
                                >
                                  <Eye size={14} />
                                </button>
                                <button
                                  onClick={() => handleRemoveFromWishlist(item.id, item.products?.id)}
                                  className="p-1 text-red-600 hover:text-red-800"
                                  title="Xóa khỏi yêu thích"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {wishlistItems.length > 0 && (
                        <div className="mt-4 pt-4 border-t border-gray-200">
                          <button
                            onClick={() => {
                              navigate('/tai-khoan?tab=yeu-thich');
                              setIsWishlistOpen(false);
                            }}
                            className="w-full bg-black text-white py-2 px-4 rounded text-sm hover:bg-gray-800 transition-colors"
                          >
                            Xem tất cả ({wishlistItems.length})
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Cart */}
              <button
                onClick={() => setIsCartOpen(true)}
                className="relative p-1 text-gray-700 hover:text-black transition-colors"
              >
                <ShoppingBag size={18} />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 bg-black text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                    {totalItems}
                  </span>
                )}
              </button>

              {/* User Account */}
              <div className="relative group">
                <button className="flex items-center space-x-1 p-1 text-gray-700 hover:text-black transition-colors">
                  <User size={18} />
                  {user && (
                    <span className="hidden md:block text-xs font-medium">
                      {user.email?.split('@')[0]}
                    </span>
                  )}
                </button>

                {/* User Dropdown */}
                <div className="absolute right-0 mt-1 w-40 bg-white border border-gray-100 rounded shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 text-xs">
                  {user ? (
                    <>
                      <Link
                        to="/tai-khoan"
                        className="block px-3 py-2 text-gray-700 hover:bg-gray-50"
                      >
                        Tài khoản của tôi
                      </Link>
                      <Link
                        to="/lich-su-don-hang"
                        className="block px-3 py-2 text-gray-700 hover:bg-gray-50"
                      >
                        Lịch sử đơn hàng
                      </Link>
                      <Link
                        to="/tai-khoan?tab=yeu-thich"
                        className="block px-3 py-2 text-gray-700 hover:bg-gray-50"
                      >
                        Sản phẩm yêu thích
                      </Link>
                      <button
                        onClick={handleSignOut}
                        className="block w-full text-left px-3 py-2 text-gray-700 hover:bg-gray-50"
                      >
                        Đăng xuất
                      </button>
                    </>
                  ) : (
                    <Link
                      to="/dang-nhap"
                      className="block px-3 py-2 text-gray-700 hover:bg-gray-50"
                    >
                      Đăng nhập
                    </Link>
                  )}
                </div>
              </div>

              {/* Mobile menu button */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden p-1 text-gray-700 hover:text-black transition-colors"
              >
                {isMobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
            </div>
          </div>

          {/* Mobile Navigation */}
          {isMobileMenuOpen && (
            <div className="md:hidden border-t border-gray-100 py-2">
              <nav className="flex flex-col space-y-1">
                {navigationItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-gray-700 hover:text-black transition-colors font-medium py-1 text-sm"
                  >
                    {item.name}
                  </Link>
                ))}
                {!user && (
                  <Link
                    to="/dang-nhap"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-gray-700 hover:text-black transition-colors font-medium py-1 text-sm"
                  >
                    Đăng nhập
                  </Link>
                )}
              </nav>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer - Đã thu nhỏ */}
      <footer className="bg-gray-900 text-white mt-8">
        <div className="container mx-auto px-4 py-6">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 text-xs">
            {/* Company Info */}
            <div>
              <h3 className="font-bold mb-2">
                FA<span className="text-yellow-400">SHOP</span>
              </h3>
              <p className="text-gray-300 mb-2 leading-tight">
                Thời trang hiện đại với chất lượng cao và giá cả hợp lý. 
                Tạo nên phong cách riêng của bạn.
              </p>
              
              <div className="mb-2">
                <span className="text-gray-400">Điện thoại: 1900-xxxx</span>
              </div>
              
              {/* Biểu tượng mạng xã hội */}
              <div className="flex flex-col space-y-1">
                <span className="text-gray-400">Kết nối với chúng tôi:</span>
                <div className="flex space-x-1">
                  {socialLinks.map((social) => (
                    <a
                      key={social.name}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${social.color} p-1 rounded text-white transition-colors flex items-center justify-center`}
                      aria-label={social.name}
                    >
                      {social.icon}
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="font-semibold mb-2">Liên kết nhanh</h4>
              <ul className="space-y-1">
                <li><Link to="/san-pham" className="text-gray-300 hover:text-white transition-colors">Tất cả sản phẩm</Link></li>
                <li><Link to="/san-pham?category=thoi-trang-nam" className="text-gray-300 hover:text-white transition-colors">Thời trang Nam</Link></li>
                <li><Link to="/san-pham?category=thoi-trang-nu" className="text-gray-300 hover:text-white transition-colors">Thời trang Nữ</Link></li>
                <li><Link to="/" className="text-gray-300 hover:text-white transition-colors">Khuyến mãi</Link></li>
              </ul>
            </div>

            {/* Customer Service */}
            <div>
              <h4 className="font-semibold mb-2">Hỗ trợ khách hàng</h4>
              <ul className="space-y-1">
                <li>
                  <Link to="/huong-dan-mua-hang" className="text-gray-300 hover:text-white transition-colors">
                    Hướng dẫn mua hàng
                  </Link>
                </li>
                <li>
                  <Link to="/chinh-sach-doi-tra" className="text-gray-300 hover:text-white transition-colors">
                    Chính sách đổi trả
                  </Link>
                </li>
                <li>
                  <Link to="/chinh-sach-bao-mat" className="text-gray-300 hover:text-white transition-colors">
                    Chính sách bảo mật
                  </Link>
                </li>
                <li>
                  <Link to="/lien-he" className="text-gray-300 hover:text-white transition-colors">
                    Liên hệ
                  </Link>
                </li>
              </ul>
            </div>

            {/* Payment Methods với biểu tượng */}
            <div>
              <h4 className="font-semibold mb-2 flex items-center">
                <CreditCard size={14} className="mr-1" />
                THANH TOÁN
              </h4>
              <div className="space-y-2">
                {/* Thẻ tín dụng */}
                <div>
                  <div className="flex items-center mb-1">
                    <span className="mr-1">💳</span>
                    <span className="text-gray-300">VISA</span>
                  </div>
                  <div className="flex items-center mb-1">
                    <span className="mr-1">💳</span>
                    <span className="text-gray-300">AMERICAN EXPRESS</span>
                  </div>
                </div>
                
                {/* Trả góp */}
                <div>
                  <div className="flex items-center mb-1">
                    <span className="mr-1">📅</span>
                    <span className="text-gray-300">TRẢ GÓP</span>
                  </div>
                </div>
                
                {/* Pay now - Pay later */}
                <div>
                  <div className="flex items-center mb-1">
                    <span className="mr-1">💲</span>
                    <span className="text-gray-300">Pay</span>
                  </div>
                  <div className="flex items-center">
                    <span className="mr-1">⏰</span>
                    <span className="text-gray-300">Pay later</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Liên hệ */}
            <div>
              <h4 className="font-semibold mb-2 flex items-center">
                <MapPin size={14} className="mr-1" />
                LIÊN HỆ
              </h4>
              <div className="space-y-2 text-gray-300">
                <div className="flex items-start">
                  <MapPin size={14} className="mr-2 mt-0.5 flex-shrink-0" />
                  <span>123 Đường ABC, Quận 1, TP.HCM</span>
                </div>
                <div className="flex items-center">
                  <Phone size={14} className="mr-2 flex-shrink-0" />
                  <span>023 456 789</span>
                </div>
                <div className="flex items-center">
                  <Mail size={14} className="mr-2 flex-shrink-0" />
                  <span>fashop@gmail.com</span>
                </div>
                <div className="flex items-center">
                  <Clock size={14} className="mr-2 flex-shrink-0" />
                  <span>8:00 - 22:00 (Thứ 2 - CN)</span>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-4 pt-4 text-center text-gray-400 text-xs">
            <p>&copy; 2025 FaShop. Tất cả quyền được bảo lưu.</p>
          </div>
        </div>
      </footer>

      {/* Cart Sidebar */}
      <CartSidebar />

      {/* Overlay khi wishlist mở trên mobile */}
      {isWishlistOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={() => setIsWishlistOpen(false)}
        />
      )}
    </div>
  );
}