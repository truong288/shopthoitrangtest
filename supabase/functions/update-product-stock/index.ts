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
        const { orderId } = await req.json();

        if (!orderId) {
            throw new Error('Order ID là bắt buộc');
        }

        // Lấy service role key
        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
        const supabaseUrl = Deno.env.get('SUPABASE_URL');

        if (!serviceRoleKey || !supabaseUrl) {
            throw new Error('Cấu hình Supabase bị thiếu');
        }

        // Lấy thông tin order items
        const orderItemsResponse = await fetch(`${supabaseUrl}/rest/v1/order_items?order_id=eq.${orderId}`, {
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json'
            }
        });

        if (!orderItemsResponse.ok) {
            throw new Error('Không thể lấy thông tin order items');
        }

        const orderItems = await orderItemsResponse.json();

        // Cập nhật stock cho từng sản phẩm
        for (const item of orderItems) {
            const { product_id, quantity } = item;

            // Lấy thông tin sản phẩm hiện tại
            const productResponse = await fetch(`${supabaseUrl}/rest/v1/products?id=eq.${product_id}`, {
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey,
                    'Content-Type': 'application/json'
                }
            });

            if (!productResponse.ok) {
                continue; // Bỏ qua sản phẩm này nếu không tìm thấy
            }

            const products = await productResponse.json();
            if (products.length === 0) {
                continue;
            }

            const product = products[0];
            const newStock = Math.max(0, product.stock_quantity - quantity);

            // Cập nhật stock
            const updateResponse = await fetch(`${supabaseUrl}/rest/v1/products?id=eq.${product_id}`, {
                method: 'PATCH',
                headers: {
                    'Authorization': `Bearer ${serviceRoleKey}`,
                    'apikey': serviceRoleKey,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    stock_quantity: newStock,
                    updated_at: new Date().toISOString()
                })
            });

            if (!updateResponse.ok) {
                console.error(`Không thể cập nhật stock cho sản phẩm ${product_id}`);
            }
        }

        return new Response(JSON.stringify({
            data: {
                message: 'Cập nhật stock thành công',
                orderId,
                itemsProcessed: orderItems.length
            }
        }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Lỗi cập nhật stock:', error);

        const errorResponse = {
            error: {
                code: 'UPDATE_STOCK_FAILED',
                message: error.message
            }
        };

        return new Response(JSON.stringify(errorResponse), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }
});