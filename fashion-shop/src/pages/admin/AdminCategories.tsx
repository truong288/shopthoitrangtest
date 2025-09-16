import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Upload, Image, Save, Type, ImageIcon } from 'lucide-react';
import { supabase, Category } from '@/lib/supabase';
import { toast } from 'sonner';

// Thêm interface cho Hero Section
interface HeroSection {
  id?: string;
  title: string;
  subtitle: string;
  image_url: string;
  text_style: string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export default function AdminCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [heroSections, setHeroSections] = useState<HeroSection[]>([]);
  const [loading, setLoading] = useState(true);
  const [heroLoading, setHeroLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showHeroModal, setShowHeroModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [editingHero, setEditingHero] = useState<HeroSection | null>(null);
  const [uploading, setUploading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [heroSubmitting, setHeroSubmitting] = useState(false);
  
  // Form data cho category
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    is_active: true
  });
  
  // Form data cho hero section
  const [heroFormData, setHeroFormData] = useState({
    title: '',
    subtitle: '',
    text_style: 'default',
    is_active: true
  });

  useEffect(() => {
    loadCategories();
    loadHeroSections();
  }, []);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('created_at', { ascending: true });

      if (error) throw error;
      setCategories(data || []);
    } catch (error) {
      console.error('Error loading categories:', error);
      toast.error('Không thể tải danh mục');
    } finally {
      setLoading(false);
    }
  };

  const loadHeroSections = async () => {
    try {
      setHeroLoading(true);
      const { data, error } = await supabase
        .from('hero_sections')
        .select('*')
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

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleHeroInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setHeroFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setHeroFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleImageUpload = async (file: File, folder: string = 'category-images') => {
    try {
      setUploading(true);
      
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `${folder}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from(folder)
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from(folder)
        .getPublicUrl(filePath);

      return publicUrl;
    } catch (error) {
      console.error('Error uploading image:', error);
      toast.error('Lỗi khi upload ảnh');
      return null;
    } finally {
      setUploading(false);
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Vui lòng chọn file ảnh');
      return;
    }

    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      toast.error('Kích thước ảnh không được vượt quá 5MB');
      return;
    }

    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.slug) {
      toast.error('Vui lòng điền đầy đủ thông tin bắt buộc');
      return;
    }

    setSubmitting(true);
    try {
      let imageUrl = editingCategory?.image_url || '';

      if (selectedImage) {
        const uploadedUrl = await handleImageUpload(selectedImage);
        if (uploadedUrl) {
          imageUrl = uploadedUrl;
        }
      }

      const categoryData = {
        name: formData.name,
        slug: formData.slug,
        description: formData.description,
        is_active: formData.is_active,
        image_url: imageUrl,
        updated_at: new Date().toISOString()
      };

      if (editingCategory) {
        const { error } = await supabase
          .from('categories')
          .update(categoryData)
          .eq('id', editingCategory.id);

        if (error) throw error;
        toast.success('Cập nhật danh mục thành công!');
      } else {
        const { error } = await supabase
          .from('categories')
          .insert({
            ...categoryData,
            created_at: new Date().toISOString()
          });

        if (error) throw error;
        toast.success('Thêm danh mục thành công!');
      }

      resetForm();
      loadCategories();
    } catch (error) {
      console.error('Error saving category:', error);
      toast.error('Có lỗi xảy ra khi lưu danh mục');
    } finally {
      setSubmitting(false);
    }
  };

  const handleHeroSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!heroFormData.title) {
      toast.error('Vui lòng điền tiêu đề');
      return;
    }

    setHeroSubmitting(true);
    try {
      let imageUrl = editingHero?.image_url || '';

      if (selectedImage) {
        const uploadedUrl = await handleImageUpload(selectedImage, 'hero-images');
        if (uploadedUrl) {
          imageUrl = uploadedUrl;
        }
      }

      const heroData = {
        title: heroFormData.title,
        subtitle: heroFormData.subtitle,
        text_style: heroFormData.text_style,
        is_active: heroFormData.is_active,
        image_url: imageUrl,
        updated_at: new Date().toISOString()
      };

      if (editingHero && editingHero.id) {
        const { error } = await supabase
          .from('hero_sections')
          .update(heroData)
          .eq('id', editingHero.id);

        if (error) throw error;
        toast.success('Cập nhật hero section thành công!');
      } else {
        const { error } = await supabase
          .from('hero_sections')
          .insert({
            ...heroData,
            created_at: new Date().toISOString()
          });

        if (error) throw error;
        toast.success('Thêm hero section thành công!');
      }

      resetHeroForm();
      loadHeroSections();
    } catch (error) {
      console.error('Error saving hero section:', error);
      toast.error('Có lỗi xảy ra khi lưu hero section');
    } finally {
      setHeroSubmitting(false);
    }
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      slug: category.slug,
      description: category.description || '',
      is_active: category.is_active
    });
    setShowModal(true);
  };

  const handleHeroEdit = (hero: HeroSection) => {
    setEditingHero(hero);
    setHeroFormData({
      title: hero.title,
      subtitle: hero.subtitle || '',
      text_style: hero.text_style || 'default',
      is_active: hero.is_active
    });
    setImagePreview(hero.image_url || '');
    setShowHeroModal(true);
  };

  const handleDelete = async (category: Category) => {
    if (!confirm(`Bạn có chắc chắn muốn xóa danh mục "${category.name}"?`)) {
      return;
    }

    try {
      const { error } = await supabase
        .from('categories')
        .delete()
        .eq('id', category.id);

      if (error) throw error;
      
      toast.success('Xóa danh mục thành công!');
      loadCategories();
    } catch (error) {
      console.error('Error deleting category:', error);
      toast.error('Không thể xóa danh mục');
    }
  };

  const handleHeroDelete = async (hero: HeroSection) => {
    if (!confirm(`Bạn có chắc chắn muốn xóa hero section "${hero.title}"?`)) {
      return;
    }

    try {
      const { error } = await supabase
        .from('hero_sections')
        .delete()
        .eq('id', hero.id);

      if (error) throw error;
      
      toast.success('Xóa hero section thành công!');
      loadHeroSections();
    } catch (error) {
      console.error('Error deleting hero section:', error);
      toast.error('Không thể xóa hero section');
    }
  };

  const resetForm = () => {
    setEditingCategory(null);
    setFormData({
      name: '',
      slug: '',
      description: '',
      is_active: true
    });
    setSelectedImage(null);
    setImagePreview('');
    setShowModal(false);
  };

  const resetHeroForm = () => {
    setEditingHero(null);
    setHeroFormData({
      title: '',
      subtitle: '',
      text_style: 'default',
      is_active: true
    });
    setSelectedImage(null);
    setImagePreview('');
    setShowHeroModal(false);
  };

  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Quản lý Danh mục</h1>
        <p className="text-gray-600">Quản lý các danh mục sản phẩm</p>
      </div>

      {/* Hero Sections Management */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <div className="flex justify-between items-center">
            <div className="flex items-center">
              <ImageIcon className="h-6 w-6 text-gray-600 mr-3" />
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Hero Sections</h2>
                <p className="text-sm text-gray-600">Quản lý các banner hero trên trang chủ</p>
              </div>
            </div>
            <button
              onClick={() => setShowHeroModal(true)}
              className="bg-black text-white px-4 py-2 rounded-md hover:bg-gray-800 transition-colors flex items-center"
            >
              <Plus size={20} className="mr-2" />
              Thêm Hero Section
            </button>
          </div>
        </div>

        {heroLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ảnh
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tiêu đề
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Phong cách chữ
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
                {heroSections.map((hero) => (
                  <tr key={hero.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {hero.image_url && (
                        <img 
                          src={hero.image_url} 
                          alt={hero.title}
                          className="w-16 h-12 object-cover rounded-md border"
                        />
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {hero.title}
                      </div>
                      {hero.subtitle && (
                        <div className="text-sm text-gray-500">
                          {hero.subtitle}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 capitalize">
                      {hero.text_style}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-block px-2 py-1 text-xs rounded-full ${
                        hero.is_active
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {hero.is_active ? 'Hoạt động' : 'Tạm dừng'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => handleHeroEdit(hero)}
                          className="text-blue-600 hover:text-blue-900 p-1"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => handleHeroDelete(hero)}
                          className="text-red-600 hover:text-red-900 p-1"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!heroLoading && heroSections.length === 0 && (
          <div className="text-center py-12">
            <ImageIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">Chưa có hero section nào</p>
          </div>
        )}
      </div>

      {/* Categories Management */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <div className="flex justify-between items-center">
            <div className="flex items-center">
              <Image className="h-6 w-6 text-gray-600 mr-3" />
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Danh mục sản phẩm</h2>
                <p className="text-sm text-gray-600">Quản lý các danh mục của cửa hàng</p>
              </div>
            </div>
            <button
              onClick={() => setShowModal(true)}
              className="bg-black text-white px-4 py-2 rounded-md hover:bg-gray-800 transition-colors flex items-center"
            >
              <Plus size={20} className="mr-2" />
              Thêm danh mục
            </button>
          </div>
        </div>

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
                    Ảnh
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tên danh mục
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Slug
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
                {categories.map((category) => (
                  <tr key={category.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {category.image_url && (
                        <img 
                          src={category.image_url} 
                          alt={category.name}
                          className="w-12 h-12 object-cover rounded-md border"
                        />
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {category.name}
                      </div>
                      {category.description && (
                        <div className="text-sm text-gray-500">
                          {category.description}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {category.slug}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-block px-2 py-1 text-xs rounded-full ${
                        category.is_active
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {category.is_active ? 'Hoạt động' : 'Tạm dừng'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => handleEdit(category)}
                          className="text-blue-600 hover:text-blue-900 p-1"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(category)}
                          className="text-red-600 hover:text-red-900 p-1"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && categories.length === 0 && (
          <div className="text-center py-12">
            <Image className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">Chưa có danh mục nào</p>
          </div>
        )}
      </div>

      {/* Add/Edit Category Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold">
                {editingCategory ? 'Chỉnh sửa danh mục' : 'Thêm danh mục mới'}
              </h2>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tên danh mục *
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
                  Slug *
                </label>
                <input
                  type="text"
                  name="slug"
                  value={formData.slug}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-black focus:border-black"
                />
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

              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="is_active"
                  checked={formData.is_active}
                  onChange={handleInputChange}
                  className="mr-2"
                />
                <label className="text-sm font-medium text-gray-700">
                  Kích hoạt danh mục này
                </label>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ảnh danh mục
                </label>
                
                {(imagePreview || editingCategory?.image_url) && (
                  <div className="mb-3">
                    <img 
                      src={imagePreview || editingCategory?.image_url} 
                      alt="Preview" 
                      className="w-32 h-32 object-cover rounded-md border"
                    />
                  </div>
                )}
                
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageSelect}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  disabled={uploading}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Upload ảnh đại diện cho danh mục
                </p>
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
                  disabled={submitting}
                  className="px-4 py-2 bg-black text-white rounded-md hover:bg-gray-800 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center"
                >
                  {submitting && (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  )}
                  {submitting ? 'Lưu...' : editingCategory ? 'Cập nhật' : 'Thêm'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add/Edit Hero Section Modal */}
      {showHeroModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold">
                {editingHero ? 'Chỉnh sửa Hero Section' : 'Thêm Hero Section mới'}
              </h2>
            </div>
            
            <form onSubmit={handleHeroSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tiêu đề *
                </label>
                <input
                  type="text"
                  name="title"
                  value={heroFormData.title}
                  onChange={handleHeroInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-black focus:border-black"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phụ đề
                </label>
                <textarea
                  name="subtitle"
                  value={heroFormData.subtitle}
                  onChange={handleHeroInputChange}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-black focus:border-black"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phong cách chữ
                </label>
                <select
                  name="text_style"
                  value={heroFormData.text_style}
                  onChange={handleHeroInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-black focus:border-black"
                >
                  <option value="default">Mặc định</option>
                  <option value="light">Sáng</option>
                  <option value="dark">Tối</option>
                  <option value="bold">Đậm</option>
                  <option value="elegant">Thanh lịch</option>
                </select>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="is_active"
                  checked={heroFormData.is_active}
                  onChange={handleHeroInputChange}
                  className="mr-2"
                />
                <label className="text-sm font-medium text-gray-700">
                  Kích hoạt hero này
                </label>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ảnh hero
                </label>
                
                {(imagePreview || editingHero?.image_url) && (
                  <div className="mb-3">
                    <img 
                      src={imagePreview || editingHero?.image_url} 
                      alt="Preview" 
                      className="w-full h-48 object-cover rounded-md border"
                    />
                  </div>
                )}
                
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageSelect}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  disabled={uploading}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Upload ảnh cho hero section (tỷ lệ khuyến nghị: 16:9)
                </p>
              </div>

              <div className="flex justify-end space-x-3 pt-6">
                <button
                  type="button"
                  onClick={resetHeroForm}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={heroSubmitting}
                  className="px-4 py-2 bg-black text-white rounded-md hover:bg-gray-800 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center"
                >
                  {heroSubmitting && (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  )}
                  {heroSubmitting ? 'Lưu...' : editingHero ? 'Cập nhật' : 'Thêm'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}