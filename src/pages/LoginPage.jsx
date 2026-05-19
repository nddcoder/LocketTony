import React, { useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { signInWithGoogle, signInWithEmail, resetPassword } from '../services/authService';
import { Eye, EyeOff, Loader, ArrowLeft } from 'lucide-react';
import SEO from '../components/SEO';

const LoginPage = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const redirectTo = searchParams.get('redirect') || '/dashboard';
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [googleLoading, setGoogleLoading] = useState(false);
    const [showForgotPassword, setShowForgotPassword] = useState(false);
    const [resetEmail, setResetEmail] = useState('');
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await signInWithEmail(formData.email, formData.password);
            window.location.href = redirectTo;
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleSignIn = async () => {
        setGoogleLoading(true);
        try {
            await signInWithGoogle();
        } catch (error) {
            console.error(error);
            setGoogleLoading(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await resetPassword(resetEmail);
            setShowForgotPassword(false);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-sky-50 to-pink-50 flex items-center justify-center px-4 relative overflow-hidden">
            <SEO title="Đăng nhập - Locket Onion" />
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-sky-200/30 rounded-full blur-3xl animate-glow-pulse"></div>
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-pink-200/30 rounded-full blur-3xl animate-glow-pulse delay-1000"></div>
            </div>

            {showForgotPassword ? (
                <div className="max-w-md w-full bg-white rounded-[2.5rem] p-10 border border-sky-100 shadow-2xl shadow-sky-500/10 relative z-10 animate-scale-in">
                    <button
                        onClick={() => setShowForgotPassword(false)}
                        className="flex items-center text-slate-500 hover:text-slate-800 mb-6 transition"
                    >
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Quay lại
                    </button>

                    <h2 className="text-2xl font-black text-slate-800 mb-2 tracking-tight">Quên mật khẩu?</h2>
                    <p className="text-slate-500 text-sm mb-8">Nhập email để nhận mã khôi phục</p>

                    <form onSubmit={handleResetPassword} className="space-y-5">
                        <input
                            type="email"
                            value={resetEmail}
                            onChange={(e) => setResetEmail(e.target.value)}
                            className="input-onion"
                            placeholder="Email của bạn"
                            required
                        />
                        <button
                            type="submit"
                            disabled={loading}
                            className="btn-onion w-full flex items-center justify-center"
                        >
                            {loading ? <Loader className="w-5 h-5 animate-spin" /> : 'Gửi email khôi phục'}
                        </button>
                    </form>
                </div>
            ) : (
                <div className="max-w-md w-full bg-white rounded-[2.5rem] p-10 border border-slate-200 shadow-2xl shadow-sky-500/10 relative z-10 animate-fade-in-up">
                    <div className="flex justify-center mb-8">
                        <img
                            src="/onion.jpg"
                            alt="Locket Onion"
                            className="w-16 h-16 rounded-2xl shadow-lg shadow-sky-500/20 animate-float border border-sky-200"
                        />
                    </div>

                    <h2 className="text-3xl font-black text-slate-800 mb-2 text-center tracking-tight">Chào mừng trở lại</h2>
                    <p className="text-slate-500 text-center mb-8 text-sm">Đăng nhập để nâng cấp Locket Onion</p>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="animate-fade-in-up delay-100" style={{ animationFillMode: 'backwards' }}>
                            <label className="block text-sm font-medium text-slate-600 mb-2">Email</label>
                            <input
                                type="email"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                className="input-onion"
                                placeholder="Email của bạn"
                                required
                            />
                        </div>

                        <div className="animate-fade-in-up delay-200" style={{ animationFillMode: 'backwards' }}>
                            <div className="flex justify-between items-center mb-2">
                                <label className="block text-sm font-medium text-slate-600">Mật khẩu</label>
                                <Link
                                    to="/forgot-password"
                                    className="text-xs text-sky-500 hover:text-sky-600 transition"
                                >
                                    Quên mật khẩu?
                                </Link>
                            </div>
                            <div className="relative">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    className="input-onion pr-12"
                                    placeholder="••••••••"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition"
                                >
                                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>
                        </div>

                        <div className="animate-fade-in-up delay-300" style={{ animationFillMode: 'backwards' }}>
                            <button
                                type="submit"
                                disabled={loading}
                                className="btn-onion w-full flex items-center justify-center"
                            >
                                {loading ? <Loader className="w-5 h-5 animate-spin" /> : 'Đăng nhập'}
                            </button>
                        </div>
                    </form>

                    <div className="mt-6 animate-fade-in-up delay-400" style={{ animationFillMode: 'backwards' }}>
                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-slate-200"></div>
                            </div>
                            <div className="relative flex justify-center text-sm">
                                <span className="px-4 bg-white text-slate-400">hoặc</span>
                            </div>
                        </div>

                        <button
                            onClick={handleGoogleSignIn}
                            disabled={googleLoading}
                            className={`mt-6 w-full py-3.5 bg-slate-50 text-slate-700 border border-slate-200 rounded-xl font-semibold transition flex items-center justify-center space-x-3 ${googleLoading ? 'opacity-70 cursor-not-allowed' : 'hover:bg-slate-100 hover:border-slate-300 hover:scale-[1.02] active:scale-95'}`}
                        >
                            {googleLoading ? (
                                <>
                                    <Loader className="w-5 h-5 animate-spin text-slate-500" />
                                    <span>Đang chuyển hướng...</span>
                                </>
                            ) : (
                                <>
                                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                                    </svg>
                                    <span>Đăng nhập với Google</span>
                                </>
                            )}
                        </button>
                    </div>

                    <p className="mt-8 text-center text-slate-500 text-sm animate-fade-in delay-500" style={{ animationFillMode: 'backwards' }}>
                        Chưa có tài khoản?{' '}
                        <Link to="/register" className="text-sky-500 font-bold hover:text-sky-600 transition">
                            Đăng ký ngay
                        </Link>
                    </p>
                </div>
            )}
        </div>
    );
};

export default LoginPage;

