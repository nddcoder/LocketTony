import toast from 'react-hot-toast';
import apiClient from './apiClient';
export const checkIsAdmin = async (userId) => {
    try {
        const res = await apiClient('/auth_api.php?action=verify-token', { method: 'POST' });
        return res.user?.role === 'admin';
    } catch (error) {
        return false;
    }
};
export const updateUserBalance = async (userId, newBalance) => {
    try {
        await apiClient('/admin_api.php?action=update-balance', {
            method: 'POST',
            body: JSON.stringify({ userId, newBalance })
        });
        toast.success('Cập nhật số dư thành công!');
        return true;
    } catch (error) {
        toast.error('Không thể cập nhật số dư');
        throw error;
    }
};
export const getDailyRevenueStats = async (days = 7) => {
    try {
        const res = await apiClient(`/admin_api.php?action=get-daily-revenue&days=${days}`, { method: 'GET' });
        return res.data || [];
    } catch (error) {
        return [];
    }
};
export const getAllUsers = async () => {
    try {
        const res = await apiClient('/admin_api.php?action=get-users', { method: 'GET' });
        return res.data || [];
    } catch (error) {
        return [];
    }
};
export const getAllDepositsAdmin = async () => {
    try {
        const res = await apiClient('/deposit_api.php?action=list-all', { method: 'GET' });
        return (res.data || []).map(d => ({
            id: d.id,
            depositCode: d.deposit_code,
            amount: d.amount,
            status: d.status,
            userId: d.user_id,
            userEmail: d.user_email || 'N/A',
            userName: d.user_name || 'N/A',
            createdAt: d.created_at,
            confirmedAt: d.confirmed_at
        }));
    } catch (error) {
        return [];
    }
};
export const confirmDepositAdmin = async (depositId) => {
    try {
        await apiClient('/deposit_api.php?action=confirm', {
            method: 'POST',
            body: JSON.stringify({ depositId })
        });
        toast.success('Duyệt nạp tiền thành công!');
        return true;
    } catch (error) {
        toast.error(error.message || 'Không thể duyệt nạp tiền');
        return false;
    }
};
export const updateUserRole = async (userId, newRole) => {
    try {
        await apiClient('/admin_api.php?action=update-role', {
            method: 'POST',
            body: JSON.stringify({ userId, newRole })
        });
        toast.success('Cập nhật vai trò thành công!');
        return true;
    } catch (error) {
        toast.error('Không thể cập nhật vai trò');
        throw error;
    }
};
export const getSettings = async () => {
    try {
        const res = await apiClient('/admin_api.php?action=get-settings', { method: 'GET' });
        return res.data || { ctv_discount_percent: '30' };
    } catch (error) {
        return { ctv_discount_percent: '30' };
    }
};
export const updateSetting = async (key, value) => {
    try {
        await apiClient('/admin_api.php?action=update-setting', {
            method: 'POST',
            body: JSON.stringify({ key, value })
        });
        toast.success('Cập nhật cài đặt thành công!');
        return true;
    } catch (error) {
        toast.error('Không thể cập nhật cài đặt');
        return false;
    }
};
export const subscribeToDeposits = (callback) => {
    const poll = async () => {
        try {
            const data = await getAllDepositsAdmin();
            callback({ event: 'UPDATE' }); 
        } catch (e) {}
    };
    const interval = setInterval(poll, 5000);
    return { unsubscribe: () => clearInterval(interval) };
};
export const getAllUpgradesAdmin = async () => {
    return [];
};

export const getAllOrdersAdmin = async () => {
    try {
        const res = await apiClient('/order_api.php?action=list-all', { method: 'GET' });
        return (res.data || []).map(o => ({
            id: o.id,
            orderCode: o.order_code,
            productName: o.product_name,
            amount: o.amount,
            status: o.status,
            customerName: o.user_name || 'N/A',
            customerEmail: o.user_email || 'N/A',
            locket_username: o.locket_username,
            createdAt: o.created_at
        }));
    } catch (error) {
        return [];
    }
};
