import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Star, ShoppingBag, Heart, Minus, Plus, ArrowLeft, Share2, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { supabase, Product, Review } from '@/lib/supabase';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedTab, setSelectedTab] = useState('description');
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [favoriteLoading, setFavoriteLoading] = useState(false);
  
  const { addToCart } = useCart();
  const { user } = useAuth();

  useEffect(() => {
    if (id) {
      loadProduct();
      loadReviews();
      checkIfFavorite();
    }
  }, [id, user]);

  const loadProduct = async () => {
    try {
      const { data, error } = await supabase
        .from('products')
        .select(`
          *,
          product_images (*)
        `)
        .eq('id', id)
        .eq('status', 'active')
        .maybeSingle();

      if (error) throw error;
      
      if (!data) {
        toast.error('Sản phẩm không tồn tại');
        navigate('/san-pham');
        return;
      }

      setProduct(data);
    } catch (error) {
      console.error('Error loading product:', error);
      toast.error('Không thể tải thông tin sản phẩm');
      navigate('/san-pham');
    } finally {
      setLoading(false);
    }
  };

  const loadReviews = async () => {
    try {
      const { data, error } = await supabase
        .from('reviews')
        .select('*')
        .eq('product_id', id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setReviews(data || []);
    } catch (error) {
      console.error('Error loading reviews:', error);
    }
  };

  const checkIfFavorite = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('favorites')
        .select('id')
        .eq('product_id', id)
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;
      setIsFavorite(!!data);
    } catch (error) {
      console.error('Error checking favorite:', error);
    }
  };

  const handleToggleFavorite = async () => {
    if (!user) {
      toast.error('Vui lòng đăng nhập để thêm vào yêu thích');
      return;
    }

    if (!product) return;

    setFavoriteLoading(true);
    try {
      if (isFavorite) {
        // Xóa khỏi danh sách yêu thích
        const { error } = await supabase
          .from('favorites')
          .delete()
          .eq('product_id', product.id)
          .eq('user_id', user.id);

        if (error) throw error;
        setIsFavorite(false);
        toast.success('Đã xóa khỏi danh sách yêu thích');
      } else {
        // Thêm vào danh sách yêu thích
        const { error } = await supabase
          .from('favorites')
          .insert({
            product_id: product.id,
            user_id: user.id,
            created_at: new Date().toISOString()
          });

        if (error) throw error;
        setIsFavorite(true);
        toast.success('Đã thêm vào danh sách yêu thích');
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
      toast.error('Có lỗi xảy ra khi cập nhật danh sách yêu thích');
    } finally {
      setFavoriteLoading(false);
    }
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    const shareData = {
      title: product?.name || 'Sản phẩm',
      text: product?.description || '',
      url: shareUrl,
    };

    try {
      if (navigator.share) {
        // Trình duyệt hỗ trợ Web Share API
        await navigator.share(shareData);
        toast.success('Đã chia sẻ sản phẩm');
      } else {
        // Fallback: copy link vào clipboard
        await navigator.clipboard.writeText(shareUrl);
        toast.success('Đã sao chép link vào clipboard');
      }
    } catch (error) {
      console.error('Error sharing:', error);
      // Nếu người dùng hủy chia sẻ, không hiển thị lỗi
      if (error instanceof Error && error.name !== 'AbortError') {
        toast.error('Có lỗi xảy ra khi chia sẻ');
      }
    }
  };

  // Hàm lấy tất cả hình ảnh của sản phẩm
  const getAllProductImages = () => {
    if (!product) return [];
    
    const images = [];
    
    // Lấy ảnh từ bảng product_images (nếu có)
    if (product.product_images && product.product_images.length > 0) {
      images.push(...product.product_images.map(img => img.image_url));
    }
    
    // Tương thích ngược: lấy ảnh từ image_url cũ (nếu có)
    if (product.image_url) {
      if (Array.isArray(product.image_url)) {
        images.push(...product.image_url.filter(url => url && url !== ''));
      } else if (typeof product.image_url === 'string' && product.image_url !== '') {
        images.push(product.image_url);
      }
    }
    
    // Loại bỏ các URL trùng lặp
    return [...new Set(images)];
  };

  const productImages = getAllProductImages();

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(price);
  };

  const handleAddToCart = () => {
    if (!product) return;
    
    if (product.stock_quantity <= 0) {
      toast.error('Sản phẩm đã hết hàng');
      return;
    }

    if (quantity > product.stock_quantity) {
      toast.error(`Chỉ còn lại ${product.stock_quantity} sản phẩm`);
      return;
    }

    addToCart(product, quantity);
    toast.success(`Đã thêm ${quantity} sản phẩm vào giỏ hàng`);
  };

  const handleBuyNow = () => {
    handleAddToCart();
    navigate('/thanh-toan');
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !product) {
      toast.error('Vui lòng đăng nhập để đánh giá');
      return;
    }

    setSubmittingReview(true);
    try {
      const { error } = await supabase
        .from('reviews')
        .insert({
          product_id: parseInt(id!),
          user_id: user.id,
          rating: newReview.rating,
          comment: newReview.comment,
          created_at: new Date().toISOString()
        });

      if (error) throw error;

      toast.success('Đánh giá của bạn đã được gửi!');
      setNewReview({ rating: 5, comment: '' });
      loadReviews();
    } catch (error) {
      console.error('Error submitting review:', error);
      toast.error('Có lỗi xảy ra khi gửi đánh giá');
    } finally {
      setSubmittingReview(false);
    }
  };

  const navigateImage = (direction: 'next' | 'prev') => {
    if (direction === 'next') {
      setSelectedImageIndex((prev) => 
        prev === productImages.length - 1 ? 0 : prev + 1
      );
    } else {
      setSelectedImageIndex((prev) => 
        prev === 0 ? productImages.length - 1 : prev - 1
      );
    }
  };

  const averageRating = reviews.length > 0 
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length 
    : 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  if (!product) {
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center space-x-2 text-sm text-gray-500 mb-6">
        <Link to="/" className="hover:text-gray-700">Trang chủ</Link>
        <span>/</span>
        <Link to="/san-pham" className="hover:text-gray-700">Sản phẩm</Link>
        <span>/</span>
        <span className="text-gray-900">{product.name}</span>
      </nav>

      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center text-gray-600 hover:text-gray-900 transition-colors mb-6"
      >
        <ArrowLeft size={20} className="mr-2" />
        Quay lại
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Product Images */}
        <div className="space-y-4">
          {/* Main Image */}
          <div 
            className="aspect-square bg-gray-100 rounded-lg overflow-hidden cursor-zoom-in"
            onClick={() => productImages.length > 0 && setLightboxOpen(true)}
          >
            {productImages.length > 0 ? (
              <img
                src={productImages[selectedImageIndex]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gray-200">
                <ShoppingBag className="h-24 w-24 text-gray-400" />
              </div>
            )}
          </div>

          {/* Thumbnail Gallery */}
          {productImages.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {productImages.map((image, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImageIndex(index)}
                  className={`aspect-square rounded-md overflow-hidden border-2 ${
                    selectedImageIndex === index 
                      ? 'border-black' 
                      : 'border-transparent hover:border-gray-300'
                  }`}
                >
                  <img
                    src={image}
                    alt={`${product.name} ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{product.name}</h1>
            
            {/* Rating */}
            <div className="flex items-center space-x-2 mb-4">
              <div className="flex items-center">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-5 w-5 ${
                      i < Math.floor(averageRating)
                        ? 'fill-current text-yellow-400'
                        : 'text-gray-300'
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm text-gray-500">
                ({averageRating.toFixed(1)}) • {reviews.length} đánh giá
              </span>
            </div>

            {/* Price */}
            <div className="flex items-center space-x-4 mb-4">
              {product.sale_price && product.sale_price < product.price ? (
                <>
                  <span className="text-3xl font-bold text-red-600">
                    {formatPrice(product.sale_price)}
                  </span>
                  <span className="text-xl text-gray-400 line-through">
                    {formatPrice(product.price)}
                  </span>
                  <span className="bg-red-100 text-red-800 text-sm px-2 py-1 rounded">
                    Giảm {Math.round(((product.price - product.sale_price) / product.price) * 100)}%
                  </span>
                </>
              ) : (
                <span className="text-3xl font-bold text-gray-900">
                  {formatPrice(product.price)}
                </span>
              )}
            </div>

            {/* Stock Status */}
            <div className="mb-6">
              {product.stock_quantity > 0 ? (
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                  <span className="text-green-600 font-medium">Còn hàng ({product.stock_quantity} sản phẩm)</span>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-red-400 rounded-full"></div>
                  <span className="text-red-600 font-medium">Hết hàng</span>
                </div>
              )}
            </div>
          </div>

          {/* Quantity Selector */}
          {product.stock_quantity > 0 && (
            <div className="flex items-center space-x-4">
              <span className="text-gray-700 font-medium">Số lượng:</span>
              <div className="flex items-center border border-gray-300 rounded-md">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-2 text-gray-500 hover:text-gray-700"
                >
                  <Minus size={16} />
                </button>
                <span className="px-4 py-2 text-center min-w-[3rem]">{quantity}</span>
                <button
                  onClick={() => setQuantity(Math.min(product.stock_quantity, quantity + 1))}
                  className="p-2 text-gray-500 hover:text-gray-700"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-3">
            {product.stock_quantity > 0 ? (
              <>
                <button
                  onClick={handleBuyNow}
                  className="w-full bg-black text-white py-3 px-6 rounded-md font-semibold hover:bg-gray-800 transition-colors"
                >
                  Mua ngay
                </button>
                <button
                  onClick={handleAddToCart}
                  className="w-full bg-gray-100 text-gray-900 py-3 px-6 rounded-md font-semibold hover:bg-gray-200 transition-colors"
                >
                  Thêm vào giỏ hàng
                </button>
              </>
            ) : (
              <button
                disabled
                className="w-full bg-gray-300 text-gray-500 py-3 px-6 rounded-md font-semibold cursor-not-allowed"
              >
                Hết hàng
              </button>
            )}
            
            <div className="flex space-x-3">
              <button 
                onClick={handleToggleFavorite}
                disabled={favoriteLoading}
                className={`flex-1 border py-2 px-4 rounded-md transition-colors flex items-center justify-center ${
                  isFavorite
                    ? 'border-red-300 bg-red-50 text-red-600 hover:bg-red-100'
                    : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                } ${favoriteLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <Heart 
                  size={16} 
                  className="mr-2" 
                  fill={isFavorite ? "currentColor" : "none"}
                />
                {isFavorite ? 'Đã thích' : 'Yêu thích'}
              </button>
              <button 
                onClick={handleShare}
                className="flex-1 border border-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-50 transition-colors flex items-center justify-center"
              >
                <Share2 size={16} className="mr-2" />
                Chia sẻ
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightboxOpen && productImages.length > 0 && (
        <div className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4">
          <button
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 text-white p-2"
          >
            <X size={24} />
          </button>
          
          <div className="relative max-w-4xl w-full max-h-full">
            <img
              src={productImages[selectedImageIndex]}
              alt={product.name}
              className="w-full h-full object-contain max-h-[80vh]"
            />
            
            {productImages.length > 1 && (
              <>
                <button
                  onClick={() => navigateImage('prev')}
                  className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-20 text-white p-2 rounded-full hover:bg-opacity-40 transition-all"
                >
                  <ChevronLeft size={24} />
                </button>
                <button
                  onClick={() => navigateImage('next')}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-20 text-white p-2 rounded-full hover:bg-opacity-40 transition-all"
                >
                  <ChevronRight size={24} />
                </button>
              </>
            )}
            
            <div className="absolute bottom-4 left-0 right-0 flex justify-center">
              <div className="bg-black bg-opacity-50 text-white px-3 py-1 rounded-full text-sm">
                {selectedImageIndex + 1} / {productImages.length}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Product Details Tabs */}
      <div className="mt-16">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8">
            <button
              onClick={() => setSelectedTab('description')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                selectedTab === 'description'
                  ? 'border-black text-black'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Mô tả
            </button>
            <button
              onClick={() => setSelectedTab('reviews')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                selectedTab === 'reviews'
                  ? 'border-black text-black'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Đánh giá ({reviews.length})
            </button>
          </nav>
        </div>

        <div className="py-8">
          {selectedTab === 'description' && (
            <div className="prose max-w-none">
              {product.description ? (
                <div className="text-gray-700 leading-relaxed">
                  {product.description.split('\n').map((paragraph, index) => (
                    <p key={index} className="mb-4">{paragraph}</p>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">Chưa có mô tả chi tiết cho sản phẩm này.</p>
              )}
            </div>
          )}

          {selectedTab === 'reviews' && (
            <div className="space-y-8">
              {/* Add Review Form */}
              {user && (
                <div className="bg-gray-50 p-6 rounded-lg">
                  <h3 className="text-lg font-semibold mb-4">Đánh giá sản phẩm</h3>
                  <form onSubmit={handleSubmitReview} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Xếp hạng
                      </label>
                      <div className="flex items-center space-x-1">
                        {[1, 2, 3, 4, 5].map((rating) => (
                          <button
                            key={rating}
                            type="button"
                            onClick={() => setNewReview({ ...newReview, rating })}
                            className="p-1"
                          >
                            <Star
                              className={`h-6 w-6 ${
                                rating <= newReview.rating
                                  ? 'fill-current text-yellow-400'
                                  : 'text-gray-300'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Bình luận
                      </label>
                      <textarea
                        value={newReview.comment}
                        onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                        placeholder="Chia sẻ cảm nhận của bạn về sản phẩm..."
                        rows={4}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-black focus:border-black"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={submittingReview}
                      className="bg-black text-white py-2 px-4 rounded-md hover:bg-gray-800 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                      {submittingReview ? 'Gửi đánh giá...' : 'Gửi đánh giá'}
                    </button>
                  </form>
                </div>
              )}

              {/* Reviews List */}
              {reviews.length === 0 ? (
                <div className="text-center py-8">
                  <Star className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">Chưa có đánh giá nào cho sản phẩm này</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {reviews.map((review) => (
                    <div key={review.id} className="border-b border-gray-200 pb-6">
                      <div className="flex items-center space-x-2 mb-2">
                        <div className="flex items-center">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`h-4 w-4 ${
                                i < review.rating
                                  ? 'fill-current text-yellow-400'
                                  : 'text-gray-300'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-sm text-gray-500">
                          {new Date(review.created_at).toLocaleDateString('vi-VN')}
                        </span>
                      </div>
                      {review.comment && (
                        <p className="text-gray-700 leading-relaxed">{review.comment}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}