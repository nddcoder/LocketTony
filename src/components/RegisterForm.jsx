import React, { useState, useEffect } from 'react';
import { registerWithEmail } from '../services/authService';
import { Eye, EyeOff, Loader } from 'lucide-react';

const RegisterForm = ({ onSuccess }) => {
    const [formData, setFormData] = useState({
        displayName: '',
        email: '',
        password: '',
        confirmPassword: ''
    });
    const [errors, setErrors] = useState({});
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [touched, setTouched] = useState({});
    const validateField = (name, value) => {
        switch (name) {
            case 'displayName':
                if (!value.trim()) return 'Vui lòng nhập họ tên';
                if (value.trim().length < 2) return 'Họ tên phải có ít nhất 2 ký tự';
                return '';

            case 'email':
                if (!value.trim()) return 'Vui lòng nhập email';
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(value)) return 'Email không hợp lệ';
                return '';

            case 'password':
                if (!value) return 'Vui lòng nhập mật khẩu';
                if (value.length < 6) return 'Mật khẩu phải có ít nhất 6 ký tự';
                return '';

            case 'confirmPassword':
                if (!value) return 'Vui lòng xác nhận mật khẩu';
                if (value !== formData.password) return 'Mật khẩu xác nhận không khớp';
                return '';

            default:
                return '';
        }
    };
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (touched[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: validateField(name, value)
            }));
        }
    };
    const handleBlur = (e) => {
        const { name, value } = e.target;
        setTouched(prev => ({ ...prev, [name]: true }));
        setErrors(prev => ({
            ...prev,
            [name]: validateField(name, value)
        }));
    };
    const validateAll = () => {
        const newErrors = {};
        Object.keys(formData).forEach(key => {
            const error = validateField(key, formData[key]);
            if (error) newErrors[key] = error;
        });
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        setTouched({
            displayName: true,
            email: true,
            password: true,
            confirmPassword: true
        });

        if (!validateAll()) return;

        setLoading(true);
        try {
            await registerWithEmail(formData.email, formData.password, formData.displayName);
            if (onSuccess) onSuccess();
        } catch (error) {
            console.error('Registration failed:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            className="max-w-md mx-auto p-10 bg-white rounded-[2.5rem] border border-slate-200 shadow-2xl shadow-sky-500/10"
            style={{ opacity: 1 }}
        >
            <h2 className="text-3xl font-black text-slate-800 mb-2 text-center tracking-tighter uppercase">
                Tạo tài khoản
            </h2>
            <p className="text-slate-500 text-center mb-8 text-sm">Bắt đầu hành trình Locket Onion của bạn</p>

            <form onSubmit={handleSubmit} className="space-y-5">
                <div className="group">
                    <label className="block text-sm font-medium text-slate-600 mb-2">
                        Họ và tên *
                    </label>
                    <input
                        type="text"
                        name="displayName"
                        value={formData.displayName}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        className={`w-full px-5 py-4 bg-white border ${errors.displayName && touched.displayName
                            ? 'border-red-400'
                            : 'border-slate-200'
                            } rounded-2xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 transition-all hover:border-sky-300`}
                        placeholder="Họ và tên của bạn"
                    />
                    {errors.displayName && touched.displayName && (
                        <p className="mt-1 text-sm text-red-500">{errors.displayName}</p>
                    )}
                </div>
                <div className="group">
                    <label className="block text-sm font-medium text-slate-600 mb-2">
                        Email *
                    </label>
                    <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        className={`w-full px-5 py-4 bg-white border ${errors.email && touched.email
                            ? 'border-red-400'
                            : 'border-slate-200'
                            } rounded-2xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 transition-all hover:border-sky-300`}
                        placeholder="email@example.com"
                    />
                    {errors.email && touched.email && (
                        <p className="mt-1 text-sm text-red-500">{errors.email}</p>
                    )}
                </div>
                <div className="group">
                    <label className="block text-sm font-medium text-slate-600 mb-2">
                        Mật khẩu *
                    </label>
                    <div className="relative">
                        <input
                            type={showPassword ? 'text' : 'password'}
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            className={`w-full px-5 py-4 bg-white border ${errors.password && touched.password
                                ? 'border-red-400'
                                : 'border-slate-200'
                                } rounded-2xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 transition-all hover:border-sky-300`}
                            placeholder="Mật khẩu (ít nhất 6 ký tự)"
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                        >
                            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                        </button>
                    </div>
                    {errors.password && touched.password && (
                        <p className="mt-1 text-sm text-red-500">{errors.password}</p>
                    )}
                </div>
                <div className="group">
                    <label className="block text-sm font-medium text-slate-600 mb-2">
                        Xác nhận mật khẩu *
                    </label>
                    <div className="relative">
                        <input
                            type={showConfirmPassword ? 'text' : 'password'}
                            name="confirmPassword"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            className={`w-full px-5 py-4 bg-white border ${errors.confirmPassword && touched.confirmPassword
                                ? 'border-red-400'
                                : 'border-slate-200'
                                } rounded-2xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 transition-all hover:border-sky-300`}
                            placeholder="Xác nhận mật khẩu"
                        />
                        <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                        >
                            {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                        </button>
                    </div>
                    {errors.confirmPassword && touched.confirmPassword && (
                        <p className="mt-1 text-sm text-red-500">{errors.confirmPassword}</p>
                    )}
                </div>
                <button
                    type="submit"
                    disabled={loading}
                    className="btn-onion w-full py-4 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {loading ? (
                        <>
                            <Loader className="w-5 h-5 animate-spin" />
                            <span>Đang xử lý...</span>
                        </>
                    ) : (
                        <span>Đăng ký tham gia</span>
                    )}
                </button>
            </form>
        </div>
    );
};

export default RegisterForm;
