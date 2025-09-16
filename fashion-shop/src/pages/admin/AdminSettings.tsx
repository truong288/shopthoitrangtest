import React, { useState, useEffect } from 'react';
import { Settings, Save, Plus, Edit, Trash2, MapPin, Shield, Users, AlertCircle } from 'lucide-react';
import { supabase, ShippingSetting } from '@/lib/supabase';
import { toast } from 'sonner';

interface GeneralSetting {
  id: number;
  free_shipping_threshold: number;
  stock_warning_quantity: number;
  admin_access_control: boolean;
  created_at: string;
  updated_at: string;
}

interface AccessLog {
  id: number;
  user_id: string;
  email: string;
  attempted_at: string;
  success: boolean;
  ip_address: string;
}

export default function AdminSettings() {
  const [shippingSettings, setShippingSettings] = useState<ShippingSetting[]>([]);
  const [generalSettings, setGeneralSettings] = useState<GeneralSetting | null>(null);
  const [accessLogs, setAccessLogs] = useState<AccessLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [generalLoading, setGeneralLoading] = useState(true);
  const [accessLogsLoading, setAccessLogsLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showAccessLogs, setShowAccessLogs] = useState(false);
  const [editingSetting, setEditingSetting] = useState<ShippingSetting | null>(null);
  const [formData, setFormData] = useState({
    province: '',
    district: '',
    fee: '',
    is_active: true
  });
  const [generalFormData, setGeneralFormData] = useState({
    free_shipping_threshold: '',
    stock_warning_quantity: '',
    admin_access_control: false
  });
  const [submitting, setSubmitting] = useState(false);
  const [savingGeneral, setSavingGeneral] = useState(false);

  useEffect(() => {
    loadShippingSettings();
    loadGeneralSettings();
  }, []);

  const loadShippingSettings = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('shipping_settings')
        .select('*')
        .order('province', { ascending: true })
        .order('district', { ascending: true });

      if (error) throw error;
      setShippingSettings(data || []);
    } catch (error) {
      console.error('Error loading shipping settings:', error);
      toast.error('Không thể tải cài đặt phí vận chuyển');
    } finally {
      setLoading(false);
    }
  };

  const loadGeneralSettings = async () => {
    try {
      setGeneralLoading(true);
      const { data, error } = await supabase
        .from('general_settings')
        .select('*')
        .order('updated_at', { ascending: false })
        .limit(1)
        .single();

      if (error) throw error;
      
      setGeneralSettings(data);
      if (data) {
        setGeneralFormData({
          free_shipping_threshold: data.free_shipping_threshold.toString(),
          stock_warning_quantity: data.stock_warning_quantity.toString(),
          admin_access_control: data.admin_access_control
        });
      }
    } catch (error) {
      console.error('Error loading general settings:', error);
      toast.error('Không thể tải cài đặt chung');
    } finally {
      setGeneralLoading(false);
    }
  };

  const loadAccessLogs = async () => {
    try {
      setAccessLogsLoading(true);
      const { data, error } = await supabase
        .from('admin_access_logs')
        .select('*')
        .order('attempted_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      setAccessLogs(data || []);
    } catch (error) {
      console.error('Error loading access logs:', error);
      toast.error('Không thể tải nhật ký truy cập');
    } finally {
      setAccessLogsLoading(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(price);
  };

  const formatDateTime = (dateString: string) => {
    return new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(dateString));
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

  const handleGeneralInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setGeneralFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setGeneralFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.province || !formData.fee) {
      toast.error('Vui lòng điền đầy đủ thông tin bắt buộc');
      return;
    }

    setSubmitting(true);
    try {
      const settingData = {
        province: formData.province,
        district: formData.district || '',
        fee: parseFloat(formData.fee),
        is_active: formData.is_active,
        updated_at: new Date().toISOString()
      };

      if (editingSetting) {
        const { error } = await supabase
          .from('shipping_settings')
          .update(settingData)
          .eq('id', editingSetting.id);

        if (error) throw error;
        toast.success('Cập nhật cài đặt phí vận chuyển thành công!');
      } else {
        const { error } = await supabase
          .from('shipping_settings')
          .insert({
            ...settingData,
            created_at: new Date().toISOString()
          });

        if (error) throw error;
        toast.success('Thêm cài đặt phí vận chuyển thành công!');
      }

      resetForm();
      loadShippingSettings();
    } catch (error) {
      console.error('Error saving shipping setting:', error);
      toast.error('Có lỗi xảy ra khi lưu cài đặt');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveGeneralSettings = async () => {
    setSavingGeneral(true);
    try {
      const updateData = {
        free_shipping_threshold: parseFloat(generalFormData.free_shipping_threshold),
        stock_warning_quantity: parseInt(generalFormData.stock_warning_quantity),
        admin_access_control: generalFormData.admin_access_control,
        updated_at: new Date().toISOString()
      };

      if (generalSettings) {
        const { error } = await supabase
          .from('general_settings')
          .update(updateData)
          .eq('id', generalSettings.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('general_settings')
          .insert({
            ...updateData,
            created_at: new Date().toISOString()
          });

        if (error) throw error;
      }

      toast.success('Lưu cài đặt chung thành công!');
      loadGeneralSettings();
    } catch (error) {
      console.error('Error saving general settings:', error);
      toast.error('Có lỗi xảy ra khi lưu cài đặt chung');
    } finally {
      setSavingGeneral(false);
    }
  };

  const handleEdit = (setting: ShippingSetting) => {
    setEditingSetting(setting);
    setFormData({
      province: setting.province,
      district: setting.district || '',
      fee: setting.fee.toString(),
      is_active: setting.is_active
    });
    setShowModal(true);
  };

  const handleDelete = async (setting: ShippingSetting) => {
    if (!confirm(`Bạn có chắc chắn muốn xóa cài đặt phí vận chuyển cho "${setting.province}${setting.district ? ` - ${setting.district}` : ''}"?`)) {
      return;
    }

    try {
      const { error } = await supabase
        .from('shipping_settings')
        .delete()
        .eq('id', setting.id);

      if (error) throw error;
      
      toast.success('Xóa cài đặt phí vận chuyển thành công!');
      loadShippingSettings();
    } catch (error) {
      console.error('Error deleting shipping setting:', error);
      toast.error('Không thể xóa cài đặt phí vận chuyển');
    }
  };

  const resetForm = () => {
    setEditingSetting(null);
    setFormData({
      province: '',
      district: '',
      fee: '',
      is_active: true
    });
    setShowModal(false);
  };

  const toggleAccessLogs = async () => {
    if (!showAccessLogs) {
      await loadAccessLogs();
    }
    setShowAccessLogs(!showAccessLogs);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Cài đặt hệ thống</h1>
        <p className="text-gray-600">Quản lý các cài đặt của cửa hàng</p>
      </div>

      {/* Security Settings */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <div className="flex justify-between items-center">
            <div className="flex items-center">
              <Shield className="h-6 w-6 text-gray-600 mr-3" />
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Bảo mật & Truy cập</h2>
                <p className="text-sm text-gray-600">Quản lý cài đặt bảo mật và kiểm soát truy cập</p>
              </div>
            </div>
            <button
              onClick={toggleAccessLogs}
              className="bg-gray-100 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-200 transition-colors flex items-center"
            >
              <Users size={20} className="mr-2" />
              {showAccessLogs ? 'Ẩn nhật ký' : 'Xem nhật ký truy cập'}
            </button>
          </div>
        </div>

        {showAccessLogs ? (
          <div className="p-6">
            <h3 className="text-md font-medium text-gray-900 mb-4">Nhật ký truy cập gần đây</h3>
            
            {accessLogsLoading ? (
              <div className="flex items-center justify-center h-32">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Người dùng
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Thời gian
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        IP
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Trạng thái
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {accessLogs.map((log) => (
                      <tr key={log.id}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{log.email}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-500">{formatDateTime(log.attempted_at)}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-500">{log.ip_address}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            log.success
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {log.success ? 'Thành công' : 'Thất bại'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {!accessLogsLoading && accessLogs.length === 0 && (
              <div className="text-center py-8">
                <AlertCircle className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">Chưa có nhật ký truy cập nào</p>
              </div>
            )}
          </div>
        ) : (
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-md font-medium text-gray-900">Kiểm soát truy cập Admin</h3>
                <p className="text-sm text-gray-600 mt-1">
                  Khi bật tính năng này, chỉ những tài khoản được cấp quyền mới có thể truy cập trang quản trị
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  name="admin_access_control"
                  checked={generalFormData.admin_access_control}
                  onChange={handleGeneralInputChange}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-black"></div>
              </label>
            </div>

            <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <AlertCircle className="h-5 w-5 text-yellow-400" />
                </div>
                <div className="ml-3">
                  <p className="text-sm text-yellow-700">
                    <strong>Lưu ý:</strong> Tính năng này cần được kích hoạt ở cả phần cài đặt chung để có hiệu lực.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Shipping Settings */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <div className="flex justify-between items-center">
            <div className="flex items-center">
              <MapPin className="h-6 w-6 text-gray-600 mr-3" />
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Cài đặt phí vận chuyển</h2>
                <p className="text-sm text-gray-600">Quản lý phí vận chuyển theo khu vực</p>
              </div>
            </div>
            <button
              onClick={() => setShowModal(true)}
              className="bg-black text-white px-4 py-2 rounded-md hover:bg-gray-800 transition-colors flex items-center"
            >
              <Plus size={20} className="mr-2" />
              Thêm cài đặt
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
                    Khu vực
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Phí vận chuyển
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
                {shippingSettings.map((setting) => (
                  <tr key={setting.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {setting.province}
                        </div>
                        {setting.district && (
                          <div className="text-sm text-gray-500">
                            {setting.district}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm font-medium text-gray-900">
                        {formatPrice(setting.fee)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-block px-2 py-1 text-xs rounded-full ${
                        setting.is_active
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {setting.is_active ? 'Hoạt động' : 'Tạm dừng'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => handleEdit(setting)}
                          className="text-blue-600 hover:text-blue-900 p-1"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(setting)}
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

        {!loading && shippingSettings.length === 0 && (
          <div className="text-center py-12">
            <MapPin className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">Chưa có cài đặt phí vận chuyển nào</p>
          </div>
        )}
      </div>

      {/* General Settings - ĐÃ XÓA PHẦN TRÙNG LẶP */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center">
            <Settings className="h-6 w-6 text-gray-600 mr-3" />
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Cài đặt chung</h2>
              <p className="text-sm text-gray-600">Các cài đặt chung của cửa hàng</p>
            </div>
          </div>
        </div>
        
        <div className="p-6 space-y-6">
          {generalLoading ? (
            <div className="flex items-center justify-center h-32">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ngưỡng miễn phí vận chuyển
                  </label>
                  <input
                    type="number"
                    name="free_shipping_threshold"
                    value={generalFormData.free_shipping_threshold}
                    onChange={handleGeneralInputChange}
                    min="0"
                    step="10000"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-black focus:border-black"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Đơn hàng từ giá trị này trở lên sẽ được miễn phí vận chuyển
                  </p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Số lượng cảnh báo tồn kho
                  </label>
                  <input
                    type="number"
                    name="stock_warning_quantity"
                    value={generalFormData.stock_warning_quantity}
                    onChange={handleGeneralInputChange}
                    min="0"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-black focus:border-black"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Cảnh báo khi sản phẩm còn lại dưới số lượng này
                  </p>
                </div>
              </div>
              <div className="flex justify-end">
                <button 
                  onClick={handleSaveGeneralSettings}
                  disabled={savingGeneral}
                  className="bg-black text-white px-6 py-2 rounded-md hover:bg-gray-800 transition-colors flex items-center disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  {savingGeneral && (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  )}
                  <Save size={16} className="mr-2" />
                  {savingGeneral ? 'Đang lưu...' : 'Lưu cài đặt'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Add/Edit Shipping Setting Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold">
                {editingSetting ? 'Chỉnh sửa cài đặt' : 'Thêm cài đặt mới'}
              </h2>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tỉnh/Thành phố *
                </label>
                <select
                  name="province"
                  value={formData.province}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-black focus:border-black"
                >
                  <option value="">Chọn tỉnh/thành phố</option>
                  <option value="Hồ Chí Minh">Hồ Chí Minh</option>
                  <option value="Hà Nội">Hà Nội</option>
                  <option value="Đà Nẵng">Đà Nẵng</option>
                  <option value="Cần Thơ">Cần Thơ</option>
                  <option value="Hải Phòng">Hải Phòng</option>
                  <option value="Khác">Tỉnh khác</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Quận/Huyện
                </label>
                <input
                  type="text"
                  name="district"
                  value={formData.district}
                  onChange={handleInputChange}
                  placeholder="Nhập quận/huyện (không bắt buộc)"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-black focus:border-black"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Để trống nếu áp dụng cho toàn tỉnh
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phí vận chuyển *
                </label>
                <input
                  type="number"
                  name="fee"
                  value={formData.fee}
                  onChange={handleInputChange}
                  required
                  min="0"
                  step="1000"
                  placeholder="Nhập phí vận chuyển"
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
                  Kích hoạt cài đặt này
                </label>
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
                  {submitting ? 'Lưu...' : editingSetting ? 'Cập nhật' : 'Thêm'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}