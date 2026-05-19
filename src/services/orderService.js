import toast from 'react-hot-toast';
import apiClient from './apiClient';
export const getUserData = async (uid) => {
    try {
        const response = await apiClient('/auth_api.php?action=verify-token', { method: 'POST' });
        return response.user;
    } catch (error) {
        console.error('Error getting user data:', error);
        return null;
    }
};
export const checkVIPAccess = async (uid) => {
    try {
        const user = await getUserData(uid);
        return user?.role === 'admin' || user?.role === 'vip';
    } catch (error) {
        return false;
    }
};
export const updateUserRole = async (uid, role) => {
    toast.error('Chức năng cập nhật role đang được xây dựng trên server mới.');
    return false;
};

export const getProducts = async () => {
    try {
        const res = await apiClient('/product_api.php?action=list', { method: 'GET' });
        return res.data || [];
    } catch (error) {
        toast.error('Không thể tải danh sách gói');
        return [];
    }
};

export const addProduct = async (productData) => {
    try {
        const res = await apiClient('/product_api.php?action=add', {
            method: 'POST',
            body: JSON.stringify(productData)
        });
        toast.success('Thêm gói thành công!');
        return res.id;
    } catch (error) {
        toast.error('Thêm gói thất bại');
        throw error;
    }
};

export const updateProduct = async (productId, productData) => {
    try {
        await apiClient('/product_api.php?action=update', {
            method: 'POST',
            body: JSON.stringify({ id: productId, ...productData })
        });
        toast.success('Cập nhật gói thành công!');
        return true;
    } catch (error) {
        toast.error('Cập nhật gói thất bại');
        throw error;
    }
};

export const deleteProduct = async (productId) => {
    try {
        await apiClient('/product_api.php?action=delete', {
            method: 'POST',
            body: JSON.stringify({ id: productId })
        });
        toast.success('Xóa gói thành công!');
        return true;
    } catch (error) {
        toast.error('Xóa gói thất bại');
        throw error;
    }
};

export const getOrders = async () => {
    try {
        const res = await apiClient('/order_api.php?action=list-all', { method: 'GET' });
        return (res.data || []).map(order => ({
            id: order.id,
            orderCode: order.order_code,
            userId: order.user_id,
            productName: order.product_name,
            amount: order.amount,
            status: order.status,
            locket_username: order.locket_username,
            upgrade_status: order.upgrade_status,
            customerEmail: order.user_email || order.customer_email,
            customerName: order.user_name,
            createdAt: order.created_at,
            updatedAt: order.updated_at,
            paidAt: order.paid_at
        }));
    } catch (error) {
        toast.error('Không thể tải danh sách đơn hàng');
        return [];
    }
};

export const getOrdersByUser = async (uid) => {
    try {
        const res = await apiClient('/order_api.php?action=list-mine', { method: 'GET' });
        return (res.data || []).map(order => ({
            id: order.id,
            orderCode: order.order_code,
            productName: order.product_name,
            amount: order.amount,
            status: order.status,
            locket_username: order.locket_username,
            upgrade_status: order.upgrade_status,
            createdAt: order.created_at
        }));
    } catch (error) {
        return [];
    }
};

export const createOrder = async (orderData) => {
    try {
        const res = await apiClient('/order_api.php?action=create', {
            method: 'POST',
            body: JSON.stringify(orderData)
        });
        toast.success('Tạo đơn hàng thành công!');
        return { id: res.id, orderCode: res.orderCode };
    } catch (error) {
        toast.error('Tạo đơn hàng thất bại');
        throw error;
    }
};

export const updateOrderStatus = async (orderId, status) => {
    try {
        await apiClient('/order_api.php?action=update-status', {
            method: 'POST',
            body: JSON.stringify({ orderId, status })
        });
        toast.success('Cập nhật trạng thái thành công!');
        return true;
    } catch (error) {
        toast.error('Cập nhật trạng thái thất bại');
        throw error;
    }
};

export const getOrderByCode = async (orderCode) => {
    try {
        const res = await apiClient(`/order_api.php?action=get&code=${orderCode}`, { method: 'GET' });
        const data = res.data;
        return {
            id: data.id,
            orderCode: data.order_code,
            userId: data.user_id,
            productName: data.product_name,
            amount: data.amount,
            status: data.status,
            customerEmail: data.customer_email,
            createdAt: data.created_at
        };
    } catch (error) {
        return null;
    }
};
export const subscribeToOrder = (orderCode, callback) => {
    let lastStatus = null;
    
    const poll = async () => {
        try {
            const order = await getOrderByCode(orderCode);
            if (order && order.status !== lastStatus) {
                lastStatus = order.status;
                callback({ status: order.status, order_code: order.orderCode });
            }
        } catch (e) {}
    };

    poll(); // Initial check
    const interval = setInterval(poll, 3000); // Check every 3 seconds

    return () => {
        clearInterval(interval);
    };
};
