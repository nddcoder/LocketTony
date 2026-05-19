import toast from 'react-hot-toast';
import apiClient from './apiClient';
export const upgradeLocket = async (orderId, username, userId) => {
    try {
        const cleanUsername = username.replace('@', '').trim().toLowerCase();
        if (!cleanUsername || cleanUsername.length < 3) {
            throw new Error('Username không hợp lệ');
        }
        const res = await apiClient('/api.php?action=restore', {
            method: 'POST',
            body: JSON.stringify({ username: cleanUsername })
        });

        if (res.success) {
            toast.success('Đã đưa vào hàng chờ nâng cấp!');
            return {
                success: true,
                message: 'Processing',
                clientId: res.client_id
            };
        } else {
            throw new Error(res.msg);
        }

    } catch (error) {
        console.error('Error upgrading Locket:', error);
        toast.error(error.message || 'Lỗi nâng cấp Locket');
        throw error;
    }
};

export const retryUpgrade = async (orderId, userId) => {
    toast.error('Vui lòng tạo đơn mới hoặc liên hệ Admin');
};

export const getUserLocketUpgrades = async (userId) => {
    return []; // Replaced by standard Order History
};

export const getAllLocketUpgrades = async () => {
    return [];
};

export const getUpgradeStats = async () => {
    return { total: 0, success: 0, failed: 0, processing: 0 };
};
