import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit, Trash2, Upload, Image as ImageIcon, Eye, Filter, X, Star } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

// Định nghĩa types
export interface Category {
  id: number;
  name: string;
  description: string | null;
  created_at: string;
}

export interface ProductImage {
  id: number;
  product_id: number;
  image_url: string;
  is_primary: boolean;
  created_at: string;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  sale_price: number | null;
  category_id: number;
  stock_quantity: number;
  image_url: string | string[] | null; // Có thể là string, mảng string hoặc null
  is_featured: boolean;
  status: string;
  created_at: string;
  updated_at: string;
  product_images?: ProductImage[];
}

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    sale_price: '',
    category_id: '',
    stock_quantity: '',
    is_featured: false,
    status: 'active'
  });
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [existingImages, setExistingImages] = useState<ProductImage[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    loadProducts();
  }, [searchTerm, selectedCategory, selectedStatus]);

  const loadData = async () => {
    try {
      // Load categories
      const { data: categoriesData, error: categoriesError } = await supabase
        .from('categories')
        .select('*')
        .order('name', { ascending: true });

      if (categoriesError) throw categoriesError;
      setCategories(categoriesData || []);
    } catch (error) {
      console.error('Error loading categories:', error);
      toast.error('Không thể tải danh mục sản phẩm');
    }
  };

  const loadProducts = async () => {
    try {
      setLoading(true);
      let query = supabase
        .from('products')
        .select(`
          *,
          product_images (*)
        `)
        .order('created_at', { ascending: false });

      // Apply filters
      if (searchTerm) {
        query = query.ilike('name', `%${searchTerm}%`);
      }
      if (selectedCategory) {
        query = query.eq('category_id', parseInt(selectedCategory));
      }
      if (selectedStatus) {
        query = query.eq('status', selectedStatus);
      }

      const { data, error } = await query;
      if (error) throw error;

      // Xử lý dữ liệu sản phẩm để đảm bảo tương thích
      const processedProducts = (data || []).map(product => {
        // Nếu sản phẩm có image_url dạng mảng nhưng không có product_images
        if (Array.isArray(product.image_url) && product.image_url.length > 0 && 
            (!product.product_images || product.product_images.length === 0)) {
          return {
            ...product,
            product_images: product.image_url.map((url, index) => ({
              id: -index - 1, // ID tạm
              product_id: product.id,
              image_url: url,
              is_primary: index === 0,
              created_at: product.created_at
            }))
          };
        }
        
        // Nếu sản phẩm có image_url dạng string nhưng không có product_images
        if (typeof product.image_url === 'string' && product.image_url !== '' && 
            (!product.product_images || product.product_images.length === 0)) {
          return {
            ...product,
            product_images: [{
              id: -1, // ID tạm
              product_id: product.id,
              image_url: product.image_url,
              is_primary: true,
              created_at: product.created_at
            }]
          };
        }
        
        return product;
      });

      setProducts(processedProducts);
    } catch (error) {
      console.error('Error loading products:', error);
      toast.error('Không thể tải danh sách sản phẩm');
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(price);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newFiles = Array.from(files).slice(0, 5 - imageFiles.length - existingImages.length);
    const newPreviews: string[] = [];

    newFiles.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        newPreviews.push(reader.result as string);
        if (newPreviews.length === newFiles.length) {
          setImagePreviews(prev => [...prev, ...newPreviews]);
        }
      };
      reader.readAsDataURL(file);
    });

    setImageFiles(prev => [...prev, ...newFiles]);
  };

  const removeImage = (index: number) => {
    setImageFiles(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const removeExistingImage = async (imageId: number) => {
    try {
      // Chỉ xóa ảnh thật từ database, không xóa ảnh cũ (có id âm)
      if (imageId > 0) {
        const { error } = await supabase
          .from('product_images')
          .delete()
          .eq('id', imageId);

        if (error) throw error;
      }

      setExistingImages(prev => prev.filter(img => img.id !== imageId));
      toast.success('Xóa hình ảnh thành công');
    } catch (error) {
      console.error('Error deleting image:', error);
      toast.error('Không thể xóa hình ảnh');
    }
  };

  const setPrimaryImage = async (imageId: number) => {
    try {
      // Cập nhật tất cả ảnh của sản phẩm này thành không phải primary
      const { error: resetError } = await supabase
        .from('product_images')
        .update({ is_primary: false })
        .eq('product_id', editingProduct?.id);

      if (resetError) throw resetError;

      // Đặt ảnh được chọn thành primary
      const { error: setPrimaryError } = await supabase
        .from('product_images')
        .update({ is_primary: true })
        .eq('id', imageId);

      if (setPrimaryError) throw setPrimaryError;

      // Cập nhật UI
      setExistingImages(prev => 
        prev.map(img => ({
          ...img,
          is_primary: img.id === imageId
        }))
      );

      toast.success('Đặt làm ảnh chính thành công');
    } catch (error) {
      console.error('Error setting primary image:', error);
      toast.error('Không thể đặt ảnh chính');
    }
  };

  const uploadImages = async (): Promise<string[]> => {
    if (imageFiles.length === 0) return [];

    setUploading(true);
    try {
      const uploadPromises = imageFiles.map(async (file) => {
        const fileName = `${Date.now()}-${file.name}`;
        const { data, error } = await supabase.storage
          .from('product-images')
          .upload(fileName, file);

        if (error) throw error;

        // Lấy URL công khai
        const { data: { publicUrl } } = supabase.storage
          .from('product-images')
          .getPublicUrl(fileName);

        return publicUrl;
      });

      const uploadedUrls = await Promise.all(uploadPromises);
      return uploadedUrls;
    } catch (error) {
      console.error('Error uploading images:', error);
      toast.error('Không thể tải lên hình ảnh');
      return [];
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.price || !formData.category_id) {
      toast.error('Vui lòng điền đầy đủ thông tin bắt buộc');
      return;
    }

    setSubmitting(true);
    try {
      // Upload new images if selected
      const uploadedUrls = await uploadImages();

      const productData = {
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        sale_price: formData.sale_price ? parseFloat(formData.sale_price) : null,
        category_id: parseInt(formData.category_id),
        stock_quantity: parseInt(formData.stock_quantity) || 0,
        is_featured: formData.is_featured,
        status: formData.status,
        updated_at: new Date().toISOString()
      };

      if (editingProduct) {
        // Update existing product
        const { error: productError } = await supabase
          .from('products')
          .update(productData)
          .eq('id', editingProduct.id);

        if (productError) throw productError;

        // Add new images
        if (uploadedUrls.length > 0) {
          const imageRecords = uploadedUrls.map((url, index) => ({
            product_id: editingProduct.id,
            image_url: url,
            is_primary: index === 0 && existingImages.filter(img => img.is_primary).length === 0
          }));

          const { error: imageError } = await supabase
            .from('product_images')
            .insert(imageRecords);

          if (imageError) throw imageError;
        }

        toast.success('Cập nhật sản phẩm thành công!');
      } else {
        // Create new product
        const { data: newProduct, error: productError } = await supabase
          .from('products')
          .insert({
            ...productData,
            created_at: new Date().toISOString()
          })
          .select()
          .single();

        if (productError) throw productError;

        // Add images
        if (uploadedUrls.length > 0) {
          const imageRecords = uploadedUrls.map((url, index) => ({
            product_id: newProduct.id,
            image_url: url,
            is_primary: index === 0
          }));

          const { error: imageError } = await supabase
            .from('product_images')
            .insert(imageRecords);

          if (imageError) throw imageError;
        }

        toast.success('Thêm sản phẩm thành công!');
      }

      resetForm();
      loadProducts();
    } catch (error) {
      console.error('Error saving product:', error);
      toast.error('Có lỗi xảy ra khi lưu sản phẩm');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = async (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description || '',
      price: product.price.toString(),
      sale_price: product.sale_price?.toString() || '',
      category_id: product.category_id.toString(),
      stock_quantity: product.stock_quantity.toString(),
      is_featured: product.is_featured,
      status: product.status
    });
    
    // Load existing images for this product
    try {
      let images: ProductImage[] = [];
      
      // Nếu có product_images, sử dụng chúng
      if (product.product_images && product.product_images.length > 0) {
        images = product.product_images;
      } 
      // Nếu không có product_images nhưng có image_url (tương thích ngược)
      else if (product.image_url) {
        if (Array.isArray(product.image_url)) {
          images = product.image_url.map((url, index) => ({
            id: -index - 1, // ID tạm
            product_id: product.id,
            image_url: url,
            is_primary: index === 0,
            created_at: product.created_at
          }));
        } else if (typeof product.image_url === 'string' && product.image_url !== '') {
          images = [{
            id: -1, // ID tạm
            product_id: product.id,
            image_url: product.image_url,
            is_primary: true,
            created_at: product.created_at
          }];
        }
      }
      
      setExistingImages(images);
    } catch (error) {
      console.error('Error loading product images:', error);
      toast.error('Không thể tải hình ảnh sản phẩm');
    }
    
    setShowModal(true);
  };

  const handleDelete = async (product: Product) => {
    if (!confirm(`Bạn có chắc chắn muốn xóa sản phẩm "${product.name}"?`)) {
      return;
    }

    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', product.id);

      if (error) throw error;
      
      toast.success('Xóa sản phẩm thành công!');
      loadProducts();
    } catch (error) {
      console.error('Error deleting product:', error);
      toast.error('Không thể xóa sản phẩm');
    }
  };

  const resetForm = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      description: '',
      price: '',
      sale_price: '',
      category_id: '',
      stock_quantity: '',
      is_featured: false,
      status: 'active'
    });
    setImageFiles([]);
    setImagePreviews([]);
    setExistingImages([]);
    setShowModal(false);
  };

  const getCategoryName = (categoryId: number) => {
    const category = categories.find(cat => cat.id === categoryId);
    return category?.name || 'Không xác định';
  };

  const getPrimaryImage = (product: Product) => {
    // Ưu tiên sử dụng product_images
    if (product.product_images && product.product_images.length > 0) {
      const primaryImage = product.product_images.find(img => img.is_primary);
      return primaryImage || product.product_images[0];
    }
    
    // Tương thích ngược: sử dụng image_url cũ nếu có
    if (product.image_url) {
      if (Array.isArray(product.image_url) && product.image_url.length > 0) {
        return {
          id: -1,
          product_id: product.id,
          image_url: product.image_url[0],
          is_primary: true,
          created_at: product.created_at
        };
      } else if (typeof product.image_url === 'string' && product.image_url !== '') {
        return {
          id: -1,
          product_id: product.id,
          image_url: product.image_url,
          is_primary: true,
          created_at: product.created_at
        };
      }
    }
    
    return null;
  };

  const getImageCount = (product: Product) => {
    // Ưu tiên sử dụng product_images
    if (product.product_images && product.product_images.length > 0) {
      return product.product_images.length;
    }
    
    // Tương thích ngược: sử dụng image_url cũ nếu có
    if (product.image_url) {
      if (Array.isArray(product.image_url)) {
        return product.image_url.length;
      } else if (typeof product.image_url === 'string' && product.image_url !== '') {
        return 1;
      }
    }
    
    return 0;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Quản lý sản phẩm</h1>
          <p className="text-gray-600">Quản lý danh sách sản phẩm trong cửa hàng</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-black text-white px-4 py-2 rounded-md hover:bg-gray-800 transition-colors flex items-center"
        >
          <Plus size={20} className="mr-2" />
          Thêm sản phẩm
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Tìm kiếm sản phẩm..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-black focus:border-black"
            />
          </div>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-black focus:border-black"
          >
            <option value="">Tất cả danh mục</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-black focus:border-black"
          >
            <option value="">Tất cả trạng thái</option>
            <option value="active">Hoạt động</option>
            <option value="inactive">Ngừng hoạt động</option>
          </select>
          <button
            onClick={() => {
              setSearchTerm('');
              setSelectedCategory('');
              setSelectedStatus('');
            }}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors flex items-center justify-center"
          >
            <Filter size={16} className="mr-2" />
            Xóa bộ lọc
          </button>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Sản phẩm
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Danh mục
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Giá
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tồn kho
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Trạng thái
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {products.map((product) => {
                  const primaryImage = getPrimaryImage(product);
                  const imageCount = product.product_images?.length || 
                                    (product.image_url ? 1 : 0);
                  
                  return (
                    <tr key={product.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-12 h-12 bg-gray-200 rounded-lg overflow-hidden mr-4">
                            {primaryImage ? (
                              <img
                                src={primaryImage.image_url}
                                alt={product.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <ImageIcon className="h-6 w-6 text-gray-400" />
                              </div>
                            )}
                          </div>
                          <div>
                            <div className="text-sm font-medium text-gray-900">{product.name}</div>
                            <div className="flex items-center mt-1">
                              {product.is_featured && (
                                <span className="inline-block px-2 py-1 text-xs bg-yellow-100 text-yellow-800 rounded-full mr-1">
                                  Nổi bật
                                </span>
                              )}
                              {imageCount > 1 && (
                                <span className="inline-block px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                                  +{imageCount - 1} ảnh
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {getCategoryName(product.category_id)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {product.sale_price && product.sale_price < product.price ? (
                            <>
                              <span className="font-medium text-red-600">{formatPrice(product.sale_price)}</span>
                              <br />
                              <span className="text-gray-400 line-through text-xs">{formatPrice(product.price)}</span>
                            </>
                          ) : (
                            <span className="font-medium">{formatPrice(product.price)}</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-block px-2 py-1 text-xs rounded-full ${
                          product.stock_quantity === 0
                            ? 'bg-red-100 text-red-800'
                            : product.stock_quantity <= 5
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-green-100 text-green-800'
                        }`}>
                          {product.stock_quantity === 0 ? 'Hết hàng' : product.stock_quantity}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-block px-2 py-1 text-xs rounded-full ${
                          product.status === 'active'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {product.status === 'active' ? 'Hoạt động' : 'Ngừng'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => handleEdit(product)}
                            className="text-blue-600 hover:text-blue-900 p-1"
                          >
                            <Edit size={16} />
                          </button>
                          <button
                            onClick={() => handleDelete(product)}
                            className="text-red-600 hover:text-red-900 p-1"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {!loading && products.length === 0 && (
          <div className="text-center py-12">
            <ImageIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">Không tìm thấy sản phẩm nào</p>
            <button
              onClick={() => setShowModal(true)}
              className="mt-4 bg-black text-white px-4 py-2 rounded-md hover:bg-gray-800 transition-colors"
            >
              Thêm sản phẩm mới
            </button>
          </div>
        )}
      </div>

      {/* Add/Edit Product Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold">
                {editingProduct ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới'}
              </h2>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tên sản phẩm *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-black focus:border-black"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Danh mục *
                  </label>
                  <select
                    name="category_id"
                    value={formData.category_id}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-black focus:border-black"
                  >
                    <option value="">Chọn danh mục</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mô tả
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-black focus:border-black"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Giá gốc *
                  </label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    required
                    min="0"
                    step="1000"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-black focus:border-black"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Giá khuyến mãi
                  </label>
                  <input
                    type="number"
                    name="sale_price"
                    value={formData.sale_price}
                    onChange={handleInputChange}
                    min="0"
                    step="1000"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-black focus:border-black"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Số lượng tồn kho
                  </label>
                  <input
                    type="number"
                    name="stock_quantity"
                    value={formData.stock_quantity}
                    onChange={handleInputChange}
                    min="0"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-black focus:border-black"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Hình ảnh sản phẩm (Tối đa 5 ảnh)
                </label>
                
                {/* Hiển thị ảnh hiện có */}
                {existingImages.length > 0 && (
                  <div className="mb-4">
                    <p className="text-sm text-gray-600 mb-2">Ảnh hiện có:</p>
                    <div className="flex flex-wrap gap-2">
                      {existingImages.map((image) => (
                        <div key={image.id} className="relative group">
                          <img
                            src={image.image_url}
                            alt="Product"
                            className="w-20 h-20 object-cover rounded-lg"
                          />
                          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 flex items-center justify-center rounded-lg transition-all">
                            <div className="opacity-0 group-hover:opacity-100 flex space-x-1">
                              <button
                                type="button"
                                onClick={() => image.id > 0 && removeExistingImage(image.id)}
                                className="bg-red-500 text-white rounded-full p-1"
                                disabled={image.id < 0}
                                title={image.id < 0 ? "Không thể xóa ảnh cũ" : "Xóa ảnh"}
                              >
                                <X size={14} />
                              </button>
                              <button
                                type="button"
                                onClick={() => image.id > 0 && setPrimaryImage(image.id)}
                                className={`${image.is_primary ? 'bg-yellow-500' : 'bg-blue-500'} text-white rounded-full p-1`}
                                disabled={image.id < 0}
                                title={image.is_primary ? "Ảnh chính" : "Đặt làm ảnh chính"}
                              >
                                <Star size={14} fill={image.is_primary ? "white" : "none"} />
                              </button>
                            </div>
                          </div>
                          {image.is_primary && (
                            <span className="absolute bottom-1 left-1 bg-blue-500 text-white text-xs px-1 rounded">
                              Chính
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {/* Hiển thị ảnh xem trước */}
                {imagePreviews.length > 0 && (
                  <div className="mb-4">
                    <p className="text-sm text-gray-600 mb-2">Ảnh mới:</p>
                    <div className="flex flex-wrap gap-2">
                      {imagePreviews.map((preview, index) => (
                        <div key={index} className="relative">
                          <img
                            src={preview}
                            alt={`Preview ${index + 1}`}
                            className="w-20 h-20 object-cover rounded-lg"
                          />
                          <button
                            type="button"
                            onClick={() => removeImage(index)}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {/* Input upload ảnh */}
                {existingImages.length + imageFiles.length < 5 && (
                  <div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      multiple
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-black focus:border-black"
                    />
                    <p className="text-xs text-gray-500 mt-1">Chọn nhiều ảnh bằng cách giữ Ctrl hoặc Command</p>
                  </div>
                )}
                
                <p className="text-sm text-gray-500 mt-1">
                  Đã chọn: {existingImages.length + imageFiles.length}/5 ảnh
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Trạng thái
                  </label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-black focus:border-black"
                  >
                    <option value="active">Hoạt động</option>
                    <option value="inactive">Ngừng hoạt động</option>
                  </select>
                </div>
                <div className="flex items-center pt-6">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="is_featured"
                      checked={formData.is_featured}
                      onChange={handleInputChange}
                      className="mr-2"
                    />
                    <span className="text-sm font-medium text-gray-700">Sản phẩm nổi bật</span>
                  </label>
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-6">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submitting || uploading}
                  className="px-4 py-2 bg-black text-white rounded-md hover:bg-gray-800 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center"
                >
                  {(submitting || uploading) && (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  )}
                  {submitting ? 'Lưu...' : uploading ? 'Tải hình...' : editingProduct ? 'Cập nhật' : 'Thêm'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}