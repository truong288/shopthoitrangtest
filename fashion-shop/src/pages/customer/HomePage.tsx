import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Star, ShoppingBag, Heart, Eye } from 'lucide-react';
import { supabase, Product, Category } from '@/lib/supabase';
import { useCart } from '@/contexts/CartContext';
import { toast } from 'sonner';

// Interface để tránh TypeScript báo lỗi
interface HeroSection {
  id: string;
  title: string;
  subtitle: string;
  image_url: string;
  text_style: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [heroSections, setHeroSections] = useState<HeroSection[]>([]);
  const [loading, setLoading] = useState(true);
  const [heroLoading, setHeroLoading] = useState(true);
  const { addToCart } = useCart();

  useEffect(() => {
    loadData();
    loadHeroSections();
  }, []);

  // Hàm tải dữ liệu cho sản phẩm nổi bật và các danh mục
  const loadData = async () => {
    try {
      const { data: products, error: productsError } = await supabase
        .from('products')
        .select('*')
        .eq('status', 'active')
        .eq('is_featured', true)
        .order('created_at', { ascending: false })
        .limit(8);

      if (productsError) throw productsError;

      const { data: categoriesData, error: categoriesError } = await supabase
        .from('categories')
        .select('*')
        .order('created_at', { ascending: true });

      if (categoriesError) throw categoriesError;

      setFeaturedProducts(products || []);
      setCategories(categoriesData || []);
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Không thể tải dữ liệu trang chủ');
    } finally {
      setLoading(false);
    }
  };

  // Hàm tải Hero Sections
  const loadHeroSections = async () => {
    try {
      setHeroLoading(true);
      const { data, error } = await supabase
        .from('hero_sections')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: true });

