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
        const { imageData, fileName } = await req.json();

        if (!imageData || !fileName) {
            throw new Error('Dữ liệu hình ảnh và tên file là bắt buộc');
        }

        // Lấy service role key
        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
        const supabaseUrl = Deno.env.get('SUPABASE_URL');

        if (!serviceRoleKey || !supabaseUrl) {
            throw new Error('Cấu hình Supabase bị thiếu');
        }

        // Trích xuất dữ liệu base64 từ data URL
        const base64Data = imageData.split(',')[1];
        const mimeType = imageData.split(';')[0].split(':')[1];

        // Chuyển đổi base64 thành binary
        const binaryData = Uint8Array.from(atob(base64Data), c => c.charCodeAt(0));

        // Tạo tên file unique
        const timestamp = Date.now();
        const uniqueFileName = `${timestamp}-${fileName}`;

        // Upload lên Supabase Storage
        const uploadResponse = await fetch(`${supabaseUrl}/storage/v1/object/product-images/${uniqueFileName}`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'Content-Type': mimeType,
                'x-upsert': 'true'
            },
            body: binaryData
        });

        if (!uploadResponse.ok) {
            const errorText = await uploadResponse.text();
            throw new Error(`Upload thất bại: ${errorText}`);
        }

        // Lấy URL công khai
        const publicUrl = `${supabaseUrl}/storage/v1/object/public/product-images/${uniqueFileName}`;

        // Xác thực user từ auth header (chỉ admin mới có thể upload)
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
        if (!adminData || adminData.length === 0) {
            throw new Error('Bạn không có quyền upload hình ảnh');
        }

        return new Response(JSON.stringify({
            data: {
                publicUrl,
                fileName: uniqueFileName,
                fileSize: binaryData.length,
                mimeType: mimeType
            }
        }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Lỗi upload hình ảnh:', error);

        const errorResponse = {
            error: {
                code: 'PRODUCT_IMAGE_UPLOAD_FAILED',
                message: error.message
            }
        };

        return new Response(JSON.stringify(errorResponse), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});