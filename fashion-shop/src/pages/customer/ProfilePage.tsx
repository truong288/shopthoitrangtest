import React, { useState, useEffect } from 'react';
import { User, Mail, Phone, Save, ArrowLeft } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

interface UserProfile {
  full_name: string;
  phone: string;
  email: string;
}

export default function ProfilePage() {
  const [orderStats, setOrderStats] = useState({
  totalOrders: 0,
  successfulOrders: 0,
  totalAmountSpent: 0
});

  const { user } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<UserProfile>({
    full_name: '',
    phone: '',
    email: user?.email || ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [changingPassword, setChangingPassword] = useState(false);

  useEffect(() => {
  if (user) {
    loadProfile();
    loadOrderStats();
  }
}, [user]);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', user!.id)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setProfile({
          full_name: data.full_name || '',
          phone: data.phone || '',
          email: data.email || ''
        });
      }
    } catch (error) {
      console.error('Error loading profile:', error);
      toast.error('Không thể tải thông tin tài khoản');
    } finally {
      setLoading(false);
    }
  };
  const loadOrderStats = async () => {
  if (!user) return;

  try {
    const { data, error } = await supabase
      .from('orders')
      .select('status, total_amount')  // Sử dụng 'total_amount' thay vì 'total_price'
      .eq('user_id', user.id);

    if (error) throw error;

    let totalOrders = 0;
    let successfulOrders = 0;
    let totalAmountSpent = 0;

    data.forEach(order => {
      totalOrders += 1;
      if (order.status === 'delivered') {  // Sử dụng 'delivered' thay cho 'completed'
        successfulOrders += 1;
        totalAmountSpent += order.total_amount;
      }
    });

    setOrderStats({
      totalOrders,
      successfulOrders,
      totalAmountSpent
    });
  } catch (error) {
    console.error('Error loading order stats:', error);
    toast.error('Không thể tải thống kê đơn hàng');
  }
 };



  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setProfile(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!profile.full_name.trim()) {
      toast.error('Vui lòng nhập họ tên');
      return;
    }

    if (profile.phone && !/^[0-9]{10,11}$/.test(profile.phone)) {
      toast.error('Số điện thoại không hợp lệ');
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase
        .from('users')
        .upsert({
          id: user!.id,
          email: user!.email!,
          full_name: profile.full_name.trim(),
          phone: profile.phone.trim(),
          updated_at: new Date().toISOString()
        });

      if (error) throw error;

      toast.success('Cập nhật thông tin thành công!');
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Có lỗi xảy ra khi cập nhật thông tin');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
      toast.error('Vui lòng điền đầy đủ thông tin');
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('Mật khẩu mới không khớp');
      return;
    }

    if (passwordData.newPassword.length < 6) {
      toast.error('Mật khẩu mới phải có ít nhất 6 ký tự');
      return;
    }

    setChangingPassword(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: passwordData.newPassword
      });

      if (error) throw error;

      toast.success('Đổi mật khẩu thành công!');
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    } catch (error) {
      console.error('Error changing password:', error);
      toast.error('Có lỗi xảy ra khi đổi mật khẩu');
    } finally {
      setChangingPassword(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Tài khoản của tôi</h1>
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft size={20} className="mr-2" />
          Quay lại
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Profile Information */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
          <div className="flex items-center mb-6">
            <div className="bg-gray-100 rounded-full p-3 mr-4">
              <User className="h-6 w-6 text-gray-600" />
            </div>
            <h2 className="text-xl font-semibold">Thông tin cá nhân</h2>
          </div>

          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Họ và tên
              </label>
              <input
                type="text"
                name="full_name"
                value={profile.full_name}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-black focus:border-black"
                placeholder="Nhập họ và tên"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <input
                  type="email"
                  value={profile.email}
                  disabled
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-500"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Email không thể thay đổi
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Số điện thoại
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <input
                  type="tel"
                  name="phone"
                  value={profile.phone}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-black focus:border-black"
                  placeholder="Nhập số điện thoại"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full bg-black text-white py-2 px-4 rounded-md hover:bg-gray-800 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {saving ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Đang lưu...
                </div>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Lưu thông tin
                </>
              )}
            </button>
          </form>
        </div>

        {/* Change Password */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
          <div className="flex items-center mb-6">
            <div className="bg-gray-100 rounded-full p-3 mr-4">
              <User className="h-6 w-6 text-gray-600" />
            </div>
            <h2 className="text-xl font-semibold">Đổi mật khẩu</h2>
          </div>

          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Mật khẩu hiện tại
              </label>
              <input
                type="password"
                name="currentPassword"
                value={passwordData.currentPassword}
                onChange={handlePasswordChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-black focus:border-black"
                placeholder="Nhập mật khẩu hiện tại"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Mật khẩu mới
              </label>
              <input
                type="password"
                name="newPassword"
                value={passwordData.newPassword}
                onChange={handlePasswordChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-black focus:border-black"
                placeholder="Nhập mật khẩu mới"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Xác nhận mật khẩu mới
              </label>
              <input
                type="password"
                name="confirmPassword"
                value={passwordData.confirmPassword}
                onChange={handlePasswordChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-black focus:border-black"
                placeholder="Nhập lại mật khẩu mới"
              />
            </div>

            <button
              type="submit"
              disabled={changingPassword}
              className="w-full bg-black text-white py-2 px-4 rounded-md hover:bg-gray-800 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {changingPassword ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Đang đổi...
                </div>
              ) : (
                'Đổi mật khẩu'
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Account Statistics */}
      <div className="mt-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
			<h2 className="text-xl font-semibold mb-4">Thống kê tài khoản</h2>
			<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
			  <div className="text-center">
				<div className="text-2xl font-bold text-black mb-1">{orderStats.totalOrders}</div>
				<div className="text-sm text-gray-600">Đơn hàng đã đặt</div>
			  </div>
			  <div className="text-center">
				<div className="text-2xl font-bold text-green-600 mb-1">{orderStats.successfulOrders}</div>
				<div className="text-sm text-gray-600">Đơn hàng thành công</div>
			  </div>
			  <div className="text-center">
				<div className="text-2xl font-bold text-yellow-600 mb-1">
				  {orderStats.totalAmountSpent.toLocaleString()}đ
				</div>
				<div className="text-sm text-gray-600">Tổng tiền đã mua</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}