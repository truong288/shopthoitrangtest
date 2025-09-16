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
        // Lấy service role key
        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
        const supabaseUrl = Deno.env.get('SUPABASE_URL');

        if (!serviceRoleKey || !supabaseUrl) {
            throw new Error('Cấu hình Supabase bị thiếu');
        }

        // Xác thực user từ auth header
        const authHeader = req.headers.get('authorization');
        if (!authHeader) {
            throw new Error('Không có header xác thực');
        }

        const token = authHeader.replace('Bearer ', '');

        // Xác thực token và lấy thông tin user
        const userResponse = await fetch(`${supabaseUrl}/auth/v1/user`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'apikey': serviceRoleKey
            }
        });

        if (!userResponse.ok) {
            throw new Error('Token không hợp lệ');
        }

        const userData = await userResponse.json();
        const userId = userData.id;

        // Kiểm tra user có phải admin không
        const adminCheckResponse = await fetch(`${supabaseUrl}/rest/v1/admins?id=eq.${userId}`, {
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json'
            }
        });

        if (!adminCheckResponse.ok) {
            throw new Error('Không thể xác thực quyền admin');
        }

        const adminData = await adminCheckResponse.json();
        const isAdmin = adminData && adminData.length > 0;
        const isSuperAdmin = isAdmin ? adminData[0].is_super_admin : false;

        return new Response(JSON.stringify({
            data: {
                isAdmin,
                isSuperAdmin,
                userId,
                email: userData.email,
                adminInfo: isAdmin ? adminData[0] : null
            }
        }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Lỗi xác thực admin:', error);

        const errorResponse = {
            error: {
                code: 'ADMIN_AUTH_CHECK_FAILED',
                message: error.message
            }
        };

        return new Response(JSON.stringify(errorResponse), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});