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
        const { userId } = await req.json();

        console.log('Delete user request received:', { userId });

        // Validate required parameters
        if (!userId) {
            throw new Error('User ID is required');
        }

        // Get environment variables
        const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
        const supabaseUrl = Deno.env.get('SUPABASE_URL');

        if (!serviceRoleKey || !supabaseUrl) {
            throw new Error('Supabase configuration missing');
        }

        // Get current admin user from auth header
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
        console.log('Current admin user:', currentUser.id);

        // Check if current user is super admin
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
        if (!adminData || adminData.length === 0 || !adminData[0].is_super_admin) {
            throw new Error('Only super admins can delete users');
        }

        // Prevent self-deletion
        if (userId === currentUser.id) {
            throw new Error('Cannot delete your own account');
        }

        // Check if target user is admin
        const targetAdminCheckResponse = await fetch(`${supabaseUrl}/rest/v1/admins?id=eq.${userId}`, {
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json'
            }
        });

        if (targetAdminCheckResponse.ok) {
            const targetAdminData = await targetAdminCheckResponse.json();
            if (targetAdminData && targetAdminData.length > 0) {
                throw new Error('Cannot delete admin users');
            }
        }

        console.log('Permissions verified, proceeding with user deletion...');

        // Delete related data first (foreign key constraints)
        // 1. Delete order items
        const orderItemsResponse = await fetch(`${supabaseUrl}/rest/v1/order_items?order_id=in.(select%20id%20from%20orders%20where%20user_id%20=%20'${userId}')`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json'
            }
        });

        console.log('Order items deletion:', orderItemsResponse.status);

        // 2. Delete orders
        const ordersResponse = await fetch(`${supabaseUrl}/rest/v1/orders?user_id=eq.${userId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json'
            }
        });

        console.log('Orders deletion:', ordersResponse.status);

        // 3. Delete from users table
        const usersResponse = await fetch(`${supabaseUrl}/rest/v1/users?id=eq.${userId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json'
            }
        });

        console.log('Users table deletion:', usersResponse.status);

        // 4. Delete from auth.users (Supabase Auth)
        const authDeleteResponse = await fetch(`${supabaseUrl}/auth/v1/admin/users/${userId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json'
            }
        });

        console.log('Auth user deletion:', authDeleteResponse.status);

        if (!authDeleteResponse.ok) {
            const errorText = await authDeleteResponse.text();
            console.error('Auth deletion error:', errorText);
            throw new Error('Failed to delete user from authentication system');
        }

        // Log the deletion action
        const logResponse = await fetch(`${supabaseUrl}/rest/v1/admin_logs`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${serviceRoleKey}`,
                'apikey': serviceRoleKey,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                admin_id: currentUser.id,
                action: 'delete_user',
                target_id: userId,
                details: `Deleted user ${userId}`,
                created_at: new Date().toISOString()
            })
        });

        console.log('Action logged:', logResponse.status);

        const result = {
            data: {
                success: true,
                message: 'User deleted successfully',
                deletedUserId: userId
            }
        };

        console.log('User deletion completed successfully');

        return new Response(JSON.stringify(result), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('User deletion error:', error);

        const errorResponse = {
            error: {
                code: 'USER_DELETE_FAILED',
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
