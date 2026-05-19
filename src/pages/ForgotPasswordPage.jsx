import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Mail, KeyRound, Lock, Loader, CheckCircle, RefreshCw } from 'lucide-react';
import { sendPasswordResetOTP, verifyPasswordResetOTP, resetPasswordWithOTP } from '../services/authService';
import SEO from '../components/SEO';

const ForgotPasswordPage = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState(1); // 1: Email, 2: OTP, 3: New Password
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [countdown, setCountdown] = useState(0);
    const [canResend, setCanResend] = useState(false);

    const otpRefs = useRef([]);
    useEffect(() => {
        if (countdown > 0) {
            const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
            return () => clearTimeout(timer);
        } else if (step === 2) {
            setCanResend(true);
        }
    }, [countdown, step]);
    const handleSendOTP = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const result = await sendPasswordResetOTP(email);
            if (result.success) {
                setStep(2);
                setCountdown(60); // 60 seconds countdown
                setCanResend(false);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };
    const handleOtpChange = (index, value) => {
        if (!/^\d*$/.test(value)) return; // Only allow digits

        const newOtp = [...otp];
        newOtp[index] = value.slice(-1); // Only take last digit
        setOtp(newOtp);
        if (value && index < 5) {
            otpRefs.current[index + 1]?.focus();
        }
    };
    const handleOtpKeyDown = (index, e) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            otpRefs.current[index - 1]?.focus();
        }
    };
    const handleOtpPaste = (e) => {
        e.preventDefault();
        const pastedData = e.clipboardData.getData('text').slice(0, 6);
        if (!/^\d+$/.test(pastedData)) return;

        const newOtp = pastedData.split('').slice(0, 6);
        while (newOtp.length < 6) newOtp.push('');
        setOtp(newOtp);
        const lastIndex = Math.min(pastedData.length - 1, 5);
        otpRefs.current[lastIndex]?.focus();
    };
    const handleVerifyOTP = async (e) => {
        e.preventDefault();
        const otpCode = otp.join('');
        if (otpCode.length !== 6) return;

        setLoading(true);
        try {
            const result = await verifyPasswordResetOTP(email, otpCode);
            if (result.success) {
                setStep(3);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };
    const handleResetPassword = async (e) => {
        e.preventDefault();

        if (newPassword !== confirmPassword) {
            return;
        }

        if (newPassword.length < 6) {
            return;
        }

        setLoading(true);
        try {
            const otpCode = otp.join('');
            const result = await resetPasswordWithOTP(email, otpCode, newPassword);
            if (result.success) {
                setTimeout(() => navigate('/login'), 2000);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };
    const handleResendOTP = async () => {
        if (!canResend) return;
        setLoading(true);
        try {
            const result = await sendPasswordResetOTP(email);
            if (result.success) {
                setCountdown(60);
                setCanResend(false);
                setOtp(['', '', '', '', '', '']);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-sky-50 to-pink-50 flex items-center justify-center px-4 relative overflow-hidden">
            <SEO title="Quên mật khẩu - Locket Onion" />
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-sky-200/30 rounded-full blur-3xl animate-glow-pulse"></div>
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-pink-200/30 rounded-full blur-3xl animate-glow-pulse delay-1000"></div>
            </div>

            <div className="max-w-md w-full bg-white rounded-[2.5rem] p-10 border border-slate-200 shadow-2xl shadow-sky-500/10 relative z-10 animate-scale-in">
                <Link
                    to="/login"
                    className="flex items-center text-slate-500 hover:text-slate-800 mb-6 transition"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Quay lại đăng nhập
                </Link>
                <div className="flex items-center justify-center mb-8">
                    {[1, 2, 3].map((s) => (
                        <React.Fragment key={s}>
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all duration-300 ${step >= s
                                    ? 'bg-gradient-to-br from-sky-400 to-sky-600 text-white shadow-md shadow-sky-500/20'
                                    : 'bg-slate-100 text-slate-400 border border-slate-200'
                                }`}>
                                {step > s ? <CheckCircle className="w-5 h-5" /> : s}
                            </div>
                            {s < 3 && (
                                <div className={`w-16 h-1 mx-2 rounded-full transition-all duration-300 ${step > s ? 'bg-sky-500' : 'bg-slate-200'
                                    }`} />
                            )}
                        </React.Fragment>
                    ))}
                </div>
                {step === 1 && (
                    <div className="animate-fade-in-up">
                        <div className="text-center mb-8">
                            <div className="w-16 h-16 bg-sky-50 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-sky-100">
                                <Mail className="w-8 h-8 text-sky-500" />
                            </div>
                            <h2 className="text-2xl font-black text-slate-800 mb-2">Quên mật khẩu?</h2>
                            <p className="text-slate-500 text-sm">Nhập email để nhận mã xác thực 6 số</p>
                        </div>

                        <form onSubmit={handleSendOTP} className="space-y-5">
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="input-onion"
                                placeholder="Email của bạn"
                                required
                            />
                            <button
                                type="submit"
                                disabled={loading}
                                className="btn-onion w-full flex items-center justify-center"
                            >
                                {loading ? <Loader className="w-5 h-5 animate-spin" /> : 'Gửi mã OTP'}
                            </button>
                        </form>
                    </div>
                )}
                {step === 2 && (
                    <div className="animate-fade-in-up">
                        <div className="text-center mb-8">
                            <div className="w-16 h-16 bg-sky-50 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-sky-100">
                                <KeyRound className="w-8 h-8 text-sky-500" />
                            </div>
                            <h2 className="text-2xl font-black text-slate-800 mb-2">Nhập mã OTP</h2>
                            <p className="text-slate-500 text-sm">
                                Mã 6 số đã được gửi đến<br />
                                <span className="text-sky-500 font-medium">{email}</span>
                            </p>
                        </div>

                        <form onSubmit={handleVerifyOTP} className="space-y-6">
                            <div className="flex justify-center gap-2">
                                {otp.map((digit, index) => (
                                    <input
                                        key={index}
                                        ref={(el) => otpRefs.current[index] = el}
                                        type="text"
                                        inputMode="numeric"
                                        maxLength={1}
                                        value={digit}
                                        onChange={(e) => handleOtpChange(index, e.target.value)}
                                        onKeyDown={(e) => handleOtpKeyDown(index, e)}
                                        onPaste={handleOtpPaste}
                                        className="w-12 h-14 text-center text-2xl font-bold bg-white border-2 border-slate-200 rounded-xl text-slate-800 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 outline-none transition"
                                    />
                                ))}
                            </div>
                            <div className="text-center">
                                {countdown > 0 ? (
                                    <p className="text-slate-500 text-sm">
                                        Gửi lại mã sau <span className="text-sky-500 font-bold">{countdown}s</span>
                                    </p>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={handleResendOTP}
                                        disabled={loading}
                                        className="text-sky-500 hover:text-sky-600 text-sm font-medium flex items-center justify-center mx-auto transition"
                                    >
                                        <RefreshCw className={`w-4 h-4 mr-1 ${loading ? 'animate-spin' : ''}`} />
                                        Gửi lại mã OTP
                                    </button>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={loading || otp.join('').length !== 6}
                                className="btn-onion w-full flex items-center justify-center disabled:opacity-50"
                            >
                                {loading ? <Loader className="w-5 h-5 animate-spin" /> : 'Xác nhận'}
                            </button>
                        </form>

                        <button
                            onClick={() => setStep(1)}
                            className="w-full mt-4 py-3 text-slate-500 hover:text-slate-800 transition text-sm"
                        >
                            Đổi email khác
                        </button>
                    </div>
                )}
                {step === 3 && (
                    <div className="animate-fade-in-up">
                        <div className="text-center mb-8">
                            <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-emerald-100">
                                <Lock className="w-8 h-8 text-emerald-500" />
                            </div>
                            <h2 className="text-2xl font-black text-slate-800 mb-2">Đặt mật khẩu mới</h2>
                            <p className="text-slate-500 text-sm">Nhập mật khẩu mới cho tài khoản của bạn</p>
                        </div>

                        <form onSubmit={handleResetPassword} className="space-y-5">
                            <div>
                                <label className="block text-sm font-medium text-slate-600 mb-2">Mật khẩu mới</label>
                                <input
                                    type="password"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    className="input-onion"
                                    placeholder="Tối thiểu 6 ký tự"
                                    minLength={6}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-600 mb-2">Xác nhận mật khẩu</label>
                                <input
                                    type="password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    className={`input-onion ${confirmPassword && newPassword !== confirmPassword ? 'border-red-400' : ''}`}
                                    placeholder="Nhập lại mật khẩu"
                                    required
                                />
                                {confirmPassword && newPassword !== confirmPassword && (
                                    <p className="text-red-500 text-xs mt-2">Mật khẩu không khớp</p>
                                )}
                            </div>
                            <button
                                type="submit"
                                disabled={loading || newPassword.length < 6 || newPassword !== confirmPassword}
                                className="btn-onion w-full flex items-center justify-center disabled:opacity-50"
                            >
                                {loading ? <Loader className="w-5 h-5 animate-spin" /> : 'Đổi mật khẩu'}
                            </button>
                        </form>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ForgotPasswordPage;
