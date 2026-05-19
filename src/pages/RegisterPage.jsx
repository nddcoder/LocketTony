import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import RegisterForm from '../components/RegisterForm';
import SEO from '../components/SEO';

const RegisterPage = () => {
    const navigate = useNavigate();

    const handleSuccess = () => {
        window.location.href = '/dashboard';
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-sky-50 to-pink-50 flex items-center justify-center px-4 py-20 relative overflow-hidden">
            <SEO title="Đăng ký - Locket Onion" description="Đăng ký tài khoản để sở hữu Locket Onion vĩnh viễn" />
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-1/3 right-1/4 w-80 h-80 bg-sky-200/30 rounded-full blur-3xl animate-glow-pulse"></div>
                <div className="absolute bottom-1/3 left-1/4 w-80 h-80 bg-pink-200/30 rounded-full blur-3xl animate-glow-pulse delay-700"></div>
            </div>

            <div className="max-w-2xl w-full relative z-10 animate-fade-in-up" style={{ opacity: 1 }}>
                <RegisterForm onSuccess={handleSuccess} />

                <p className="mt-8 text-center text-slate-500 text-sm animate-fade-in delay-500">
                    Đã có tài khoản?{' '}
                    <Link to="/login" className="text-sky-500 font-bold hover:text-sky-600 transition">
                        Đăng nhập ngay
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default RegisterPage;