      if (error) throw error;
      setHeroSections(data || []);
    } catch (error) {
      console.error('Error loading hero sections:', error);
      toast.error('Không thể tải hero sections');
    } finally {
      setHeroLoading(false);
    }
  };

  // Định dạng giá trị thành tiền VND
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(price);
  };

  // Thêm sản phẩm vào giỏ hàng
  const handleAddToCart = (product: Product) => {
    if (product.stock_quantity <= 0) {
      toast.error('Sản phẩm đã hết hàng');
      return;
    }
    addToCart(product);
    toast.success('Đã thêm sản phẩm vào giỏ hàng');
  };

  // Nếu đang tải dữ liệu, hiển thị loading spinner
  if (loading || heroLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <div>
      {/* Hero Section - Dynamic từ database */}
      {!heroLoading && heroSections.length > 0 ? (
        heroSections.map((hero) => (
          <section key={hero.id} className="relative bg-gradient-to-r from-gray-900 to-black text-white">
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${hero.image_url})` }} // Sử dụng image_url từ database
            ></div>
            <div className="absolute inset-0 bg-black opacity-50"></div>
            <div className="relative container mx-auto px-4 py-24 text-center">
              <h1 className="text-5xl font-bold mb-6">{hero.title}</h1>
              <p className="text-xl mb-8 text-gray-300">{hero.subtitle}</p>
              <Link
                to="/san-pham"
                className="inline-flex items-center bg-white text-black px-8 py-4 rounded-md font-semibold hover:bg-gray-100 transition-colors"
              >
                Khám phá ngay
                <ChevronRight className="ml-2 h-5 w-5" />
              </Link>
            </div>
          </section>
        ))
      ) : (
        <section className="relative bg-gradient-to-r from-gray-900 to-black text-white">
          <div className="absolute inset-0 bg-black opacity-50"></div>
          <div className="relative container mx-auto px-4 py-24 text-center">
            <h1 className="text-5xl font-bold mb-6">
              Thời Trang <span className="text-yellow-400">Hiện Đại</span>
            </h1>
            <p className="text-xl mb-8 text-gray-300">
              Khám phá bộ sưu tập thời trang mới nhất với phong cách sang trọng và tối giản.
            </p>
            <Link
              to="/san-pham"
              className="inline-flex items-center bg-white text-black px-8 py-4 rounded-md font-semibold hover:bg-gray-100 transition-colors"
            >
              Khám phá ngay
              <ChevronRight className="ml-2 h-5 w-5" />
            </Link>
          </div>
        </section>
      )}

      {/* Categories Section - CHỈ HIỂN THỊ 2 DANH MỤC ĐẦU TIÊN */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Danh Mục Sản Phẩm</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Chúng tôi cung cấp đa dạng các sản phẩm thời trang cho cả nam và nữ
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Sửa ở đây: thêm .slice(0, 2) để chỉ lấy 2 danh mục đầu tiên */}
            {categories.slice(0, 2).map((category) => (
              <Link
                key={category.id}
                to={`/san-pham?category=${category.slug}`}
                className="group relative overflow-hidden rounded-xl bg-white shadow-lg hover:shadow-xl transition-shadow"
              >
                <div className="aspect-[4/3] relative overflow-hidden">
                  {category.image_url ? (
                    <img
                      src={category.image_url}
                      alt={category.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 group-hover:from-gray-200 group-hover:to-gray-300 transition-colors flex items-center justify-center">
                      <div className="text-center">
                        <h3 className="text-2xl font-bold text-gray-900 mb-2">{category.name}</h3>
                        <p className="text-gray-600">{category.description}</p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                  <span className="bg-white text-black px-6 py-2 rounded-md font-medium">
                    Xem sản phẩm
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Sản Phẩm Nổi Bật</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Những sản phẩm được yêu thích nhất với chất lượng cao và thiết kế hiện đại
            </p>
          </div>

          {featuredProducts.length === 0 ? (
            <div className="text-center py-12">
              <ShoppingBag className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">Chưa có sản phẩm nổi bật nào</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.map((product) => (
                <div key={product.id} className="group bg-white rounded-lg shadow-sm hover:shadow-lg transition-shadow border border-gray-100">
                  <div className="relative aspect-square overflow-hidden rounded-t-lg bg-gray-100">
                    {product.image_url ? (
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gray-200">
                        <ShoppingBag className="h-12 w-12 text-gray-400" />
                      </div>
                    )}

                    {product.stock_quantity <= 0 && (
                      <div className="absolute top-2 left-2 bg-red-500 text-white text-xs px-2 py-1 rounded">
                        Hết hàng
                      </div>
                    )}

                    {product.sale_price && product.sale_price < product.price && (
                      <div className="absolute top-2 right-2 bg-red-500 text-white text-xs px-2 py-1 rounded">
                        -{Math.round(((product.price - product.sale_price) / product.price) * 100)}%
                      </div>
                    )}

                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                      <div className="flex space-x-2">
                        <Link
                          to={`/san-pham/${product.id}`}
                          className="bg-white text-gray-900 p-2 rounded-full hover:bg-gray-100 transition-colors"
                        >
                          <Eye size={16} />
                        </Link>
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            handleAddToCart(product);
                          }}
                          disabled={product.stock_quantity <= 0}
                          className="bg-white text-gray-900 p-2 rounded-full hover:bg-gray-100 transition-colors disabled:bg-gray-200 disabled:text-gray-400"
                        >
                          <ShoppingBag size={16} />
                        </button>
                        <button className="bg-white text-gray-900 p-2 rounded-full hover:bg-gray-100 transition-colors">
                          <Heart size={16} />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="p-4">
                    <Link to={`/san-pham/${product.id}`}>
                      <h3 className="font-semibold text-gray-900 mb-2 hover:text-gray-700 transition-colors">
                        {product.name}
                      </h3>
                    </Link>

                    <div className="flex items-center space-x-2 mb-3">
                      {product.sale_price && product.sale_price < product.price ? (
                        <>
                          <span className="text-lg font-bold text-red-600">
                            {formatPrice(product.sale_price)}
                          </span>
                          <span className="text-sm text-gray-700 line-through">
                            {formatPrice(product.price)}
                          </span>
                        </>
                      ) : (
                        <span className="text-lg font-bold text-gray-900">
                          {formatPrice(product.price)}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center mb-3">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-current text-yellow-400" />
                      ))}
                      <span className="text-sm text-gray-700 ml-2">(4.5)</span>
                    </div>

                    <button
                      onClick={() => handleAddToCart(product)}
                      disabled={product.stock_quantity <= 0}
                      className="w-full bg-black text-white py-2 px-4 rounded-md hover:bg-gray-800 transition-colors disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed font-medium"
                    >
                      {product.stock_quantity <= 0 ? 'Hết hàng' : 'Thêm vào giỏ'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="text-center mt-12">
            <Link
              to="/san-pham"
              className="inline-flex items-center bg-gray-100 text-gray-900 px-8 py-3 rounded-md font-medium hover:bg-gray-200 transition-colors"
            >
              Xem tất cả sản phẩm
              <ChevronRight className="ml-2 h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}