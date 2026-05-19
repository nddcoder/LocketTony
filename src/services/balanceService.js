import toast from 'react-hot-toast';
import apiClient from './apiClient';

export const getBalance = async (userId) => {
    try {
        const res = await apiClient('/user_api.php?action=get-balance', { method: 'GET' });
        return res.balance || 0;
    } catch (error) {
        return 0;
    }
};
export const addBalance = async (userId, amount) => {
    toast.error('Admin API only');
    throw new Error('Not implemented on client side');
};
export const deductBalance = async (userId, amount) => {
    toast.error('Vui lòng thực hiện thanh toán qua backend');
    throw new Error('Not implemented on client side');
};

export const createDeposit = async (userId, amount) => {
    try {
        const res = await apiClient('/deposit_api.php?action=create', {
            method: 'POST',
            body: JSON.stringify({ amount })
        });
        toast.success('Tạo yêu cầu nạp tiền thành công!');
        return {
            id: res.id,
            depositCode: res.depositCode,
            amount: res.amount
        };
    } catch (error) {
        toast.error('Không thể tạo yêu cầu nạp tiền');
        throw error;
    }
};

export const getUserDeposits = async (userId) => {
    try {
        const res = await apiClient('/deposit_api.php?action=list-mine', { method: 'GET' });
        return (res.data || []).map(d => ({
            id: d.id,
            depositCode: d.deposit_code,
            amount: d.amount,
            status: d.status,
            createdAt: d.created_at,
            confirmedAt: d.confirmed_at
        }));
    } catch (error) {
        return [];
    }
};

export const getAllDeposits = async () => {
    try {
        const res = await apiClient('/deposit_api.php?action=list-all', { method: 'GET' });
        return (res.data || []).map(d => ({
            id: d.id,
            depositCode: d.deposit_code,
            amount: d.amount,
            status: d.status,
            userId: d.user_id,
            userEmail: d.user_email,
            userName: d.user_name,
            createdAt: d.created_at,
            confirmedAt: d.confirmed_at
        }));
    } catch (error) {
        return [];
    }
};

export const confirmDeposit = async (depositId) => {
    try {
        await apiClient('/deposit_api.php?action=confirm', {
            method: 'POST',
            body: JSON.stringify({ depositId })
        });
        toast.success('Xác nhận nạp tiền thành công!');
        return true;
    } catch (error) {
        toast.error(error.message || 'Xác nhận nạp tiền thất bại');
        throw error;
    }
};

export const checkDepositStatus = async (depositCode) => {
    try {
        const res = await apiClient(`/deposit_api.php?action=verify-deposit&code=${depositCode}`, { method: 'GET' });
        return res.status;
    } catch (error) {
        return null;
    }
};

export const subscribeToDeposit = (depositCode, callback) => {
    let lastStatus = null;
    
    const poll = async () => {
        try {
            const status = await checkDepositStatus(depositCode);
            if (status && status !== lastStatus) {
                lastStatus = status;
                callback({ status: status, deposit_code: depositCode });
            }
        } catch (e) {}
    };

    poll();
    const interval = setInterval(poll, 3000);

    return () => clearInterval(interval);
};
