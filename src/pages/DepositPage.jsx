import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { QrCode, Loader, CheckCircle, ArrowLeft, Wallet } from 'lucide-react';
import { generateVietQRUrl, BANK_CONFIG } from '../utils/vietqr';
import { createDeposit, checkDepositStatus, subscribeToDeposit } from '../services/balanceService';
import { getCurrentUser } from '../services/authService';
import SEO from '../components/SEO';
import toast from 'react-hot-toast';

const DepositPage = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [amount, setAmount] = useState('');
    const [deposit, setDeposit] = useState(null);
    const [qrUrl, setQrUrl] = useState('');
    const [loading, setLoading] = useState(false);
    const [checking, setChecking] = useState(false);

    const presetAmounts = [50000, 100000, 200000, 500000];

    useEffect(() => {
        loadUser();
    }, []);

    useEffect(() => {
        if (deposit) {
            const unsubscribe = subscribeToDeposit(deposit.depositCode, (updatedDeposit) => {
                if (updatedDeposit.status === 'CONFIRMED') {
                    toast.success('Nạp tiền thành công! Đang chuyển hướng...');
                    setTimeout(() => navigate('/'), 2000);
                }
            });
            const interval = setInterval(async () => {
                const status = await checkDepositStatus(deposit.depositCode);
                if (status === 'CONFIRMED') {
                    toast.success('Nạp tiền thành công!');
                    navigate('/');
                }
            }, 5000);

            return () => {
                unsubscribe();
                clearInterval(interval);
            };
        }
    }, [deposit, navigate]);

    const loadUser = async () => {
        const currentUser = await getCurrentUser();
        if (!currentUser) {
            navigate('/login');
            return;
        }
        setUser(currentUser);
    };

    const handleCreateDeposit = async () => {
        const numAmount = parseInt(amount);
        if (!numAmount || numAmount < 10000) {
            toast.error('Số tiền tối thiểu là 10,000đ');
            return;
        }

        setLoading(true);
        try {
            const depositData = await createDeposit(user.id, numAmount);
            setDeposit(depositData);
            const qr = generateVietQRUrl(numAmount, depositData.depositCode);
            setQrUrl(qr);

            toast.success('Đã tạo mã nạp tiền!');
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-sky-50 to-pink-50 text-slate-800 py-20 px-4">
            <SEO title="Nạp tiền - Locket Onion" />

            <div className="container mx-auto max-w-2xl">
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center text-slate-500 hover:text-slate-800 mb-8 transition"
                >
                    <ArrowLeft className="w-5 h-5 mr-2" />
                    Quay lại
                </button>

                {!deposit ? (
                    /* Step 1: Enter Amount */
                    <div className="bg-white rounded-3xl p-8 animate-fade-in-up border border-slate-200 shadow-xl shadow-sky-500/5">
                        <div className="flex items-center justify-center mb-8">
                            <div className="w-16 h-16 bg-gradient-to-br from-sky-400 to-sky-600 rounded-2xl flex items-center justify-center shadow-md shadow-sky-500/20">
                                <Wallet className="w-8 h-8 text-white" />
                            </div>
                        </div>

                        <h1 className="text-3xl font-black text-center mb-2 tracking-tight text-slate-800">Nạp tiền vào tài khoản</h1>
                        <p className="text-slate-500 text-center mb-8">Chọn hoặc nhập số tiền bạn muốn nạp</p>
                        <div className="grid grid-cols-2 gap-4 mb-6">
                            {presetAmounts.map((preset) => (
                                <button
                                    key={preset}
                                    onClick={() => setAmount(preset.toString())}
                                    className={`py-4 rounded-xl font-bold transition-all ${amount === preset.toString()
                                        ? 'bg-sky-500 text-white shadow-md shadow-sky-500/20'
                                        : 'bg-slate-50 hover:bg-sky-50 border border-slate-200 text-slate-700 hover:border-sky-300'
                                        }`}
                                >
                                    {preset.toLocaleString('vi-VN')}đ
                                </button>
                            ))}
                        </div>
                        <div className="mb-8">
                            <label className="block text-sm font-medium text-slate-600 mb-2">Hoặc nhập số tiền khác</label>
                            <div className="relative">
                                <input
                                    type="number"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    placeholder="Nhập số tiền..."
                                    className="input-onion text-xl font-bold pr-16"
                                    min="10000"
                                    step="1000"
                                />
                                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 font-medium">VNĐ</span>
                            </div>
                            <p className="text-xs text-slate-400 mt-2">Tối thiểu: 10,000đ</p>
                        </div>

                        <button
                            onClick={handleCreateDeposit}
                            disabled={loading || !amount}
                            className="btn-onion w-full flex items-center justify-center text-lg"
                        >
                            {loading ? (
                                <Loader className="w-5 h-5 animate-spin" />
                            ) : (
                                <>Tạo mã nạp tiền</>
                            )}
                        </button>
                    </div>
                ) : (
                    /* Step 2: Show QR */
                    <div className="bg-white rounded-3xl p-8 animate-scale-in border border-slate-200 shadow-xl shadow-sky-500/5">
                        <div className="flex items-center justify-center mb-6">
                            <QrCode className="w-8 h-8 text-sky-500 mr-3" />
                            <h2 className="text-2xl font-black text-slate-800">Quét mã để nạp tiền</h2>
                        </div>
                        <div className="bg-white p-6 rounded-2xl mb-6 flex items-center justify-center border border-slate-100 shadow-sm">
                            {qrUrl ? (
                                <img
                                    src={qrUrl}
                                    alt="VietQR Deposit"
                                    className="max-w-full h-auto"
                                    onError={() => toast.error('Không thể tải mã QR')}
                                />
                            ) : (
                                <Loader className="w-8 h-8 animate-spin text-slate-400" />
                            )}
                        </div>
                        <div className="bg-sky-50 rounded-2xl p-6 mb-6 space-y-3 border border-sky-100">
                            <div className="flex justify-between">
                                <span className="text-slate-500">Mã nạp tiền</span>
                                <span className="font-mono font-bold text-sky-600">{deposit.depositCode}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-500">Số tiền</span>
                                <span className="font-bold text-xl text-slate-800">{deposit.amount.toLocaleString('vi-VN')}đ</span>
                            </div>
                        </div>
                        <div className="flex items-center justify-center text-sky-500 mb-6">
                            <Loader className="w-5 h-5 mr-2 animate-spin" />
                            <span className="font-medium">Đang chờ thanh toán...</span>
                        </div>
                        <div className="bg-slate-50 rounded-xl p-4 mb-4 space-y-2 text-sm border border-slate-100">
                            <div className="flex justify-between">
                                <span className="text-slate-500">Ngân hàng</span>
                                <span className="font-medium text-slate-700">MB Bank</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-500">Số Tài Khoản</span>
                                <span className="font-mono text-slate-700">{BANK_CONFIG.accountNo}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-500">Chủ Tài Khoản</span>
                                <span className="font-mono text-slate-700">{BANK_CONFIG.accountName}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-500">Nội dung CK</span>
                                <span className="font-mono text-sky-600 font-bold">LOCKETONION{deposit.depositCode}</span>
                            </div>
                        </div>

                        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-center">
                            <p className="text-sm text-emerald-700">
                                ⚡ Tích hợp thanh toán tự động - Duyệt đơn trong vòng 5 giây sau khi chuyển khoản!
                            </p>
                        </div>

                        <button
                            onClick={() => setDeposit(null)}
                            className="mt-6 w-full py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition"
                        >
                            Hủy và tạo mã mới
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DepositPage;
