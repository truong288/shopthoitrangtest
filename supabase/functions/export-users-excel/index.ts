// Note: This is a simplified implementation. For full Excel functionality,
// you would need to use a library like xlsx-js or implement server-side Excel generation

Deno.serve(async (req) => {
    const corsHeaders = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
        'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, PUT, DELETE, PATCH',
        'Access-Control-Max-Age': '86400',
        'Access-Control-Allow-Credentials': 'false'
    };

    if (req.method === 'OPTIONS') {
        return new Response(null, { status: 200, headers: corsHeaders });
    }

    try {
        console.log('Export users Excel request received');

        // Get environment variables
        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
        const supabaseUrl = Deno.env.get('SUPABASE_URL');

        if (!serviceRoleKey || !supabaseUrl) {
            throw new Error('Supabase configuration missing');
        }

        // Verify admin authentication
        const authHeader = req.headers.get('authorization');
        if (!authHeader) {
            throw new Error('Authentication required');
        }

        const token = authHeader.replace('Bearer ', '');
        const userResponse = await fetch(`${supabaseUrl}/auth/v1/user`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'apikey': serviceRoleKey
            }
        });

        if (!userResponse.ok) {
            throw new Error('Invalid authentication');
        }

        const currentUser = await userResponse.json();

        // Check if current user is admin
        const adminCheckResponse = await fetch(`${supabaseUrl}/rest/v1/admins?id=eq.${currentUser.id}`, {
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json'
            }
        });

        if (!adminCheckResponse.ok) {
            throw new Error('Failed to verify admin status');
        }

        const adminData = await adminCheckResponse.json();
        if (!adminData || adminData.length === 0) {
            throw new Error('Admin access required');
        }

        console.log('Admin permissions verified, fetching users data...');

        // Fetch all users with their order statistics
        const usersResponse = await fetch(`${supabaseUrl}/rest/v1/users?select=*`, {
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json'
            }
        });

        if (!usersResponse.ok) {
            throw new Error('Failed to fetch users data');
        }

        const users = await usersResponse.json();
        console.log(`Fetched ${users.length} users`);

        // Fetch order statistics for all users
        const usersWithStats = await Promise.all(users.map(async (user, index) => {
            try {
                // Get user orders
                const ordersResponse = await fetch(`${supabaseUrl}/rest/v1/orders?user_id=eq.${user.id}&select=*`, {
                    headers: {
                        'Authorization': `Bearer ${serviceRoleKey}`,
                        'apikey': serviceRoleKey,
                        'Content-Type': 'application/json'
                    }
                });

                let orderStats = {
                    totalOrders: 0,
                    totalSpent: 0
                };

                if (ordersResponse.ok) {
                    const orders = await ordersResponse.json();
                    orderStats.totalOrders = orders.length;
                    orderStats.totalSpent = orders
                        .filter(order => order.status === 'delivered')
                        .reduce((sum, order) => sum + (order.total_amount || 0), 0);
                }

                return {
                    stt: index + 1,
                    hoTen: user.full_name || 'Chưa cập nhật',
                    email: user.email,
                    soDienThoai: user.phone || 'Chưa cập nhật',
                    ngayDangKy: new Date(user.created_at).toLocaleDateString('vi-VN'),
                    trangThaiTaiKhoan: 'Hoạt động',
                    tongSoDonHang: orderStats.totalOrders,
                    tongGiaTriMuaHang: orderStats.totalSpent
                };
            } catch (error) {
                console.error(`Error processing user ${user.id}:`, error);
                return {
                    stt: index + 1,
                    hoTen: user.full_name || 'Chưa cập nhật',
                    email: user.email,
                    soDienThoai: user.phone || 'Chưa cập nhật',
                    ngayDangKy: new Date(user.created_at).toLocaleDateString('vi-VN'),
                    trangThaiTaiKhoan: 'Hoạt động',
                    tongSoDonHang: 0,
                    tongGiaTriMuaHang: 0
                };
            }
        }));

        console.log('User statistics calculated successfully');

        // Create CSV content (simplified Excel alternative)
        const headers = [
            'STT',
            'Họ và tên',
            'Email',
            'Số điện thoại',
            'Ngày đăng ký',
            'Trạng thái tài khoản',
            'Tổng số đơn hàng',
            'Tổng giá trị mua hàng (VND)'
        ];

        const csvRows = [headers.join(',')];
        
        usersWithStats.forEach(user => {
            const row = [
                user.stt,
                `"${user.hoTen}"`,
                `"${user.email}"`,
                `"${user.soDienThoai}"`,
                `"${user.ngayDangKy}"`,
                `"${user.trangThaiTaiKhoan}"`,
                user.tongSoDonHang,
                user.tongGiaTriMuaHang
            ];
            csvRows.push(row.join(','));
        });

        const csvContent = csvRows.join('\n');
        
        // Add BOM for proper UTF-8 encoding in Excel
        const bom = '\uFEFF';
        const csvWithBom = bom + csvContent;

        const currentDate = new Date().toLocaleDateString('vi-VN').replace(/\//g, '_');
        const filename = `Danh_sach_nguoi_dung_${currentDate}.csv`;

        console.log('CSV file generated successfully');

        return new Response(csvWithBom, {
            headers: {
                ...corsHeaders,
                'Content-Type': 'text/csv; charset=utf-8',
                'Content-Disposition': `attachment; filename="${filename}"`,
                'Cache-Control': 'no-cache'
            }
        });

    } catch (error) {
        console.error('Export users Excel error:', error);

        const errorResponse = {
            error: {
                code: 'EXPORT_USERS_FAILED',
                message: error.message,
                timestamp: new Date().toISOString()
            }
        };

        return new Response(JSON.stringify(errorResponse), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});
