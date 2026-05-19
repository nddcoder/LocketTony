import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
    Smartphone, Wallet, Plus, ShoppingBag, RefreshCw, CheckCircle, Check,
    XCircle, Clock, Loader, Crown, Sparkles, History, ArrowRight, BookOpen, Play, ExternalLink, Copy, BadgePercent, User, AlertCircle, RotateCcw
} from 'lucide-react';
import { signOut } from '../services/authService';
import { getBalance } from '../services/balanceService';
import { getOrdersByUser } from '../services/orderService';
import { upgradeLocket, retryUpgrade, getUserLocketUpgrades } from '../services/locketService';
import { getProducts, createOrder, getUserData } from '../services/orderService';
import { deductBalance } from '../services/balanceService';
import { getSettings } from '../services/adminService';
import { checkLocketUser, upgradeLocketGold, pollUpgradeStatus } from '../services/locketGoldApiService';
import toast from 'react-hot-toast';
import SEO from '../components/SEO';
import AuroraBackground from '../components/AuroraBackground';

const AppleIcon = ({ className = "w-4 h-4" }) => (
    <svg className={`${className} fill-current`} viewBox="0 0 170 170" xmlns="http://www.w3.org/2000/svg">
        <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.34.13-9.04-1.84-14.1-5.9-3.58-2.93-7.53-7.7-11.87-14.33-9.33-14.33-14-28.89-14-43.68 0-14.88 3.74-27.06 11.21-36.56 7.47-9.5 16.59-14.36 27.35-14.56 5.32-.1 10.9 1.63 16.73 5.18 5.83 3.55 10.42 5.32 13.78 5.32 3.03 0 7.42-1.63 13.19-4.88 5.76-3.26 11.16-4.8 16.2-4.62 11.39.42 20.32 4.75 26.8 12.98-13.82 8.41-20.62 19.98-20.37 34.68.25 10.87 4.29 20.08 12.11 27.63 7.82 7.55 17.3 11.75 28.45 12.63-2.2 6.37-4.78 12.65-7.73 18.84zm-37.42-111.4c0-7.39 2.6-13.98 7.82-19.78 5.21-5.8 11.58-9.04 19.11-9.72.12 7.78-2.52 14.65-7.94 20.59-5.42 5.95-11.88 9.27-19.38 9.97-.64-.4-.98-.6-.98-.68.21-1.07.42-2.19.42-3.37v2.99z"/>
    </svg>
);

const AndroidIcon = ({ className = "w-4 h-4" }) => (
    <svg className={`${className} fill-current`} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path d="M6 18c0 .55.45 1 1 1h1v3.5c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5V19h2v3.5c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5V19h1c.55 0 1-.45 1-1V8H6v10zM3.5 8C2.67 8 2 8.67 2 9.5v7c0 .83.67 1.5 1.5 1.5S5 17.33 5 16.5v-7C5 8.67 4.33 8 3.5 8zm17 0c-.83 0-1.5.67-1.5 1.5v7c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5v-7c0-.83-.67-1.5-1.5-1.5zm-5.8-3.41l1.1-1.1c.39-.39.39-1.02 0-1.41a.996.996 0 0 0-1.41 0l-1.28 1.28A7.852 7.852 0 0 0 12 3c-1.2 0-2.31.27-3.31.75L7.41 2.47a.996.996 0 1 0-1.41 1.41l1.1 1.1C5.42 6.09 4 8.39 4 11h16c0-2.61-1.42-4.91-3.1-6.41zM9 8.5c-.55 0-1-.45-1-1s.45-1 1-1s1 .45 1 1s-.45 1-1 1zm6 0c-.55 0-1-.45-1-1s.45-1 1-1s1 .45 1 1s-.45 1-1 1z"/>
    </svg>
);

