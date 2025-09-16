import React, { useState, useEffect } from 'react';
import { User, Plus, Edit, Trash2, Shield, Search, Mail } from 'lucide-react';
import { supabase, Admin } from '@/lib/supabase';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';

export default function AdminAccounts() {
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState<Admin | null>(null);
  const [formData, setFormData] = useState({
    email: '',
    full_name: '',
    role: 'admin',
    is_super_admin: false,
    password: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const { user } = useAuth();
  const [currentAdmin, setCurrentAdmin] = useState<Admin | null>(null);

  useEffect(() => {
    loadAdmins();
    loadCurrentAdmin();
  }, []);

  const loadCurrentAdmin = async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('admins')
        .select('*')
        .eq('id', user.id)
        .single();
      
      if (error) throw error;
      setCurrentAdmin(data);
    } catch (error) {
      console.error('Error loading current admin:', error);
    }
  };

  const loadAdmins = async () => {
    try {
      setLoading(true);
      let query = supabase
        .from('admins')
        .select('*')
        .order('created_at', { ascending: false });

      if (searchTerm) {
        query = query.or(`full_name.ilike.%${searchTerm}%,email.ilike.%${searchTerm}%`);
      }

      const { data, error } = await query;
      if (error) throw error;
      
      setAdmins(data || []);
    } catch (error) {
      console.error('Error loading admins:', error);
      toast.error('Không thể tải danh sách admin');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      loadAdmins();
    }, 300);
    return () => clearTimeout(debounceTimer);
  }, [searchTerm]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.email || !formData.full_name) {
      toast.error('Vui lòng điền đầy đủ thông tin bắt buộc');
      return;
    }

    if (!editingAdmin && !formData.password) {
      toast.error('Vui lòng nhập mật khẩu cho tài khoản mới');
      return;
    }

    // Check if current user is super admin for certain actions
    if (!currentAdmin?.is_super_admin && (formData.is_super_admin || formData.role === 'super_admin')) {
      toast.error('Chỉ super admin mới có quyền tạo/chỉnh sửa super admin');
      return;
    }

    setSubmitting(true);
    try {
      if (editingAdmin) {
        // Update existing admin
        const updateData: any = {
          full_name: formData.full_name,
          role: formData.role,
          is_super_admin: formData.is_super_admin
        };

        const { error } = await supabase
          .from('admins')
          .update(updateData)
          .eq('id', editingAdmin.id);

        if (error) throw error;
        toast.success('Cập nhật thông tin admin thành công!');
      } else {
        // Create new admin
        // First create auth user
        const { data: authData, error: authError } = await supabase.auth.signUp({
          email: formData.email,
          password: formData.password
        });

        if (authError) throw authError;

        if (authData.user) {
          // Then create admin record
          const { error: adminError } = await supabase
            .from('admins')
            .insert({
              id: authData.user.id,
              email: formData.email,
              full_name: formData.full_name,
              role: formData.role,
              is_super_admin: formData.is_super_admin,
              created_at: new Date().toISOString()
            });

          if (adminError) throw adminError;
          toast.success('Tạo tài khoản admin thành công!');
        }
      }

      resetForm();
      loadAdmins();
    } catch (error: any) {
      console.error('Error saving admin:', error);
      if (error.message?.includes('already registered')) {
        toast.error('Email này đã được sử dụng');
      } else {
        toast.error('Có lỗi xảy ra khi lưu thông tin admin');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (admin: Admin) => {
    if (!currentAdmin?.is_super_admin && admin.is_super_admin) {
      toast.error('Chỉ super admin mới có quyền chỉnh sửa super admin');
      return;
    }

    setEditingAdmin(admin);
    setFormData({
      email: admin.email,
      full_name: admin.full_name,
      role: admin.role,
      is_super_admin: admin.is_super_admin,
      password: ''
    });
    setShowModal(true);
  };

  const handleDelete = async (admin: Admin) => {
    if (admin.id === user?.id) {
      toast.error('Không thể xóa tài khoản của chính mình');
      return;
    }

    if (!currentAdmin?.is_super_admin && admin.is_super_admin) {
      toast.error('Chỉ super admin mới có quyền xóa super admin');
      return;
    }

    if (!confirm(`Bạn có chắc chắn muốn xóa tài khoản admin "${admin.full_name}"?`)) {
      return;
    }

    try {
      // First delete from admins table
      const { error: adminError } = await supabase
        .from('admins')
        .delete()
        .eq('id', admin.id);

      if (adminError) throw adminError;
      
      // Note: In a real application, you would also need to delete the auth user
      // This might require a server-side function with service role access
      
      toast.success('Xóa tài khoản admin thành công!');
      loadAdmins();
    } catch (error) {
      console.error('Error deleting admin:', error);
      toast.error('Không thể xóa tài khoản admin');
    }
  };

  const resetForm = () => {
    setEditingAdmin(null);
    setFormData({
      email: '',
      full_name: '',
      role: 'admin',
      is_super_admin: false,
      password: ''
    });
    setShowModal(false);
  };

  const getRoleLabel = (role: string, isSuperAdmin: boolean) => {
    if (isSuperAdmin) return 'Super Admin';
    switch (role) {
      case 'admin':
        return 'Admin';
      case 'moderator':
        return 'Moderator';
      default:
        return role;
    }
  };

  const getRoleColor = (role: string, isSuperAdmin: boolean) => {
    if (isSuperAdmin) return 'bg-red-100 text-red-800';
    switch (role) {
      case 'admin':
        return 'bg-blue-100 text-blue-800';
      case 'moderator':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Quản lý tài khoản admin</h1>
        <p className="text-gray-600">Quản lý tài khoản và quyền hạn của các admin</p>
      </div>

      {/* Search and Actions */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
        <div className="flex justify-between items-center mb-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Tìm kiếm admin..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-black focus:border-black"
            />
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="bg-black text-white px-4 py-2 rounded-md hover:bg-gray-800 transition-colors flex items-center ml-4"
          >
            <Plus size={20} className="mr-2" />
            Thêm admin
          </button>
        </div>
      </div>

      {/* Admins Table */}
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
                    Admin
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Vai trò
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ngày tạo
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {admins.map((admin) => (
                  <tr key={admin.id} className={admin.id === user?.id ? 'bg-blue-50' : ''}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="bg-gray-100 rounded-full p-2 mr-3">
                          <User className="h-5 w-5 text-gray-600" />
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {admin.full_name}
                            {admin.id === user?.id && (
                              <span className="ml-2 text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">Bạn</span>
                            )}
                          </div>
                          <div className="text-sm text-gray-500">ID: {admin.id.slice(0, 8)}...</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <Mail className="h-4 w-4 text-gray-400 mr-2" />
                        <span className="text-sm text-gray-900">{admin.email}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getRoleColor(admin.role, admin.is_super_admin)}`}>
                        {admin.is_super_admin && <Shield className="w-3 h-3 mr-1" />}
                        {getRoleLabel(admin.role, admin.is_super_admin)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(admin.created_at)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => handleEdit(admin)}
                          className="text-blue-600 hover:text-blue-900 p-1"
                        >
                          <Edit size={16} />
                        </button>
                        {admin.id !== user?.id && (
                          <button
                            onClick={() => handleDelete(admin)}
                            className="text-red-600 hover:text-red-900 p-1"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && admins.length === 0 && (
          <div className="text-center py-12">
            <User className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">Không tìm thấy admin nào</p>
          </div>
        )}
      </div>

      {/* Add/Edit Admin Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold">
                  {editingAdmin ? 'Chỉnh sửa admin' : 'Thêm admin mới'}
                </h2>
                <button
                  onClick={resetForm}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email *
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  disabled={!!editingAdmin}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-black focus:border-black disabled:bg-gray-100"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Họ và tên *
                </label>
                <input
                  type="text"
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-black focus:border-black"
                />
              </div>
              
              {!editingAdmin && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Mật khẩu *
                  </label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    required
                    minLength={6}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-black focus:border-black"
                  />
                </div>
              )}
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Vai trò
                </label>
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-black focus:border-black"
                >
                  <option value="admin">Admin</option>
                  <option value="moderator">Moderator</option>
                </select>
              </div>
              
              {currentAdmin?.is_super_admin && (
                <div>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="is_super_admin"
                      checked={formData.is_super_admin}
                      onChange={handleInputChange}
                      className="mr-2"
                    />
                    <span className="text-sm font-medium text-gray-700">Super Admin</span>
                    <Shield className="w-4 h-4 ml-1 text-red-500" />
                  </label>
                  <p className="text-xs text-gray-500 mt-1">Super Admin có quyền quản lý tất cả admin khác</p>
                </div>
              )}
              
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 bg-black text-white rounded-md hover:bg-gray-800 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  {submitting ? 'Đang xử lý...' : (editingAdmin ? 'Cập nhật' : 'Tạo tài khoản')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}