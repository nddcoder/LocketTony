import toast from 'react-hot-toast';
import apiClient from './apiClient';

export const signInWithGoogle = async () => {
    toast.error('Đăng nhập bằng Google hiện đang bảo trì trên server mới. Vui lòng dùng Email/Password.');
    throw new Error('Google Sign-In not implemented on PHP backend yet.');
};

export const signInWithEmail = async (email, password) => {
    try {
        const response = await apiClient('/auth_api.php?action=login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });

        if (response.success) {
            localStorage.setItem('locket_jwt_token', response.token);
            toast.success('Đăng nhập thành công!');
            return response.user;
        } else {
            throw new Error(response.msg || 'Đăng nhập thất bại');
        }
    } catch (error) {
        console.error('Email sign-in error:', error);
        toast.error(error.message || 'Đăng nhập thất bại');
        throw error;
    }
};

export const registerWithEmail = async (email, password, displayName) => {
    try {
        const response = await apiClient('/auth_api.php?action=register', {
            method: 'POST',
            body: JSON.stringify({ email, password, display_name: displayName })
        });

        if (response.success) {
            localStorage.setItem('locket_jwt_token', response.token);
            toast.success('Đăng ký thành công!');
            return response.user;
        }
    } catch (error) {
        console.error('Registration error:', error);
        toast.error(error.message || 'Đăng ký thất bại');
        throw error;
    }
};

export const signOut = async () => {
    try {
        localStorage.removeItem('locket_jwt_token');
        toast.success('Đã đăng xuất!');
        window.location.href = '/login';
    } catch (error) {
        console.error('Sign out error:', error);
    }
};

export const resetPassword = async (email) => {
    toast.error('Chức năng đang bảo trì trên server mới.');
};

export const sendPasswordResetOTP = async (email) => {
    try {
        const response = await apiClient('/auth_api.php?action=send-reset-otp', {
            method: 'POST',
            body: JSON.stringify({ email })
        });
        if (response.success) {
            toast.success('Đã gửi mã OTP đến email của bạn!');
        }
        return response;
    } catch (error) {
        toast.error(error.message || 'Không thể gửi OTP');
        throw error;
    }
};

export const verifyPasswordResetOTP = async (email, otp) => {
    try {
        const response = await apiClient('/auth_api.php?action=verify-reset-otp', {
            method: 'POST',
            body: JSON.stringify({ email, otp })
        });
        return response;
    } catch (error) {
        toast.error(error.message || 'Mã OTP không đúng');
        throw error;
    }
};

export const resetPasswordWithOTP = async (email, otp, newPassword) => {
    try {
        const response = await apiClient('/auth_api.php?action=reset-password-otp', {
            method: 'POST',
            body: JSON.stringify({ email, otp, new_password: newPassword })
        });
        if (response.success) {
            toast.success('Đổi mật khẩu thành công!');
        }
        return response;
    } catch (error) {
        toast.error(error.message || 'Đổi mật khẩu thất bại');
        throw error;
    }
};

export const onAuthStateChange = (callback) => {
    const checkAuth = async () => {
        const token = localStorage.getItem('locket_jwt_token');
        if (!token) {
            callback(null);
            return;
        }
        try {
            const res = await apiClient('/auth_api.php?action=verify-token', { method: 'POST' });
            if (res.success) {
                callback(res.user);
            } else {
                callback(null);
            }
        } catch (e) {
            callback(null);
        }
    };
    
    checkAuth();
    return () => {};
};

export const getCurrentUser = async () => {
    const token = localStorage.getItem('locket_jwt_token');
    if (!token) return null;
    
    try {
        const res = await apiClient('/auth_api.php?action=verify-token', { method: 'POST' });
        return res.user;
    } catch (e) {
        return null;
    }
};
export const ensureUserProfile = async (user) => {
    return true; 
};