const UserDashboard = ({ user }) => {
    const navigate = useNavigate();
    const [balance, setBalance] = useState(0);
    const [orders, setOrders] = useState([]);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('packages'); // packages, history
    const [userRole, setUserRole] = useState(user?.role || 'user');
    const [ctvDiscount, setCtvDiscount] = useState(30);
    const [showPurchaseModal, setShowPurchaseModal] = useState(false);
    const [showUpgradeModal, setShowUpgradeModal] = useState(false);
    const [showStatusModal, setShowStatusModal] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [locketUsername, setLocketUsername] = useState('');
    const [processing, setProcessing] = useState(false);
    const [queueInfo, setQueueInfo] = useState(null);
    const [upgradeResult, setUpgradeResult] = useState(null);
    const [showRedirectModal, setShowRedirectModal] = useState(false);
    const [savedUsername, setSavedUsername] = useState('');
    const [checkedUser, setCheckedUser] = useState(null);
    const [checkingUser, setCheckingUser] = useState(false);
    const [checkError, setCheckError] = useState(null);
    const [cooldownTimers, setCooldownTimers] = useState({});

    // Admin Contact Modal state
    const [showAdminContactModal, setShowAdminContactModal] = useState(false);
    const [adminContactPackageName, setAdminContactPackageName] = useState('');

    const [countdownSeconds, setCountdownSeconds] = useState(0);
    const handleCheckUsername = async () => {
        if (!locketUsername || locketUsername.trim().length < 2) {
            setCheckError('Vui lòng nhập Username hợp lệ');
            return;
        }

        setCheckingUser(true);
        setCheckError(null);
        setCheckedUser(null);

        try {
            const result = await checkLocketUser(locketUsername.trim());
            if (result.success) {
                setCheckedUser(result);
                setCheckError(null);
            } else {
                setCheckedUser(null);
                setCheckError(result.error || 'Không tìm thấy user');
            }
        } catch (err) {
            setCheckError('Hệ thống Locket đang bận hoặc quá tải, vui lòng thử lại sau ít phút.');
            setCheckedUser(null);
        } finally {
            setCheckingUser(false);
        }
    };
    useEffect(() => {
        if (!showUpgradeModal) {
            setCheckedUser(null);
            setCheckError(null);
            setCheckingUser(false);
            setLocketUsername('');
        }
    }, [showUpgradeModal]);
    useEffect(() => {
        if (queueInfo && queueInfo.estimated_time > 0 && !upgradeResult) {
            setCountdownSeconds(queueInfo.estimated_time);
        }
    }, [queueInfo?.estimated_time]);

    useEffect(() => {
        if (countdownSeconds <= 0 || upgradeResult) return;
        const timer = setInterval(() => {
            setCountdownSeconds(prev => {
                if (prev <= 1) {
                    clearInterval(timer);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(timer);
    }, [countdownSeconds > 0, upgradeResult]);
    useEffect(() => {
        const interval = setInterval(() => {
            setCooldownTimers(prev => {
                const updated = { ...prev };
                let hasChanges = false;

                Object.keys(updated).forEach(orderId => {
                    if (updated[orderId] > 0) {
                        updated[orderId] -= 1;
                        hasChanges = true;
                    } else {
                        delete updated[orderId];
                        hasChanges = true;
                    }
                });

                return hasChanges ? updated : prev;
            });
        }, 1000);

        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        if (user) {
            loadData();
        }
    }, [user]);

    const loadData = async () => {
        setLoading(true);
        try {
            const [balanceData, ordersData, productsData, settingsData] = await Promise.all([
                getBalance(user.id),
                getOrdersByUser(user.id),
                getProducts(),
                getSettings()
            ]);
            setBalance(balanceData);
            setOrders(ordersData);
            
            // Sắp xếp các gói: IOS đầu tiên, Premium ở giữa, Android ở cuối
            const sortedProducts = [...productsData].sort((a, b) => {
                const order = {
                    'Locket Gold Onion Pro': 1,
                    'Locket Gold Onion Premium': 2,
                    'Locket Gold Android': 3
                };
                const orderA = order[a.name] || 99;
                const orderB = order[b.name] || 99;
                return orderA - orderB;
            });
            setProducts(sortedProducts);
            setCtvDiscount(parseInt(settingsData.ctv_discount_percent) || 30);
            const userData = await getUserData(user.id);
            if (userData?.role) {
                setUserRole(userData.role);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleSignOut = async () => {
        await signOut();
    };
    const calculatePrice = (originalPrice) => {
        if (userRole === 'admin') {
            return 0;
        } else if (userRole === 'ctv') {
            return Math.round(originalPrice * (100 - ctvDiscount) / 100);
        }
        return originalPrice;
    };
    const getDiscountInfo = () => {
        if (userRole === 'admin') {
            return { text: 'Miễn phí (Admin)', color: 'text-green-400' };
        } else if (userRole === 'ctv') {
            return { text: `Giảm ${ctvDiscount}% (CTV)`, color: 'text-blue-400' };
        }
        return null;
    };
    const handleBuyClick = (product) => {
        setSelectedProduct(product);
        const priceToCheck = calculatePrice(product.price);
        if (balance < priceToCheck) {
            toast.error(`Số dư không đủ! Bạn cần nạp thêm ${(priceToCheck - balance).toLocaleString('vi-VN')}đ`);
            setShowPurchaseModal(true);
        } else {
            setShowPurchaseModal(true);
        }
    };

    const handleConfirmPurchase = async () => {
        if (!selectedProduct) return;

        setProcessing(true);
        try {
            const apiBase = (process.env.REACT_APP_PHP_API_URL || '/php-backend') + '/api';
            const res = await fetch(`${apiBase}/order_api.php?action=purchase`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('locket_jwt_token')}`
                },
                body: JSON.stringify({
                    productId: selectedProduct.id,
                    productName: selectedProduct.name
                })
            });
            const data = await res.json();

            if (!data.success) {
                if (data.msg === 'INSUFFICIENT_BALANCE') {
                    toast.error('Số dư không đủ!');
                } else {
                    toast.error(data.msg || 'Mua gói thất bại!');
                }
                return;
            }

            toast.success('Mua gói thành công!');
            setShowPurchaseModal(false);
            
            if (selectedProduct.name === 'Locket Gold Android' || selectedProduct.name === 'Locket Gold Onion Premium') {
                setAdminContactPackageName(selectedProduct.name);
                setShowAdminContactModal(true);
            } else {
                setSelectedOrder({ id: data.id, orderCode: data.orderCode, productName: selectedProduct.name });
                setShowUpgradeModal(true);
            }
            
            await loadData();
        } catch (error) {
            console.error('Purchase error:', error);
            toast.error('Có lỗi xảy ra. Vui lòng thử lại!');
        } finally {
            setProcessing(false);
        }
    };
    const handleUpgrade = async () => {
        if (!checkedUser) {
            toast.error('Vui lòng kiểm tra username trước!');
            return;
        }

        setProcessing(true);
        try {
            const cleanedUsername = locketUsername.trim().toLowerCase().replace(/[^a-zA-Z0-9._-]/g, '').substring(0, 30);
            const apiBase = (process.env.REACT_APP_PHP_API_URL || '/php-backend') + '/api';
            const res = await fetch(`${apiBase}/order_api.php?action=save-username`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('locket_jwt_token')}`
                },
                body: JSON.stringify({
                    orderId: selectedOrder.id,
                    locketUsername: cleanedUsername
                })
            });
            const saveResult = await res.json();

            if (!saveResult.success) {
                toast.error(saveResult.msg || 'Lưu username thất bại!');
                return;
            }
            
            setShowUpgradeModal(false);
            setShowStatusModal(true);
            setUpgradeResult(null);

            const upgradeData = saveResult.upgradeData;
            if (upgradeData && upgradeData.success) {
                setQueueInfo(upgradeData);
                startPolling(upgradeData.client_id);
            } else {
                setUpgradeResult({ success: false, error: upgradeData?.error || 'Lỗi kết nối VPS API' });
            }

            await loadData();
        } catch (error) {
            console.error('Upgrade error:', error);
            toast.error('Có lỗi xảy ra. Vui lòng thử lại!');
        } finally {
            setProcessing(false);
        }
    };

    const handleReupgrade = async (username) => {
        setLocketUsername(username);
        setShowStatusModal(true);
        setUpgradeResult(null);
        setQueueInfo(null);
        
        try {
            const apiBase = (process.env.REACT_APP_PHP_API_URL || '/php-backend') + '/api';
            const res = await fetch(`${apiBase}/order_api.php?action=reupgrade`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('locket_jwt_token')}`
                },
                body: JSON.stringify({ username })
            });
            const data = await res.json();
            
            if (data.success && data.upgradeData?.success) {
                setQueueInfo(data.upgradeData);
                startPolling(data.upgradeData.client_id);
            } else {
                setUpgradeResult({ success: false, error: data.msg || data.upgradeData?.error || 'Lỗi hệ thống' });
            }
        } catch (error) {
            console.error('Re-upgrade error:', error);
            setUpgradeResult({ success: false, error: 'Có lỗi kết nối. Vui lòng thử lại!' });
        }
    };

    const isOrderWithin3Months = (createdAt) => {
        if (!createdAt) return true; // fallback if no date provided
        const orderDate = new Date(createdAt);
        const threeMonthsAgo = new Date();
        threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
        return orderDate >= threeMonthsAgo;
    };

    const startPolling = async (clientId) => {
        let pollCount = 0;
        const maxPolls = 100; // 100 × 3s = 5 phút tối đa
        let consecutiveErrors = 0;
        const maxConsecutiveErrors = 5;

        const interval = setInterval(async () => {
            pollCount++;

            if (pollCount > maxPolls) {
                clearInterval(interval);
                setUpgradeResult({ 
                    success: false, 
                    error: 'Quá thời gian chờ (5 phút). Vui lòng kiểm tra lại hoặc liên hệ Admin.' 
                });
                return;
            }

            try {
                const status = await pollUpgradeStatus(clientId);
                if (!status.success) {
                    consecutiveErrors++;
                    if (consecutiveErrors >= maxConsecutiveErrors) {
                        clearInterval(interval);
                        setUpgradeResult({ success: false, error: status.error || 'Mất kết nối tới server. Vui lòng thử lại!' });
                    }
                    return;
                }

                consecutiveErrors = 0; // Reset on success
                setQueueInfo(status);

                if (status.status === 'completed') {
                    clearInterval(interval);
                    setUpgradeResult({ success: true });
                    toast.success('Nâng cấp Locket Gold thành công! 🎉');
                    await loadData();
                } else if (status.status === 'error') {
                    clearInterval(interval);
                    setUpgradeResult({ success: false, error: status.error });
                }
            } catch (error) {
                console.error('Polling error:', error);
                consecutiveErrors++;
                if (consecutiveErrors >= maxConsecutiveErrors) {
                    clearInterval(interval);
                    setUpgradeResult({ success: false, error: 'Mất kết nối tới server. Vui lòng thử lại!' });
                }
            }
        }, 3000);

        return () => clearInterval(interval);
    };

    const handleGoToUpgrade = (username) => {
        window.open(`https://locketonion.shop/upgrade?username=${username}`, '_blank');
    };

    const getStatusBadge = (status) => {
        const styles = {
            SUCCESS: 'bg-green-500/20 text-green-400 border-green-500/30',
            FAILED: 'bg-red-500/20 text-red-400 border-red-500/30',
            PENDING: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
            PROCESSING: 'bg-blue-500/20 text-blue-400 border-blue-500/30'
        };
        const icons = {
            SUCCESS: <CheckCircle className="w-3 h-3 mr-1" />,
            FAILED: <XCircle className="w-3 h-3 mr-1" />,
            PENDING: <Clock className="w-3 h-3 mr-1" />,
            PROCESSING: <Loader className="w-3 h-3 mr-1 animate-spin" />
        };
        const labels = {
            SUCCESS: 'Đã nâng cấp',
            FAILED: 'Thất bại',
            PENDING: 'Chờ xử lý',
            PROCESSING: 'Đang xử lý'
        };

        return (
            <span className={`inline-flex items-center px-2 py-0.5 text-xs rounded-full border ${styles[status] || styles.PENDING}`}>
                {icons[status]}
                {labels[status] || status}
            </span>
        );
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <Loader className="w-8 h-8 text-sky-500 animate-spin" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900">
            <AuroraBackground />
            <SEO title="Dashboard - Locket Onion" />
            <nav className="border-b border-slate-200 bg-white/80 backdrop-blur-md sticky top-0 z-50 shadow-sm" style={{ opacity: 1 }}>
                <div className="container mx-auto px-4 py-4 flex justify-between items-center">
                    <Link to="/" className="flex items-center space-x-2 group">
                        <img
                            src="/onion.jpg"
                            alt="Locket Onion"
                            className="w-10 h-10 rounded-full shadow-sm group-hover:scale-110 transition border border-slate-200"
                        />
                        <span className="text-xl font-black text-gradient-onion uppercase">
                            Locket Onion
                        </span>
                    </Link>
                    <div className="flex items-center space-x-3">
                        <span className="hidden md:block text-slate-600 text-sm px-4 py-2 border border-slate-200 rounded-full bg-slate-50 shadow-sm">
                            {user?.email}
                        </span>
                        {userRole === 'admin' && (
                            <button
                                onClick={() => window.location.href = '/admin'}
                                className="text-sm font-bold text-white px-4 py-2 rounded-full shadow-md hover:scale-105 transition-all"
                                style={{ background: 'linear-gradient(135deg, #0ea5e9, #8b5cf6, #ec4899)' }}
                            >
                                Quản trị
                            </button>
                        )}
                        <button
                            onClick={handleSignOut}
                            className="text-sm text-red-500 px-4 py-2 border border-red-200 rounded-full hover:bg-red-50 hover:border-red-300 transition-all shadow-sm"
                        >
                            Đăng xuất
                        </button>
                    </div>
                </div>
            </nav>

            <main className="container mx-auto px-4 py-8">
                <div className="bg-white rounded-3xl p-6 mb-8 flex flex-col md:flex-row items-center justify-between gap-4 animate-fade-in-up border border-slate-200 shadow-sm relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-sky-500/5 rounded-bl-full -z-10 group-hover:scale-110 transition-transform duration-500"></div>
                    <div className="absolute bottom-0 left-0 w-24 h-24 bg-pink-400/5 rounded-tr-full -z-10 group-hover:scale-110 transition-transform duration-500"></div>

                    <div className="flex items-center space-x-4">
                        <div className="w-14 h-14 bg-gradient-to-br from-sky-400 to-sky-600 rounded-2xl flex items-center justify-center shadow-md shadow-sky-500/20">
                            <Wallet className="w-7 h-7 text-white" />
                        </div>
                        <div>
                            <p className="text-slate-500 text-sm">Số dư tài khoản</p>
                            <p className="text-3xl font-black text-slate-800">{(balance || 0).toLocaleString('vi-VN')}<span className="text-lg text-sky-500 font-bold ml-1">đ</span></p>
                        </div>
                    </div>
                    <Link
                        to="/deposit"
                        className="btn-onion flex items-center space-x-2"
                    >
                        <Plus className="w-5 h-5" />
                        <span>Nạp tiền</span>
                    </Link>
                </div>
                <div className="flex space-x-1 mb-6 border-b border-slate-200 overflow-x-auto justify-center">
                    <button
                        onClick={() => setActiveTab('packages')}
                        className={`px-3 py-2 text-sm font-medium transition whitespace-nowrap ${activeTab === 'packages' ? 'text-sky-600 border-b-2 border-sky-500' : 'text-slate-500 hover:text-slate-800'}`}
                    >
                        <ShoppingBag className="w-4 h-4 inline mr-1" />
                        Gói dịch vụ
                    </button>
                    <button
                        onClick={() => setActiveTab('history')}
                        className={`px-3 py-2 text-sm font-medium transition whitespace-nowrap ${activeTab === 'history' ? 'text-sky-600 border-b-2 border-sky-500' : 'text-slate-500 hover:text-slate-800'}`}
                    >
                        <History className="w-4 h-4 inline mr-1" />
                        Lịch sử mua
                    </button>
                    <button
                        onClick={() => setActiveTab('guide')}
                        className={`px-3 py-2 text-sm font-medium transition whitespace-nowrap ${activeTab === 'guide' ? 'text-sky-600 border-b-2 border-sky-500' : 'text-slate-500 hover:text-slate-800'}`}
                    >
                        <BookOpen className="w-4 h-4 inline mr-1" />
                        Hướng dẫn
                    </button>
                </div>
                {activeTab === 'packages' && (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in-up">
                        {products.map((product, index) => (
                            <div
                                key={product.id}
                                className={`bg-white rounded-3xl p-6 border transition-all duration-300 relative flex flex-col ${product.is_popular ? 'border-sky-300 shadow-lg shadow-sky-500/10' : 'border-slate-200 shadow-sm hover:border-sky-200'}`}
                            >
                                {product.is_popular && (
                                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-gradient-to-r from-sky-500 to-pink-500 text-white text-xs font-bold rounded-full flex items-center shadow-sm">
                                        <Sparkles className="w-3 h-3 mr-1" />
                                        Khuyên dùng
                                    </div>
                                )}
                                {(() => {
                                    const isIos = product.name.toLowerCase().includes('ios') || product.name.toLowerCase().includes('pro') || product.name.toLowerCase().includes('premium');
                                    const isPremium = product.name.toLowerCase().includes('premium');
                                    const osLabel = isIos ? (isPremium ? 'iOS Cao Cấp (Khuyên Dùng)' : 'Dành Cho iOS') : 'Dành Cho Android';
                                    
                                    return (
                                        <>
                                            {/* OS Badge */}
                                            <div className="mb-4 mt-1 relative z-10">
                                                <span className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                                                    isIos
                                                        ? isPremium
                                                            ? 'bg-amber-500/10 text-amber-600 border border-amber-500/20 shadow-sm animate-pulse'
                                                            : 'bg-blue-500/10 text-blue-600 border border-blue-500/20'
                                                        : 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'
                                                }`}>
                                                    {isIos ? <AppleIcon className="w-3.5 h-3.5" /> : <AndroidIcon className="w-3.5 h-3.5" />}
                                                    <span>{osLabel}</span>
                                                </span>
                                            </div>
                                            
                                            <div className="flex items-center space-x-3 mb-2">
                                                <div className={`w-12 h-12 rounded-xl border flex items-center justify-center shadow-sm ${
                                                    isIos
                                                        ? isPremium
                                                            ? 'bg-amber-50 border-amber-100 text-amber-500'
                                                            : 'bg-blue-50 border-blue-100 text-blue-500'
                                                        : 'bg-emerald-50 border-emerald-100 text-emerald-500'
                                                }`}>
                                                    {isPremium ? <Crown className="w-6 h-6" /> : <Smartphone className="w-6 h-6" />}
                                                </div>
                                                <div>
                                                    <h3 className="font-bold text-lg text-slate-800">{product.name}</h3>
                                                    <p className="text-slate-400 text-xs">{product.description}</p>
                                                </div>
                                            </div>
                                        </>
                                    );
                                })()}
                                <div className="mb-4 mt-2">
                                    {userRole !== 'user' && (
                                        <div className="text-sm text-slate-400 line-through mb-1">
                                            {product.price?.toLocaleString('vi-VN')}đ
                                        </div>
                                    )}
                                    <div className="flex items-baseline space-x-1">
                                        <span className="text-3xl font-black text-slate-900">{(calculatePrice(product.price) || 0).toLocaleString('vi-VN')}<span className="text-lg text-slate-400 font-bold ml-1">đ</span></span>
                                    </div>
                                    <span className="text-slate-500 text-sm font-medium">Vĩnh Viễn</span>
                                    {(() => {
                                        const discountInfo = getDiscountInfo();
                                        return discountInfo && (
                                            <div className={`flex items-center mt-1 text-sm ${discountInfo.color}`}>
                                                <BadgePercent className="w-4 h-4 mr-1" />
                                                {discountInfo.text}
                                            </div>
                                        );
                                    })()}
                                </div>
                                {product.features && product.features.length > 0 && (
                                    <ul className="space-y-2.5 mb-6 flex-1">
                                        {product.features.map((feature, idx) => (
                                            <li key={idx} className="flex items-center space-x-2.5 text-sm">
                                                <div className={`p-0.5 rounded-full flex-shrink-0 ${feature.included ? 'bg-sky-100 text-sky-500' : 'bg-slate-100 text-slate-400'}`}>
                                                    <Check className="w-3.5 h-3.5" />
                                                </div>
                                                <span className={feature.included ? 'text-slate-700' : 'text-slate-400'}>{feature.text}</span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                                <button
                                    onClick={() => handleBuyClick(product)}
                                    className={`w-full flex items-center justify-center mt-auto ${product.is_popular ? 'btn-onion' : 'bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100 py-3.5 rounded-2xl font-bold transition-all'}`}
                                >
                                    Mua ngay
                                    <ArrowRight className="w-4 h-4 ml-2" />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
                {activeTab === 'history' && (
                    <div className="space-y-4 animate-fade-in-up">
                        {orders.length === 0 ? (
                            <div className="text-center py-20 text-slate-400">
                                <ShoppingBag className="w-16 h-16 mx-auto mb-4 opacity-30 text-sky-500" />
                                <p>Bạn chưa có đơn hàng nào</p>
                            </div>
                        ) : (
                            orders.map((order) => (
                                <div key={order.id} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                                    <div className="flex-1">
                                        <div className="flex items-center space-x-3 mb-2">
                                            <h3 className="font-bold text-lg text-slate-800">{order.productName}</h3>
                                            {getStatusBadge(order.upgrade_status || order.upgradeStatus || 'PENDING')}
                                        </div>
                                        <div className="flex items-center space-x-4 text-sm text-slate-500">
                                            <span>Mã: {order.orderCode}</span>
                                            <span className="font-medium text-slate-700">{(order.amount || 0).toLocaleString('vi-VN')}đ</span>
                                            {order.locket_username && (
                                                <span className="text-sky-500 font-medium">@{order.locket_username}</span>
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-3">
                                        {order.locket_username ? (
                                            isOrderWithin3Months(order.created_at || order.createdAt) ? (
                                                <button
                                                    onClick={() => {
                                                        if (order.productName === 'Locket Gold Android' || order.productName === 'Locket Gold Onion Premium') {
                                                            setAdminContactPackageName(order.productName);
                                                            setShowAdminContactModal(true);
                                                        } else {
                                                            handleReupgrade(order.locket_username);
                                                        }
                                                    }}
                                                    className="btn-onion flex items-center space-x-2 bg-gradient-to-r from-sky-500 to-indigo-500 text-white border-none"
                                                >
                                                    <RotateCcw className="w-4 h-4" />
                                                    <span>Up Locket Gold Lại</span>
                                                </button>
                                            ) : (
                                                <div className="flex flex-col items-end gap-2">
                                                    <span className="text-xs text-red-500 font-medium bg-red-50 px-3 py-1 rounded-full border border-red-100">
                                                        Đã hết 3 tháng Up Lại
                                                    </span>
                                                    <button
                                                        onClick={() => setActiveTab('packages')}
                                                        className="text-xs font-bold text-sky-500 hover:text-sky-600 transition underline underline-offset-2"
                                                    >
                                                        Vui lòng mua gói mới
                                                    </button>
                                                </div>
                                            )
                                        ) : (
                                            <button
                                                onClick={() => {
                                                    if (order.productName === 'Locket Gold Android' || order.productName === 'Locket Gold Onion Premium') {
                                                        setAdminContactPackageName(order.productName);
                                                        setShowAdminContactModal(true);
                                                    } else {
                                                        setSelectedOrder(order);
                                                        setShowUpgradeModal(true);
                                                    }
                                                }}
                                                className="btn-onion flex items-center space-x-2"
                                            >
                                                <Crown className="w-4 h-4" />
                                                <span>Nhập Username</span>
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}
                {activeTab === 'guide' && (
                    <div className="space-y-8 animate-fade-in-up">
                        {orders.length === 0 ? (
                            /* No orders - Show message */
                            <div className="text-center py-20">
                                <div className="w-24 h-24 bg-sky-50 rounded-full flex items-center justify-center mx-auto mb-6 border border-sky-100 shadow-sm">
                                    <BookOpen className="w-12 h-12 text-sky-500" />
                                </div>
                                <h3 className="text-2xl font-bold mb-4 text-slate-800">Hướng dẫn sẽ xuất hiện sau khi bạn mua gói dịch vụ</h3>
                                <p className="text-slate-500 max-w-md mx-auto mb-8">
                                    Mua gói dịch vụ để nhận hướng dẫn chi tiết về cách nâng cấp Locket Onion và sử dụng các tính năng cao cấp.
                                </p>
                                <button
                                    onClick={() => setActiveTab('packages')}
                                    className="btn-onion inline-flex items-center gap-2"
                                >
                                    <ShoppingBag className="w-5 h-5" />
                                    Xem gói dịch vụ
                                </button>
                            </div>
                        ) : (
                            /* Has orders - Show full guide */
                            <>
                                <div className="bg-white rounded-3xl p-8 text-center border border-slate-200 shadow-sm">
                                    <div className="w-16 h-16 bg-gradient-to-br from-red-500 to-red-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-md shadow-red-500/20">
                                        <Play className="w-8 h-8 text-white ml-1" />
                                    </div>
                                    <h2 className="text-2xl font-black mb-4 text-slate-800">Video hướng dẫn sử dụng</h2>
                                    <p className="text-slate-500 max-w-lg mx-auto mb-6">
                                        Xem video hướng dẫn chi tiết cách nạp tiền, mua gói và nâng cấp Locket Onion trên kênh YouTube của chúng tôi.
                                    </p>
                                    <a
                                        href="https://www.youtube.com/@YourChannel"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="btn-onion inline-flex items-center gap-2"
                                    >
                                        <Play className="w-5 h-5" />
                                        Xem video hướng dẫn
                                    </a>
                                </div>
                                <div className="bg-sky-50 rounded-2xl p-6 text-center border border-sky-100 shadow-sm">
                                    <p className="text-slate-700 mb-4 font-medium">Nhấn nút bên dưới để tải xuống DNS</p>
                                    <a
                                        href="https://locketonion-dns.vercel.app/a/240db2d0"
                                        className="btn-onion inline-flex items-center gap-2"
                                    >
                                        <ExternalLink className="w-5 h-5" />
                                        Tải xuống DNS
                                    </a>
                                </div>
                                <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm">
                                    <h2 className="text-2xl font-black mb-6 flex items-center text-slate-800">
                                        <BookOpen className="w-6 h-6 text-sky-500 mr-3" />
                                        Hướng dẫn chi tiết
                                    </h2>
                                    <div className="space-y-6">
                                        <div className="flex gap-4">
                                            <div className="flex-shrink-0 w-10 h-10 bg-sky-100 rounded-full flex items-center justify-center font-bold text-sky-600 border border-sky-200">
                                                1
                                            </div>
                                            <div className="flex-1">
                                                <h3 className="font-bold text-lg mb-2 text-slate-800">Tải xuống DNS</h3>
                                                <p className="text-slate-500">Click nút "Tải xuống DNS" để tải xuống file DNS vào máy</p>
                                            </div>
                                        </div>
                                        <div className="flex gap-4">
                                            <div className="flex-shrink-0 w-10 h-10 bg-sky-100 rounded-full flex items-center justify-center font-bold text-sky-600 border border-sky-200">
                                                2
                                            </div>
                                            <div className="flex-1">
                                                <h3 className="font-bold text-lg mb-2 text-slate-800">Cài đặt cấu hình DNS</h3>
                                                <p className="text-slate-500">Vào Cài đặt iPhone → Đã tải về hồ sơ (ngay đầu trang) → Bấm "Cài đặt" và nhập mật khẩu iPhone để hoàn tất<br /><br /><strong>Hoặc nếu không hiện "Đã tải về hồ sơ":</strong><br />Vào Cài đặt → Cài đặt chung → Quản lý VPN & Quản lý thiết bị → Tải về hồ sơ → Bấm "Cài đặt" và nhập mật khẩu iPhone để hoàn tất</p>
                                            </div>
                                        </div>
                                        <div className="flex gap-4">
                                            <div className="flex-shrink-0 w-10 h-10 bg-sky-100 rounded-full flex items-center justify-center font-bold text-sky-600 border border-sky-200">
                                                3
                                            </div>
                                            <div className="flex-1">
                                                <h3 className="font-bold text-lg mb-2 text-slate-800">Nhập Username Locket</h3>
                                                <p className="text-slate-500">Sau khi mua gói, nhập username Locket của bạn để hệ thống tự động nâng cấp.</p>
                                            </div>
                                        </div>
                                        <div className="flex gap-4">
                                            <div className="flex-shrink-0 w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center border border-emerald-200">
                                                <CheckCircle className="w-5 h-5 text-emerald-600" />
                                            </div>
                                            <div className="flex-1">
                                                <h3 className="font-bold text-lg mb-2 text-slate-800">Hoàn tất!</h3>
                                                <p className="text-slate-500">Tài khoản Locket của bạn đã được nâng cấp thành công. Mở app Locket để trải nghiệm!</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm">
                                    <h2 className="text-2xl font-black mb-6 text-slate-800">Câu hỏi thường gặp</h2>
                                    <div className="space-y-4">
                                        <details className="group">
                                            <summary className="flex items-center justify-between cursor-pointer p-4 bg-sky-50 rounded-xl hover:bg-sky-100 transition border border-sky-100">
                                                <span className="font-medium text-slate-800">Nạp tiền mất bao lâu?</span>
                                                <ArrowRight className="w-4 h-4 text-sky-500 group-open:rotate-90 transition-transform" />
                                            </summary>
                                            <p className="p-4 text-slate-500">Số dư được cộng tự động sau 5-10 giây khi chuyển khoản thành công.</p>
                                        </details>
                                        <details className="group">
                                            <summary className="flex items-center justify-between cursor-pointer p-4 bg-sky-50 rounded-xl hover:bg-sky-100 transition border border-sky-100">
                                                <span className="font-medium text-slate-800">Nâng cấp Locket có an toàn không?</span>
                                                <ArrowRight className="w-4 h-4 text-sky-500 group-open:rotate-90 transition-transform" />
                                            </summary>
                                            <p className="p-4 text-slate-500">Hoàn toàn an toàn! Chúng tôi không yêu cầu mật khẩu Locket, chỉ cần username.</p>
                                        </details>
                                        <details className="group">
                                            <summary className="flex items-center justify-between cursor-pointer p-4 bg-sky-50 rounded-xl hover:bg-sky-100 transition border border-sky-100">
                                                <span className="font-medium text-slate-800">Gói dịch vụ có thời hạn không?</span>
                                                <ArrowRight className="w-4 h-4 text-sky-500 group-open:rotate-90 transition-transform" />
                                            </summary>
                                            <p className="p-4 text-slate-500">Không! Gói dịch vụ có hiệu lực vĩnh viễn, bạn chỉ cần thanh toán một lần.</p>
                                        </details>
                                    </div>
                                </div>
                                <div className="bg-gradient-to-br from-sky-50 to-pink-50 rounded-3xl p-8 text-center border border-sky-100 shadow-sm">
                                    <h3 className="text-xl font-bold mb-3 text-slate-800">Cần hỗ trợ thêm?</h3>
                                    <p className="text-slate-500 mb-6">Liên hệ với chúng tôi qua các kênh hỗ trợ bên dưới</p>
                                    <div className="flex flex-wrap justify-center gap-4">
                                        <a href="http://zalo.me/84585654965" className="btn-outline-onion flex items-center gap-2 bg-white">
                                            <ExternalLink className="w-4 h-4" />
                                            Zalo Admin
                                        </a>
                                        <a href="https://zalo.me/g/zlmodz428" className="btn-outline-onion flex items-center gap-2 bg-white">
                                            <ExternalLink className="w-4 h-4" />
                                            Zalo Group
                                        </a>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                )}
            </main>
            {showPurchaseModal && selectedProduct && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-3xl p-8 max-w-md w-full animate-scale-in shadow-2xl border border-slate-200">
                        <h2 className="text-2xl font-black mb-6 text-center text-slate-800">Xác nhận mua gói</h2>

                        <div className="bg-sky-50 rounded-2xl p-6 mb-6 border border-sky-100">
                            <div className="flex justify-between mb-3">
                                <span className="text-slate-500">Gói dịch vụ</span>
                                <span className="font-bold text-slate-800">{selectedProduct.name}</span>
                            </div>
                            <div className="flex justify-between mb-3">
                                <span className="text-slate-500">Giá gốc</span>
                                <span className={`font-bold ${userRole !== 'user' ? 'line-through text-slate-400' : 'text-sky-500'}`}>
                                    {(selectedProduct.price || 0).toLocaleString('vi-VN')}đ
                                </span>
                            </div>
                            {userRole !== 'user' && (
                                <>
                                    <div className="flex justify-between mb-3">
                                        <span className="text-slate-500">Giảm giá</span>
                                        <span className={getDiscountInfo()?.color || ''}>
                                            {getDiscountInfo()?.text}
                                        </span>
                                    </div>
                                    <div className="flex justify-between mb-3">
                                        <span className="text-slate-500">Thành tiền</span>
                                        <span className="font-bold text-sky-500 text-lg">
                                            {(calculatePrice(selectedProduct.price) || 0).toLocaleString('vi-VN')}đ
                                        </span>
                                    </div>
                                </>
                            )}
                            <div className="flex justify-between border-t border-sky-200 pt-3 mt-3">
                                <span className="text-slate-500">Số dư hiện tại</span>
                                <span className={balance >= calculatePrice(selectedProduct.price) ? 'text-emerald-500 font-bold' : 'text-red-500 font-bold'}>
                                    {(balance || 0).toLocaleString('vi-VN')}đ
                                </span>
                            </div>
                        </div>

                        {balance < calculatePrice(selectedProduct.price) ? (
                            <>
                                <p className="text-red-500 text-center mb-6">
                                    Bạn cần nạp thêm <strong>{((calculatePrice(selectedProduct.price) || 0) - (balance || 0)).toLocaleString('vi-VN')}đ</strong>
                                </p>
                                <Link
                                    to="/deposit"
                                    className="btn-onion w-full flex items-center justify-center mb-3"
                                >
                                    <Plus className="w-5 h-5 mr-2" />
                                    Nạp tiền ngay
                                </Link>
                            </>
                        ) : (
                            <button
                                onClick={handleConfirmPurchase}
                                disabled={processing}
                                className="btn-onion w-full flex items-center justify-center mb-3"
                            >
                                {processing ? <Loader className="w-5 h-5 animate-spin" /> : 'Xác nhận mua'}
                            </button>
                        )}

                        <button
                            onClick={() => setShowPurchaseModal(false)}
                            className="w-full py-3 text-slate-500 hover:text-slate-800 transition"
                        >
                            Hủy
                        </button>
                    </div>
                </div>
            )}
            {showUpgradeModal && selectedOrder && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-3xl p-8 max-w-md w-full animate-scale-in shadow-2xl border border-slate-200">
                        <div className="text-center mb-6">
                            <div className="w-16 h-16 bg-gradient-to-br from-sky-400 to-sky-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-md shadow-sky-500/20">
                                <Crown className="w-8 h-8 text-white" />
                            </div>
                            <h2 className="text-2xl font-black text-slate-800">Nâng cấp Locket Onion</h2>
                            <p className="text-slate-500 mt-2">Nhập username Locket cần nâng cấp</p>
                        </div>

                        <div className="mb-4">
                            <label className="block text-sm font-medium text-slate-600 mb-2">Username hoặc Link Locket</label>
                            <div className="relative">
                                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                <input
                                    type="text"
                                    value={locketUsername}
                                    onChange={(e) => {
                                        let val = e.target.value.trim();
                                        const match = val.match(/locket\.cam\/([a-zA-Z0-9._-]+)/);
                                        if (match) {
                                            val = match[1];
                                        } else {
                                            val = val.replace(/https?:\/\//g, '')
                                                     .replace(/httpslocket\.cam/g, '')
                                                     .replace(/locket\.cam\/?/g, '')
                                                     .replace(/^@+/, '')
                                                     .replace(/^\/+/, '');
                                        }
                                        setLocketUsername(val);
                                        setCheckedUser(null);
                                        setCheckError(null);
                                    }}
                                    placeholder="Username hoặc locket.cam/username"
                                    className="input-onion pl-12 pr-24 text-lg"
                                    autoFocus
                                    maxLength={100}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') handleCheckUsername();
                                    }}
                                />
                                <div className="absolute right-2 top-1/2 -translate-y-1/2">
                                    <button
                                        onClick={handleCheckUsername}
                                        disabled={checkingUser || locketUsername.length < 2}
                                        className="bg-sky-100 hover:bg-sky-200 text-sky-600 px-3 py-1.5 rounded-lg text-sm font-bold transition-all disabled:opacity-50 flex items-center"
                                    >
                                        {checkingUser ? <Loader className="w-4 h-4 animate-spin" /> : 'Kiểm tra'}
                                    </button>
                                </div>
                            </div>
                        </div>
                        {checkedUser && (
                            <div className="mb-6 p-4 bg-sky-50 border border-sky-200 rounded-2xl animate-fade-in-up">
                                <div className="flex items-center gap-4">
                                    <img
                                        src={checkedUser.avatar || 'https://via.placeholder.com/60'}
                                        alt={checkedUser.name}
                                        className="w-14 h-14 rounded-full border-2 border-sky-300 object-cover"
                                        onError={(e) => { e.target.src = 'https://via.placeholder.com/60?text=User'; }}
                                    />
                                    <div className="flex-1">
                                        <h4 className="font-bold text-lg text-slate-800">{checkedUser.name}</h4>
                                        <p className="text-sky-500 text-sm font-medium">@{checkedUser.username}</p>
                                    </div>
                                    <CheckCircle className="w-6 h-6 text-emerald-500" />
                                </div>
                            </div>
                        )}
                        {checkError && !checkingUser && (
                            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-3">
                                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                                <span className="text-red-600 text-sm">{checkError}</span>
                            </div>
                        )}
                        {!checkedUser && !checkError && !checkingUser && locketUsername.length < 2 && (
                            <p className="text-xs text-slate-400 mb-6">Nhập đúng Username đang sử dụng trên app Locket</p>
                        )}

                        <button
                            onClick={handleUpgrade}
                            disabled={processing || !checkedUser}
                            className={`w-full flex items-center justify-center mb-3 py-4 rounded-xl font-bold transition-all ${checkedUser
                                ? 'btn-onion'
                                : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
                                }`}
                        >
                            {processing ? (
                                <>
                                    <Loader className="w-5 h-5 animate-spin mr-2" />
                                    Đang xử lý...
                                </>
                            ) : checkedUser ? (
                                <>
                                    <Crown className="w-5 h-5 mr-2" />
                                    Tiến hành Up Locket Gold
                                </>
                            ) : (
                                'Nhập Username để kiểm tra'
                            )}
                        </button>

                        <button
                            onClick={() => {
                                setShowUpgradeModal(false);
                                setLocketUsername('');
                            }}
                            className="w-full py-3 text-slate-500 hover:text-slate-800 transition"
                        >
                            Để sau
                        </button>
                    </div>
                </div>
            )}
            {showStatusModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-3xl p-8 max-w-md w-full animate-scale-in text-center shadow-2xl border border-slate-200">
                        {upgradeResult?.success ? (
                            <>
                                <div className="w-16 h-16 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-md shadow-emerald-500/20">
                                    <CheckCircle className="w-8 h-8 text-white" />
                                </div>
                                <h2 className="text-2xl font-black mb-2 text-slate-800">Nâng cấp thành công!</h2>
                                <p className="text-slate-600 mb-4">
                                    Tài khoản <strong className="text-sky-500">@{locketUsername}</strong> đã được kích hoạt Gold. Để sử dụng, bạn cần cài cấu hình DNS.
                                </p>

                                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-left mb-6 space-y-3 text-sm text-slate-700 overflow-y-auto max-h-64 custom-scrollbar">
                                    <div className="flex items-center gap-2 text-sky-600 font-bold mb-1">
                                        <div className="w-6 h-6 rounded-full bg-sky-100 flex items-center justify-center text-xs">1</div>
                                        Kiểm tra Locket Gold
                                    </div>
                                    <p className="text-sm text-slate-600 mb-4">Tiến hành vào App Locket và Kiểm tra gói Locket Gold của bạn (Tắt Locket vào lại nếu chưa có Gold).</p>

                                    <div className="flex items-center gap-2 text-sky-600 font-bold pt-2 mb-1 border-t border-slate-200">
                                        <div className="w-6 h-6 rounded-full bg-sky-100 flex items-center justify-center text-xs">2</div>
                                        Tải Cấu hình DNS
                                    </div>
                                    <a
                                        href="https://locketonion-dns.vercel.app/a/240db2d0"
                                        className="flex items-center justify-center w-full py-3 bg-sky-500 hover:bg-sky-600 text-white rounded-lg font-bold transition shadow-md shadow-sky-500/20 mb-2"
                                    >
                                        Bấm vào đây để tải cấu hình
                                    </a>

                                    <div className="flex items-center gap-2 text-sky-600 font-bold pt-2 mb-1 border-t border-slate-200">
                                        <div className="w-6 h-6 rounded-full bg-sky-100 flex items-center justify-center text-xs">3</div>
                                        Cài đặt Cấu hình
                                    </div>
                                    <ul className="list-disc pl-5 space-y-1.5 text-slate-600 text-sm">
                                        <li>Mở <b>Cài đặt (Settings)</b> trên iPhone của bạn.</li>
                                        <li>Bấm vào <b>Đã tải về hồ sơ (Profile Downloaded)</b> ở ngay đầu trang Cài đặt.</li>
                                        <li>Bấm <b>Cài đặt (Install)</b> ở góc phải màn hình.</li>
                                        <li>Làm theo các bước xác nhận để hoàn tất.</li>
                                    </ul>

                                    <div className="flex items-center gap-2 text-sky-600 font-bold pt-2 mb-1 border-t border-slate-200">
                                        <div className="w-6 h-6 rounded-full bg-sky-100 flex items-center justify-center text-xs">4</div>
                                        Tận hưởng Locket Gold
                                    </div>
                                    <p className="text-sm text-slate-600">Đóng đa nhiệm (vuốt bỏ) ứng dụng Locket và mở lại. Locket Gold đã sẵn sàng! 🎉</p>
                                </div>

                                <button
                                    onClick={() => {
                                        setShowStatusModal(false);
                                        setLocketUsername('');
                                    }}
                                    className="btn-onion w-full py-4"
                                >
                                    Đã hiểu & Đóng
                                </button>
                            </>
                        ) : upgradeResult?.error ? (
                            <>
                                <div className="w-16 h-16 bg-gradient-to-br from-red-400 to-red-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-md shadow-red-500/20">
                                    <XCircle className="w-8 h-8 text-white" />
                                </div>
                                <h2 className="text-2xl font-black mb-2 text-slate-800">Nâng cấp thất bại</h2>
                                <p className="text-red-500 mb-6 p-3 bg-red-50 rounded-xl font-medium border border-red-100">
                                    {upgradeResult.error}
                                </p>
                                <button
                                    onClick={() => {
                                        setShowStatusModal(false);
                                        setShowUpgradeModal(true); // Re-open to try again
                                    }}
                                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold w-full py-4 rounded-xl transition"
                                >
                                    Thử lại
                                </button>
                            </>
                        ) : (
                            <>
                                <div className="relative w-20 h-20 mx-auto mb-6">
                                    <svg className="animate-spin w-full h-full text-sky-200" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <Crown className="w-8 h-8 text-sky-500 animate-pulse" />
                                    </div>
                                </div>

                                <h2 className="text-xl font-bold mb-2 text-slate-800">Đang xử lý nâng cấp...</h2>

                                {queueInfo ? (
                                    <div className="space-y-3 mt-6 bg-slate-50 p-4 rounded-2xl border border-slate-100 text-left">
                                        <div className="flex justify-between items-center">
                                            <span className="text-slate-500 text-sm">Trạng thái:</span>
                                            <span className="font-bold text-sky-600 bg-sky-100 px-3 py-1 rounded-full text-xs uppercase tracking-wider">
                                                {queueInfo.status === 'processing' ? 'Đang chạy' : 'Đang chờ'}
                                            </span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-slate-500 text-sm">Vị trí hàng đợi:</span>
                                            <span className="font-bold text-slate-700">{queueInfo.position} / {queueInfo.total_queue}</span>
                                        </div>
                                        <div className="pt-3 mt-1 border-t border-slate-200">
                                            <p className="text-slate-500 text-sm mb-2">Hệ thống tiến hành kích hoạt Locket Gold sau:</p>
                                            <div className="text-center">
                                                <span className="text-3xl font-black text-sky-600 tabular-nums tracking-wider">
                                                    {String(Math.floor(countdownSeconds / 60)).padStart(2, '0')}:{String(countdownSeconds % 60).padStart(2, '0')}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="w-full bg-slate-200 rounded-full h-2 mt-4 overflow-hidden">
                                            <div
                                                className="bg-sky-500 h-2 rounded-full transition-all duration-1000 ease-in-out"
                                                style={{ width: queueInfo.status === 'processing' ? '90%' : `${Math.max(10, 100 - (queueInfo.position / queueInfo.total_queue * 100))}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                ) : (
                                    <p className="text-slate-500 mt-2">Vui lòng đợi trong giây lát...</p>
                                )}
                            </>
                        )}
                    </div>
                </div>
            )}
            {showRedirectModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-3xl p-8 max-w-md w-full animate-scale-in text-center shadow-2xl border border-slate-200">
                        <div className="w-16 h-16 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-md shadow-emerald-500/20">
                            <CheckCircle className="w-8 h-8 text-white" />
                        </div>
                        <h2 className="text-2xl font-black mb-2 text-slate-800">Đăng ký thành công!</h2>
                        <p className="text-slate-600 mb-2">
                            Username <span className="text-sky-500 font-bold">@{savedUsername}</span> đã được lưu.
                        </p>
                        <p className="text-slate-500 text-sm mb-6">
                            Bấm nút bên dưới để chuyển tới trang nâng cấp Locket Onion.
                        </p>

                        <button
                            onClick={() => handleGoToUpgrade(savedUsername)}
                            className="btn-onion w-full flex items-center justify-center mb-3 py-4"
                        >
                            <ExternalLink className="w-5 h-5 mr-2" />
                            Đi tới trang nâng cấp Locket Onion
                        </button>

                        <button
                            onClick={() => setShowRedirectModal(false)}
                            className="w-full py-3 text-slate-500 hover:text-slate-800 transition"
                        >
                            Để sau
                        </button>
                    </div>
                </div>
            )}
            
            {showAdminContactModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-3xl p-8 max-w-md w-full animate-scale-in text-center shadow-2xl border border-slate-200">
                        <div className="w-16 h-16 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-md shadow-emerald-500/20">
                            <CheckCircle className="w-8 h-8 text-white" />
                        </div>
                        <h2 className="text-2xl font-black mb-2 text-slate-800">Thành công!</h2>
                        <p className="text-slate-600 mb-4">
                            Bạn đã mua thành công <span className="text-sky-500 font-bold">{adminContactPackageName}</span>
                        </p>
                        <p className="text-slate-500 text-sm mb-6 bg-slate-50 p-4 rounded-xl border border-slate-100">
                            Vui lòng nhắn tin cho Admin <span className="font-bold">Nguyễn Đình Bình</span> để kích hoạt gói của bạn.
                        </p>

                        <a
                            href="http://zalo.me/84585654965"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-onion w-full flex items-center justify-center mb-3 py-4"
                        >
                            <ExternalLink className="w-5 h-5 mr-2" />
                            Nhắn tin Admin
                        </a>

                        <button
                            onClick={() => setShowAdminContactModal(false)}
                            className="w-full py-3 text-slate-500 hover:text-slate-800 transition"
                        >
                            Đóng
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserDashboard;

