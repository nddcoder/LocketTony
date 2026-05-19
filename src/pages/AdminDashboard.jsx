import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    DollarSign, Users, Crown, TrendingUp,
    Loader, CheckCircle, XCircle, Wallet, Edit3, Save, X,
    BarChart3, RefreshCw, ShoppingCart, ArrowLeft, Settings
} from 'lucide-react';
import {
    checkIsAdmin,
    updateUserBalance,
    getDailyRevenueStats,
    getAllUsers,
    getAllDepositsAdmin,
    getAllUpgradesAdmin,
    getAllOrdersAdmin,
    subscribeToDeposits,
    confirmDepositAdmin,
    updateUserRole,
    getSettings,
    updateSetting
} from '../services/adminService';
import toast from 'react-hot-toast';

const AdminDashboard = ({ user }) => {
    const [isAdmin, setIsAdmin] = useState(null);
    const [orders, setOrders] = useState([]);
    const [deposits, setDeposits] = useState([]);
    const [upgrades, setUpgrades] = useState([]);
    const [users, setUsers] = useState([]);
    const [dailyStats, setDailyStats] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');
    const [editingUser, setEditingUser] = useState(null);
    const [editBalance, setEditBalance] = useState('');
    const [editingRole, setEditingRole] = useState(null);
    const [editRoleValue, setEditRoleValue] = useState('');
    const [settings, setSettings] = useState({ ctv_discount_percent: '30' });
    const [ctvDiscount, setCtvDiscount] = useState('30');
    useEffect(() => {
        const verifyAdmin = async () => {
            if (!user?.id) {
                setIsAdmin(false);
                return;
            }
            const adminStatus = await checkIsAdmin(user.id);
            setIsAdmin(adminStatus);
            if (!adminStatus) {
                toast.error('Bạn không có quyền truy cập');
            }
        };
        verifyAdmin();
    }, [user]);
    useEffect(() => {
        if (isAdmin === true) {
            loadData();
            const subscription = subscribeToDeposits(() => loadDeposits());
            return () => subscription.unsubscribe();
        }
    }, [isAdmin]);

    const loadData = async () => {
        setLoading(true);
        try {
            const [depositsData, upgradesData, usersData, ordersData, statsData, settingsData] = await Promise.all([
                getAllDepositsAdmin(),
                getAllUpgradesAdmin(),
                getAllUsers(),
                getAllOrdersAdmin(),
                getDailyRevenueStats(30),
                getSettings()
            ]);
            setDeposits(depositsData);
            setUpgrades(upgradesData);
            setUsers(usersData);
            setOrders(ordersData);
            setDailyStats(statsData);
            setSettings(settingsData);
            setCtvDiscount(settingsData.ctv_discount_percent || '30');
        } catch (error) {
            console.error('Load data error:', error);
            toast.error('Lỗi tải dữ liệu');
        } finally {
            setLoading(false);
        }
    };

    const loadDeposits = async () => {
        const data = await getAllDepositsAdmin();
        setDeposits(data);
    };

    const successfulLocketOrders = orders.filter(o => o.status === 'PAID' && o.locket_username);
    const stats = {
        totalRevenue: deposits
            .filter(d => d.status === 'CONFIRMED')
            .reduce((sum, d) => sum + (d.amount || 0), 0),
        totalUpgrades: successfulLocketOrders.length,
        totalUsers: users.length,
        pendingDeposits: deposits.filter(d => d.status === 'PENDING').length
    };

    const maxRevenue = Math.max(...dailyStats.map(d => d.amount), 1);
    const todayRevenue = dailyStats.length > 0 ? dailyStats[dailyStats.length - 1]?.amount || 0 : 0;
    const yesterdayRevenue = dailyStats.length > 1 ? dailyStats[dailyStats.length - 2]?.amount || 0 : 0;
    const last7Days = dailyStats.slice(-7).reduce((s, d) => s + (d.amount || 0), 0);
    const prev7Days = dailyStats.slice(-14, -7).reduce((s, d) => s + (d.amount || 0), 0);
    const totalMonth = dailyStats.reduce((s, d) => s + (d.amount || 0), 0);
    const [chartTooltip, setChartTooltip] = useState(null);

    const handleConfirmDeposit = async (depositId) => {
        const success = await confirmDepositAdmin(depositId);
        if (success) {
            await loadData();
        }
    };

    const handleEditBalance = (userItem) => {
        setEditingUser(userItem.id);
        setEditBalance(userItem.balance?.toString() || '0');
    };

    const handleSaveBalance = async (userId) => {
        try {
            const newBalance = parseInt(editBalance) || 0;
            await updateUserBalance(userId, newBalance);
            const usersData = await getAllUsers();
            setUsers(usersData);
            setEditingUser(null);
        } catch (error) {
            console.error(error);
        }
    };

    const handleCancelEdit = () => {
        setEditingUser(null);
        setEditBalance('');
    };
    const handleEditRole = (userItem) => {
        setEditingRole(userItem.id);
        setEditRoleValue(userItem.role || 'user');
    };

    const handleSaveRole = async (userId) => {
        try {
            await updateUserRole(userId, editRoleValue);
            const usersData = await getAllUsers();
            setUsers(usersData);
            setEditingRole(null);
        } catch (error) {
            console.error(error);
        }
    };

    const handleCancelRoleEdit = () => {
        setEditingRole(null);
        setEditRoleValue('');
    };
    const handleSaveSettings = async () => {
        const discountValue = parseInt(ctvDiscount) || 0;
        if (discountValue < 0 || discountValue > 100) {
            toast.error('Giá trị phải từ 0 đến 100');
            return;
        }
        const success = await updateSetting('ctv_discount_percent', discountValue);
        if (success) {
            setSettings({ ...settings, ctv_discount_percent: String(discountValue) });
        }
    };

    const getStatusBadge = (status) => {
        const styles = {
            SUCCESS: 'bg-emerald-50 text-emerald-600 border border-emerald-200',
            CONFIRMED: 'bg-emerald-50 text-emerald-600 border border-emerald-200',
            PAID: 'bg-emerald-50 text-emerald-600 border border-emerald-200',
            FAILED: 'bg-red-50 text-red-600 border border-red-200',
            PENDING: 'bg-amber-50 text-amber-600 border border-amber-200',
            PROCESSING: 'bg-sky-50 text-sky-600 border border-sky-200'
        };
        return (
            <span className={`px-2 py-1 text-xs font-medium rounded-full ${styles[status] || styles.PENDING}`}>
                {status || 'N/A'}
            </span>
        );
    };
    if (isAdmin === false) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-sky-50 to-pink-50 flex flex-col items-center justify-center text-slate-800">
                <XCircle className="w-16 h-16 text-red-500 mb-4" />
                <h1 className="text-2xl font-bold mb-2">Không có quyền truy cập</h1>
                <p className="text-slate-500 mb-6">Trang này chỉ dành cho Admin.</p>
                <button onClick={() => window.location.href = '/dashboard'} className="btn-onion">Về trang chủ</button>
            </div>
        );
    }
    if (isAdmin === null || loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-sky-50 to-pink-50 flex items-center justify-center">
                <Loader className="w-8 h-8 text-sky-500 animate-spin" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-sky-50/30 to-pink-50/30 text-slate-800">
            <div className="container mx-auto px-4 py-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                    <div className="flex items-center gap-4">
                        <button onClick={() => window.location.href = '/dashboard'} className="p-2 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition shadow-sm">
                            <ArrowLeft className="w-5 h-5 text-slate-600" />
                        </button>
                        <div>
                            <h1 className="text-3xl font-black tracking-tight text-slate-800">Admin Dashboard</h1>
                            <p className="text-slate-500">Quản lý hệ thống Locket Onion</p>
                        </div>
                    </div>
                    <button
                        onClick={loadData}
                        className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition shadow-sm text-slate-600"
                    >
                        <RefreshCw className="w-5 h-5" />
                        Làm mới
                    </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                    <div className="bg-white rounded-2xl p-6 border border-sky-100 shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                            <DollarSign className="w-8 h-8 text-sky-500" />
                            <TrendingUp className="w-5 h-5 text-emerald-500" />
                        </div>
                        <div className="text-2xl font-black text-slate-800">{stats.totalRevenue.toLocaleString('vi-VN')}đ</div>
                        <div className="text-sm text-slate-500">Doanh thu</div>
                    </div>

                    <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                            <Crown className="w-8 h-8 text-purple-500" />
                        </div>
                        <div className="text-2xl font-black text-slate-800">{stats.totalUpgrades}</div>
                        <div className="text-sm text-slate-500">Locket đã nâng</div>
                    </div>

                    <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                            <Users className="w-8 h-8 text-blue-500" />
                        </div>
                        <div className="text-2xl font-black text-slate-800">{stats.totalUsers}</div>
                        <div className="text-sm text-slate-500">Người dùng</div>
                    </div>
                </div>
                <div className="flex space-x-2 mb-6 overflow-x-auto pb-2">
                    {[
                        { id: 'overview', label: 'Tổng quan', icon: BarChart3 },
                        { id: 'deposits', label: 'Nạp tiền', icon: Wallet },
                        { id: 'upgrades', label: 'Locket', icon: Crown },
                        { id: 'users', label: 'Người dùng', icon: Users },
                        { id: 'orders', label: 'Đơn hàng', icon: ShoppingCart },
                        { id: 'settings', label: 'Cài đặt', icon: Settings }
                    ].map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center px-4 py-2 rounded-xl font-medium whitespace-nowrap transition ${activeTab === tab.id
                                ? 'bg-sky-500 text-white shadow-md shadow-sky-500/20'
                                : 'bg-white text-slate-500 hover:bg-sky-50 border border-slate-200'
                                }`}
                        >
                            <tab.icon className="w-4 h-4 mr-2" />
                            {tab.label}
                        </button>
                    ))}
                </div>
                <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
                    {activeTab === 'overview' && (
                        <div className="space-y-6">
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <div className="bg-gradient-to-br from-sky-50 to-sky-100/50 rounded-2xl p-5 border border-sky-200/60">
                                    <p className="text-xs font-semibold text-sky-500 uppercase tracking-wider mb-1">Hôm nay</p>
                                    <p className="text-xl font-black text-slate-800">{todayRevenue.toLocaleString('vi-VN')}đ</p>
                                    {yesterdayRevenue > 0 && (
                                        <p className={`text-xs mt-1 font-medium ${todayRevenue >= yesterdayRevenue ? 'text-emerald-500' : 'text-red-400'}`}>
                                            {todayRevenue >= yesterdayRevenue ? '↑' : '↓'} {yesterdayRevenue > 0 ? Math.abs(Math.round((todayRevenue - yesterdayRevenue) / yesterdayRevenue * 100)) : 0}% so với hôm qua
                                        </p>
                                    )}
                                </div>
                                <div className="bg-gradient-to-br from-purple-50 to-purple-100/50 rounded-2xl p-5 border border-purple-200/60">
                                    <p className="text-xs font-semibold text-purple-500 uppercase tracking-wider mb-1">7 ngày qua</p>
                                    <p className="text-xl font-black text-slate-800">{last7Days.toLocaleString('vi-VN')}đ</p>
                                    {prev7Days > 0 && (
                                        <p className={`text-xs mt-1 font-medium ${last7Days >= prev7Days ? 'text-emerald-500' : 'text-red-400'}`}>
                                            {last7Days >= prev7Days ? '↑' : '↓'} {prev7Days > 0 ? Math.abs(Math.round((last7Days - prev7Days) / prev7Days * 100)) : 0}% so với tuần trước
                                        </p>
                                    )}
                                </div>
                                <div className="bg-gradient-to-br from-emerald-50 to-emerald-100/50 rounded-2xl p-5 border border-emerald-200/60">
                                    <p className="text-xs font-semibold text-emerald-500 uppercase tracking-wider mb-1">30 ngày qua</p>
                                    <p className="text-xl font-black text-slate-800">{totalMonth.toLocaleString('vi-VN')}đ</p>
                                    <p className="text-xs mt-1 font-medium text-slate-400">Tổng doanh thu tháng</p>
                                </div>
                                <div className="bg-gradient-to-br from-amber-50 to-amber-100/50 rounded-2xl p-5 border border-amber-200/60">
                                    <p className="text-xs font-semibold text-amber-500 uppercase tracking-wider mb-1">Trung bình/ngày</p>
                                    <p className="text-xl font-black text-slate-800">{dailyStats.length > 0 ? Math.round(totalMonth / dailyStats.length).toLocaleString('vi-VN') : 0}đ</p>
                                    <p className="text-xs mt-1 font-medium text-slate-400">{dailyStats.filter(d => d.amount > 0).length}/{dailyStats.length} ngày có doanh thu</p>
                                </div>
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-slate-800 mb-4">Biểu đồ doanh thu 30 ngày</h2>
                                <div className="bg-slate-50 rounded-2xl p-4 md:p-6 border border-slate-100 relative">
                                    {dailyStats.length > 0 ? (() => {
                                        const chartW = 800;
                                        const chartH = 260;
                                        const padL = 60;
                                        const padR = 20;
                                        const padT = 20;
                                        const padB = 40;
                                        const plotW = chartW - padL - padR;
                                        const plotH = chartH - padT - padB;
                                        const maxVal = Math.max(...dailyStats.map(d => d.amount), 1);
                                        const stepCount = 5;

                                        const points = dailyStats.map((d, i) => ({
                                            x: padL + (i / (dailyStats.length - 1)) * plotW,
                                            y: padT + plotH - (d.amount / maxVal) * plotH,
                                            amount: d.amount,
                                            label: d.label,
                                            date: d.date,
                                        }));

                                        const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');
                                        const areaPath = `${linePath} L${points[points.length - 1].x},${padT + plotH} L${points[0].x},${padT + plotH} Z`;

                                        return (
                                            <div className="relative">
                                                <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-auto" style={{ minHeight: '200px' }}>
                                                    <defs>
                                                        <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                                                            <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.3" />
                                                            <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.02" />
                                                        </linearGradient>
                                                        <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
                                                            <stop offset="0%" stopColor="#0ea5e9" />
                                                            <stop offset="50%" stopColor="#8b5cf6" />
                                                            <stop offset="100%" stopColor="#ec4899" />
                                                        </linearGradient>
                                                        <filter id="glow">
                                                            <feGaussianBlur stdDeviation="2" result="coloredBlur" />
                                                            <feMerge>
                                                                <feMergeNode in="coloredBlur" />
                                                                <feMergeNode in="SourceGraphic" />
                                                            </feMerge>
                                                        </filter>
                                                    </defs>
                                                    {Array.from({ length: stepCount + 1 }).map((_, i) => {
                                                        const y = padT + (i / stepCount) * plotH;
                                                        const val = maxVal - (i / stepCount) * maxVal;
                                                        return (
                                                            <g key={`grid-${i}`}>
                                                                <line x1={padL} y1={y} x2={chartW - padR} y2={y} stroke="#e2e8f0" strokeWidth="1" strokeDasharray="4 4" />
                                                                <text x={padL - 8} y={y + 4} textAnchor="end" fill="#94a3b8" fontSize="10" fontWeight="500">
                                                                    {val >= 1000000 ? `${(val / 1000000).toFixed(1)}M` : val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val.toFixed(0)}
                                                                </text>
                                                            </g>
                                                        );
                                                    })}
                                                    <path d={areaPath} fill="url(#chartGradient)" />
                                                    <path d={linePath} fill="none" stroke="url(#lineGradient)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" filter="url(#glow)" />
                                                    {points.map((p, i) => (
                                                        <g key={i}>
                                                            <rect
                                                                x={p.x - plotW / dailyStats.length / 2}
                                                                y={padT}
                                                                width={plotW / dailyStats.length}
                                                                height={plotH}
                                                                fill="transparent"
                                                                onMouseEnter={() => setChartTooltip({ ...p, index: i })}
                                                                onMouseLeave={() => setChartTooltip(null)}
                                                                style={{ cursor: 'crosshair' }}
                                                            />
                                                            <circle
                                                                cx={p.x} cy={p.y} r={chartTooltip?.index === i ? 5 : 2.5}
                                                                fill={chartTooltip?.index === i ? '#0ea5e9' : 'white'}
                                                                stroke={chartTooltip?.index === i ? '#0ea5e9' : '#8b5cf6'}
                                                                strokeWidth={chartTooltip?.index === i ? 2 : 1.5}
                                                                style={{ transition: 'all 0.15s ease' }}
                                                            />
                                                            {chartTooltip?.index === i && (
                                                                <line x1={p.x} y1={padT} x2={p.x} y2={padT + plotH} stroke="#0ea5e9" strokeWidth="1" strokeDasharray="3 3" opacity="0.5" />
                                                            )}
                                                            {(i % 5 === 0 || i === dailyStats.length - 1) && (
                                                                <text x={p.x} y={chartH - 10} textAnchor="middle" fill="#94a3b8" fontSize="9" fontWeight="500">
                                                                    {p.label}
                                                                </text>
                                                            )}
                                                        </g>
                                                    ))}
                                                </svg>
                                                {chartTooltip && (
                                                    <div
                                                        className="absolute pointer-events-none z-10 bg-slate-800 text-white px-3 py-2 rounded-xl shadow-xl text-xs font-medium"
                                                        style={{
                                                            left: `${(chartTooltip.x / chartW) * 100}%`,
                                                            top: `${(chartTooltip.y / chartH) * 100 - 12}%`,
                                                            transform: 'translate(-50%, -100%)',
                                                        }}
                                                    >
                                                        <div className="text-sky-300 mb-0.5">{chartTooltip.date}</div>
                                                        <div className="text-sm font-bold">{chartTooltip.amount.toLocaleString('vi-VN')}đ</div>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })() : (
                                        <p className="text-slate-400 text-center py-12">Chưa có dữ liệu doanh thu</p>
                                    )}
                                </div>
                            </div>
                            <h2 className="text-xl font-bold mt-4 text-slate-800">Hoạt động gần đây</h2>
                            <div className="space-y-3">
                                {deposits.length === 0 && orders.length === 0 ? (
                                    <p className="text-slate-400 text-center py-8">Chưa có hoạt động</p>
                                ) : (
                                    [...deposits.map(d => ({ ...d, _type: 'deposit' })), ...successfulLocketOrders.map(o => ({ ...o, _type: 'order' }))]
                                        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                                        .slice(0, 10)
                                        .map((item, i) => (
                                            <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100 hover:bg-sky-50/50 transition">
                                                <div className="flex items-center space-x-4">
                                                    {item._type === 'deposit' && <Wallet className="w-5 h-5 text-emerald-500" />}
                                                    {item._type === 'order' && <Crown className="w-5 h-5 text-purple-500" />}
                                                    <div>
                                                        <div className="font-medium text-slate-800">
                                                            {item._type === 'deposit' ? item.depositCode : `@${item.locket_username}`}
                                                        </div>
                                                        <div className="text-sm text-slate-400">
                                                            {item._type === 'deposit' ? (item.userEmail || item.userName) : (item.customerEmail || item.customerName)}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    {item.amount && (
                                                        <div className="font-bold text-slate-800">{item.amount.toLocaleString('vi-VN')}đ</div>
                                                    )}
                                                    {getStatusBadge(item.status)}
                                                </div>
                                            </div>
                                        ))
                                )}
                            </div>
                        </div>
                    )}
                    {activeTab === 'deposits' && (
                        <div className="overflow-x-auto">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-xl font-bold">Lịch sử nạp tiền ({deposits.length})</h2>
                                {stats.pendingDeposits > 0 && (
                                    <span className="px-3 py-1 bg-yellow-500/20 text-yellow-400 rounded-full text-sm">
                                        {stats.pendingDeposits} chờ duyệt
                                    </span>
                                )}
                            </div>
                            {deposits.length === 0 ? (
                                <p className="text-gray-500 text-center py-8">Chưa có giao dịch nạp tiền</p>
                            ) : (
                                <table className="w-full">
                                    <thead>
                                        <tr className="text-left text-slate-500 text-sm border-b border-slate-200">
                                            <th className="pb-4">Mã nạp</th>
                                            <th className="pb-4">Người dùng</th>
                                            <th className="pb-4">Số tiền</th>
                                            <th className="pb-4">Trạng thái</th>
                                            <th className="pb-4">Thời gian</th>
                                            <th className="pb-4">Hành động</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {deposits.map(deposit => (
                                            <tr key={deposit.id} className="border-b border-slate-100">
                                                <td className="py-4 font-mono text-sm">{deposit.depositCode}</td>
                                                <td className="py-4">
                                                    <div className="text-sm">{deposit.userEmail}</div>
                                                </td>
                                                <td className="py-4 font-bold text-sky-600">
                                                    {deposit.amount?.toLocaleString('vi-VN')}đ
                                                </td>
                                                <td className="py-4">{getStatusBadge(deposit.status)}</td>
                                                <td className="py-4 text-sm text-slate-500">
                                                    {new Date(deposit.createdAt).toLocaleString('vi-VN')}
                                                </td>
                                                <td className="py-4">
                                                    {deposit.status === 'PENDING' && (
                                                        <button
                                                            onClick={() => handleConfirmDeposit(deposit.id)}
                                                            className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-lg text-sm hover:bg-emerald-100 transition border border-emerald-200"
                                                        >
                                                            <CheckCircle className="w-4 h-4 inline mr-1" />
                                                            Duyệt
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    )}
                    {activeTab === 'upgrades' && (
                        <div className="overflow-x-auto">
                            <h2 className="text-xl font-bold mb-4">Locket Gold đã nâng thành công ({successfulLocketOrders.length})</h2>
                            {successfulLocketOrders.length === 0 ? (
                                <p className="text-slate-400 text-center py-8">Chưa có đơn Locket nào được nâng thành công</p>
                            ) : (
                                <table className="w-full">
                                    <thead>
                                        <tr className="text-left text-slate-500 text-sm border-b border-slate-200">
                                            <th className="pb-4">Mã đơn</th>
                                            <th className="pb-4">Locket Username</th>
                                            <th className="pb-4">Khách hàng</th>
                                            <th className="pb-4">Gói</th>
                                            <th className="pb-4">Số tiền</th>
                                            <th className="pb-4">Trạng thái</th>
                                            <th className="pb-4">Thời gian</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {successfulLocketOrders.map(order => (
                                            <tr key={order.id} className="border-b border-slate-100">
                                                <td className="py-4 font-mono text-sm text-slate-700">{order.orderCode}</td>
                                                <td className="py-4">
                                                    <span className="text-sky-500 font-bold">@{order.locket_username}</span>
                                                </td>
                                                <td className="py-4">
                                                    <div className="font-medium text-slate-800">{order.customerName}</div>
                                                    <div className="text-sm text-slate-400">{order.customerEmail}</div>
                                                </td>
                                                <td className="py-4 text-slate-700">{order.productName}</td>
                                                <td className="py-4 font-bold text-emerald-600">{order.amount?.toLocaleString('vi-VN')}đ</td>
                                                <td className="py-4">{getStatusBadge(order.status)}</td>
                                                <td className="py-4 text-sm text-slate-400">
                                                    {new Date(order.createdAt).toLocaleString('vi-VN')}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    )}
                    {activeTab === 'users' && (
                        <div className="overflow-x-auto">
                            <h2 className="text-xl font-bold mb-4">Quản lý người dùng ({users.length})</h2>
                            {users.length === 0 ? (
                                <p className="text-slate-400 text-center py-8">Chưa có người dùng</p>
                            ) : (
                                <table className="w-full">
                                    <thead>
                                        <tr className="text-left text-slate-500 text-sm border-b border-slate-200">
                                            <th className="pb-4">Tên</th>
                                            <th className="pb-4">Email</th>
                                            <th className="pb-4">Số dư</th>
                                            <th className="pb-4">Vai trò</th>
                                            <th className="pb-4">Ngày tạo</th>
                                            <th className="pb-4">Hành động</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {users.map(userItem => (
                                            <tr key={userItem.id} className="border-b border-slate-100">
                                                <td className="py-4 font-medium text-slate-800">{userItem.display_name || 'N/A'}</td>
                                                <td className="py-4 text-slate-500">{userItem.email}</td>
                                                <td className="py-4">
                                                    {editingUser === userItem.id ? (
                                                        <input
                                                            type="number"
                                                            value={editBalance}
                                                            onChange={(e) => setEditBalance(e.target.value)}
                                                            className="w-32 px-3 py-1 bg-white border border-sky-300 rounded-lg text-sky-600 font-bold"
                                                            autoFocus
                                                        />
                                                    ) : (
                                                        <span className="font-bold text-sky-600">
                                                            {(userItem.balance || 0).toLocaleString('vi-VN')}đ
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="py-4">
                                                    {editingRole === userItem.id ? (
                                                        <select
                                                            value={editRoleValue}
                                                            onChange={(e) => setEditRoleValue(e.target.value)}
                                                            className="px-3 py-1 bg-white border border-sky-300 rounded-lg text-slate-800"
                                                        >
                                                            <option value="user">User</option>
                                                            <option value="ctv">CTV</option>
                                                            <option value="admin">Admin</option>
                                                        </select>
                                                    ) : (
                                                        <span className={`px-2 py-1 text-xs rounded-full ${userItem.role === 'admin' ? 'bg-red-50 text-red-600 border border-red-200' :
                                                            userItem.role === 'ctv' ? 'bg-sky-50 text-sky-600 border border-sky-200' :
                                                                'bg-slate-100 text-slate-500 border border-slate-200'
                                                            }`}>
                                                            {userItem.role || 'user'}
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="py-4 text-sm text-slate-500">
                                                    {new Date(userItem.created_at).toLocaleDateString('vi-VN')}
                                                </td>
                                                <td className="py-4">
                                                    <div className="flex gap-2">
                                                        {editingUser === userItem.id ? (
                                                            <>
                                                                <button
                                                                    onClick={() => handleSaveBalance(userItem.id)}
                                                                    className="p-2 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-100 transition border border-emerald-200"
                                                                    title="Lưu số dư"
                                                                >
                                                                    <Save className="w-4 h-4" />
                                                                </button>
                                                                <button
                                                                    onClick={handleCancelEdit}
                                                                    className="p-2 bg-red-50 text-red-500 rounded-lg hover:bg-red-100 transition border border-red-200"
                                                                    title="Hủy"
                                                                >
                                                                    <X className="w-4 h-4" />
                                                                </button>
                                                            </>
                                                        ) : editingRole === userItem.id ? (
                                                            <>
                                                                <button
                                                                    onClick={() => handleSaveRole(userItem.id)}
                                                                    className="p-2 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-100 transition border border-emerald-200"
                                                                    title="Lưu vai trò"
                                                                >
                                                                    <Save className="w-4 h-4" />
                                                                </button>
                                                                <button
                                                                    onClick={handleCancelRoleEdit}
                                                                    className="p-2 bg-red-50 text-red-500 rounded-lg hover:bg-red-100 transition border border-red-200"
                                                                    title="Hủy"
                                                                >
                                                                    <X className="w-4 h-4" />
                                                                </button>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <button
                                                                    onClick={() => handleEditBalance(userItem)}
                                                                    className="p-2 bg-slate-50 text-slate-500 rounded-lg hover:bg-slate-100 transition border border-slate-200"
                                                                    title="Sửa số dư"
                                                                >
                                                                    <Wallet className="w-4 h-4" />
                                                                </button>
                                                                <button
                                                                    onClick={() => handleEditRole(userItem)}
                                                                    className="p-2 bg-slate-50 text-slate-500 rounded-lg hover:bg-slate-100 transition border border-slate-200"
                                                                    title="Sửa vai trò"
                                                                >
                                                                    <Edit3 className="w-4 h-4" />
                                                                </button>
                                                            </>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    )}
                    {activeTab === 'orders' && (
                        <div className="overflow-x-auto">
                            <h2 className="text-xl font-bold mb-4">Đơn hàng ({orders.length})</h2>
                            {orders.length === 0 ? (
                                <p className="text-slate-400 text-center py-8">Chưa có đơn hàng</p>
                            ) : (
                                <table className="w-full">
                                    <thead>
                                        <tr className="text-left text-slate-500 text-sm border-b border-slate-200">
                                            <th className="pb-4">Mã đơn</th>
                                            <th className="pb-4">Sản phẩm</th>
                                            <th className="pb-4">Khách hàng</th>
                                            <th className="pb-4">Số tiền</th>
                                            <th className="pb-4">Locket</th>
                                            <th className="pb-4">Trạng thái</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {orders.map(order => (
                                            <tr key={order.id} className="border-b border-slate-100">
                                                <td className="py-4 font-mono text-sm">{order.orderCode}</td>
                                                <td className="py-4">{order.productName}</td>
                                                <td className="py-4">
                                                    <div>{order.customerName}</div>
                                                    <div className="text-sm text-slate-500">{order.customerEmail}</div>
                                                </td>
                                                <td className="py-4 font-bold">{order.amount?.toLocaleString('vi-VN')}đ</td>
                                                <td className="py-4">
                                                    {order.locket_username ? (
                                                        <span className="text-sky-500">@{order.locket_username}</span>
                                                    ) : (
                                                        <span className="text-slate-400">-</span>
                                                    )}
                                                </td>
                                                <td className="py-4">{getStatusBadge(order.status)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    )}
                    {activeTab === 'settings' && (
                        <div className="space-y-6">
                            <h2 className="text-xl font-bold mb-4">Cài đặt hệ thống</h2>
                            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100">
                                <h3 className="text-lg font-semibold mb-4 flex items-center text-slate-800">
                                    <DollarSign className="w-5 h-5 text-sky-500 mr-2" />
                                    Giảm giá cho CTV
                                </h3>
                                <p className="text-slate-500 text-sm mb-4">
                                    Thiết lập phần trăm giảm giá khi CTV (Cộng tác viên) mua gói dịch vụ.
                                </p>
                                <div className="flex items-center gap-4">
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="number"
                                            min="0"
                                            max="100"
                                            value={ctvDiscount}
                                            onChange={(e) => setCtvDiscount(e.target.value)}
                                            className="w-24 px-4 py-2 bg-white border border-sky-300 rounded-xl text-sky-600 font-bold text-lg text-center"
                                        />
                                        <span className="text-xl font-bold text-slate-400">%</span>
                                    </div>
                                    <button
                                        onClick={handleSaveSettings}
                                        className="px-6 py-2 bg-sky-500 text-white font-bold rounded-xl hover:bg-sky-600 transition flex items-center gap-2 shadow-sm"
                                    >
                                        <Save className="w-4 h-4" />
                                        Lưu cài đặt
                                    </button>
                                </div>
                                <p className="text-slate-400 text-xs mt-3">
                                    Ví dụ: Nếu đặt 30%, CTV sẽ chỉ trả 70% giá gốc khi mua gói.
                                </p>
                            </div>
                            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100">
                                <h3 className="text-lg font-semibold mb-4 flex items-center text-slate-800">
                                    <Users className="w-5 h-5 text-blue-500 mr-2" />
                                    Thông tin vai trò
                                </h3>
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between p-3 bg-white rounded-xl border border-slate-200">
                                        <div className="flex items-center gap-3">
                                            <span className="px-2 py-1 text-xs rounded-full bg-slate-100 text-slate-500 border border-slate-200">user</span>
                                            <span className="text-slate-700">Người dùng thường</span>
                                        </div>
                                        <span className="text-slate-500">Giá gốc (100%)</span>
                                    </div>
                                    <div className="flex items-center justify-between p-3 bg-white rounded-xl border border-sky-200">
                                        <div className="flex items-center gap-3">
                                            <span className="px-2 py-1 text-xs rounded-full bg-sky-50 text-sky-600 border border-sky-200">ctv</span>
                                            <span className="text-slate-700">Cộng tác viên</span>
                                        </div>
                                        <span className="text-sky-600">Giảm {ctvDiscount}% ({100 - parseInt(ctvDiscount || 0)}% giá gốc)</span>
                                    </div>
                                    <div className="flex items-center justify-between p-3 bg-white rounded-xl border border-red-200">
                                        <div className="flex items-center gap-3">
                                            <span className="px-2 py-1 text-xs rounded-full bg-red-50 text-red-600 border border-red-200">admin</span>
                                            <span className="text-slate-700">Quản trị viên</span>
                                        </div>
                                        <span className="text-emerald-600">Miễn phí (0đ)</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;

