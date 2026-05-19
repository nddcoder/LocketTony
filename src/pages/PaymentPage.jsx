import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { QrCode, Loader, CheckCircle, Clock, Copy, ShieldCheck } from 'lucide-react';
import { generateVietQRUrl, BANK_CONFIG } from '../utils/vietqr';
import { getOrderByCode } from '../services/orderService';
import apiClient from '../services/apiClient';
import SEO from '../components/SEO';
import toast from 'react-hot-toast';

const PaymentPage = () => {
    const { orderCode } = useParams();
    const navigate = useNavigate();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [qrUrl, setQrUrl] = useState('');
    const [checking, setChecking] = useState(false);

    useEffect(() => {
        loadOrder();
        const interval = setInterval(checkPaymentStatus, 10000);
        return () => clearInterval(interval);
    }, [orderCode]);

    const loadOrder = async () => {
        try {
            const orderData = await getOrderByCode(orderCode);
            if (!orderData) {
                toast.error('Không tìm thấy đơn hàng');
                navigate('/');
                return;
            }

            setOrder(orderData);
            const qr = generateVietQRUrl(orderData.amount, orderCode);
            setQrUrl(qr);

            if (orderData.status === 'PAID') {
                toast.success('Đơn hàng đã được thanh toán!');
                setTimeout(() => navigate('/'), 2000);
            }
        } catch (error) {
            console.error('Error loading order:', error);
            toast.error('Không thể tải thông tin đơn hàng');
        } finally {
            setLoading(false);
        }
    };

    const checkPaymentStatus = async () => {
        if (!orderCode || checking) return;

        setChecking(true);
        try {
            const verifyRes = await apiClient(`/order_api.php?action=verify-payment&code=${orderCode}`, { method: 'GET' });
            
            if (verifyRes.success && verifyRes.status === 'PAID') {
                setOrder(prev => ({ ...prev, status: 'PAID' }));
                toast.success('Thanh toán thành công! Đang chuyển hướng...');
                setTimeout(() => navigate('/'), 2000);
            }
        } catch (error) {
            console.error('Error checking payment status:', error);
        } finally {
            setChecking(false);
        }
    };

    const handleCopy = (text, type) => {
        navigator.clipboard.writeText(text);
        toast.success(`Đã sao chép ${type}!`);
    };

    if (loading || !order) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-sky-50 to-pink-50 flex items-center justify-center">
                <Loader className="w-8 h-8 text-sky-500 animate-spin" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-sky-50 to-pink-50 text-slate-800 py-12 px-4 sm:px-6">
            <SEO title="Thanh toán an toàn - Locket Onion" />
            <div className="max-w-5xl mx-auto">
                <div className="text-center mb-10">
                    <div className="inline-flex items-center justify-center p-3 bg-white rounded-full shadow-sm mb-4">
                        <ShieldCheck className="w-8 h-8 text-sky-500" />
                    </div>
                    <h1 className="text-3xl md:text-4xl font-black mb-3 uppercase tracking-tighter text-slate-800">Thanh Toán An Toàn</h1>
                    <p className="text-slate-500 font-medium max-w-lg mx-auto">
                        Mở app ngân hàng quét mã QR để sở hữu <span className="text-pink-500 font-bold">Locket Onion</span> vĩnh viễn
                    </p>
                </div>

                <div className="grid lg:grid-cols-12 gap-8 items-start">
                    <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-2xl shadow-sky-500/10 relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-sky-50 to-white -z-10" />
                        
                        <div className="flex items-center justify-center mb-6">
                            <QrCode className="w-6 h-6 text-sky-500 mr-2" />
                            <h2 className="text-xl font-bold text-slate-800 uppercase tracking-wide">Quét Mã VietQR</h2>
                        </div>

                        <div className="bg-white p-4 sm:p-6 rounded-2xl mb-6 flex items-center justify-center border-2 border-dashed border-sky-200 relative group">
                            <div className="absolute inset-0 bg-sky-500/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                            {qrUrl ? (
                                <img
                                    src={qrUrl}
                                    alt="VietQR Payment"
                                    className="w-full max-w-[280px] h-auto rounded-xl shadow-sm mix-blend-multiply"
                                    onError={() => toast.error('Không thể tải mã QR')}
                                />
                            ) : (
                                <div className="w-full aspect-square max-w-[280px] flex items-center justify-center text-slate-300">
                                    <Loader className="w-10 h-10 animate-spin" />
                                </div>
                            )}
                        </div>

                        {order.status === 'PENDING' ? (
                            <div className="flex flex-col items-center justify-center p-4 bg-sky-50 rounded-2xl border border-sky-100">
                                <div className="flex items-center text-sky-600 font-semibold mb-1">
                                    <Clock className="w-5 h-5 mr-2 animate-spin-slow" />
                                    Hệ thống đang chờ thanh toán
                                </div>
                                <p className="text-xs text-sky-500 text-center">
                                    Quét mã bằng App Ngân Hàng hoặc Momo
                                </p>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                                <div className="flex items-center text-emerald-600 font-bold text-lg mb-1">
                                    <CheckCircle className="w-6 h-6 mr-2" />
                                    Đã Thanh Toán
                                </div>
                                <p className="text-xs text-emerald-500">Giao dịch đã được ghi nhận</p>
                            </div>
                        )}
                    </div>
                    <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xl shadow-pink-500/5">
                        <h2 className="text-xl font-bold uppercase tracking-tight mb-6 text-slate-800 border-b border-slate-100 pb-4">
                            Chi Tiết Giao Dịch
                        </h2>

                        <div className="space-y-4 mb-8">
                            <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-xs font-bold text-slate-400 uppercase mb-1">Ngân hàng</p>
                                        <p className="font-semibold text-slate-800 text-lg">MB Bank</p>
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-slate-400 uppercase mb-1">Chủ tài khoản</p>
                                        <p className="font-semibold text-slate-800 text-lg">{BANK_CONFIG.accountName}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="grid sm:grid-cols-2 gap-4">
                                <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm flex flex-col justify-center">
                                    <p className="text-xs font-bold text-slate-400 uppercase mb-1">Số tài khoản</p>
                                    <div className="flex items-center justify-between">
                                        <p className="font-mono font-black text-sky-600 text-xl tracking-wider">{BANK_CONFIG.accountNo}</p>
                                        <button 
                                            onClick={() => handleCopy(BANK_CONFIG.accountNo, 'Số tài khoản')}
                                            className="p-2 text-slate-400 hover:text-sky-500 hover:bg-sky-50 rounded-lg transition-colors"
                                        >
                                            <Copy className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>
                                
                                <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm flex flex-col justify-center">
                                    <p className="text-xs font-bold text-slate-400 uppercase mb-1">Số tiền (VNĐ)</p>
                                    <div className="flex items-center justify-between">
                                        <p className="font-black text-pink-500 text-xl tracking-tight">{order.amount?.toLocaleString('vi-VN')} đ</p>
                                        <button 
                                            onClick={() => handleCopy(order.amount?.toString(), 'Số tiền')}
                                            className="p-2 text-slate-400 hover:text-pink-500 hover:bg-pink-50 rounded-lg transition-colors"
                                        >
                                            <Copy className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-yellow-50/50 rounded-2xl p-4 border border-yellow-100 shadow-sm">
                                <p className="text-xs font-bold text-slate-400 uppercase mb-1">Nội dung chuyển khoản (Bắt buộc)</p>
                                <div className="flex items-center justify-between">
                                    <p className="font-mono font-black text-yellow-700 text-lg sm:text-xl break-all mr-2">
                                        LOCKETONION{order.orderCode}
                                    </p>
                                    <button 
                                        onClick={() => handleCopy(`LOCKETONION${order.orderCode}`, 'Nội dung')}
                                        className="p-2 text-yellow-600 hover:bg-yellow-100 rounded-lg transition-colors shrink-0"
                                    >
                                        <Copy className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100 relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-1 h-full bg-sky-400" />
                            <h3 className="font-bold text-sky-600 uppercase tracking-widest text-xs mb-3">Lưu ý khi chuyển khoản:</h3>
                            <ul className="text-sm text-slate-600 space-y-2 font-medium">
                                <li className="flex items-start">
                                    <span className="text-sky-500 mr-2">•</span> 
                                    Nhập ĐÚNG nội dung chuyển khoản để hệ thống tự động nhận diện.
                                </li>
                                <li className="flex items-start">
                                    <span className="text-sky-500 mr-2">•</span> 
                                    Sau khi thanh toán thành công, vui lòng đợi 1-2 phút.
                                </li>
                                <li className="flex items-start">
                                    <span className="text-sky-500 mr-2">•</span> 
                                    Không tắt trình duyệt trong quá trình chờ xác nhận.
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PaymentPage;
