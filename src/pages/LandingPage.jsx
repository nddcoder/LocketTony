import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Menu, X, Check, Sparkles, Smartphone, Zap, Shield, Crown, User, Loader2, Home, MessageSquare } from 'lucide-react';
import { signOut } from '../services/authService';
import Hero from '../components/Hero';
import FAQ from '../components/FAQ';
import SEO from '../components/SEO';
import AuroraBackground from '../components/AuroraBackground';
import TiltCard from '../components/TiltCard';
import ScrollReveal from '../components/ScrollReveal';
import { Timer, ShieldCheck, Gem } from 'lucide-react';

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


const ZaloIcon = ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 2C6.48 2 2 5.58 2 10C2 12.39 3.25 14.54 5.25 16.03L4.2 20.3C4.08 20.8 4.54 21.2 5 21L9.65 19.12C10.4 19.34 11.2 19.46 12 19.46C17.52 19.46 22 15.88 22 11.46C22 7.04 17.52 3.46 12 3.46V2Z" fill="#0068FF"/>
        <path d="M9 16L15 8H9V6H17V8L11 16H17V18H9V16Z" fill="white"/>
    </svg>
);

const LandingPage = ({ user }) => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const [showAnnounce, setShowAnnounce] = useState(false);

    const [showActivateModal, setShowActivateModal] = useState(false);
    const [locketUsername, setLocketUsername] = useState('');
    const [isChecking, setIsChecking] = useState(false);
    const [isChecked, setIsChecked] = useState(false);

    const handleCheckLocket = () => {
        if (!locketUsername.trim()) {
            toast.error("Vui lòng nhập Username hoặc Link Locket!");
            return;
        }
        setIsChecking(true);
        setIsChecked(false);
        // Giả lập kiểm tra kết nối Locket API trong 1.5 giây
        setTimeout(() => {
            setIsChecking(false);
            setIsChecked(true);
            toast.success("Username Locket hợp lệ và sẵn sàng kết nối!");
        }, 1500);
    };

    const handleUpgradeRedirect = () => {
        toast.success("Đang chuyển hướng bạn đến mục chọn gói dịch vụ...");
        setShowActivateModal(false);
        
        // Cuộn xuống mục bảng giá #pricing
        setTimeout(() => {
            const pricingSection = document.getElementById('pricing');
            if (pricingSection) {
                pricingSection.scrollIntoView({ behavior: 'smooth' });
            }
        }, 300);
    };

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);

        // Kiểm tra xem người dùng có chọn ẩn thông báo 24h trước đó chưa
        const hideUntil = localStorage.getItem('hide_announcement_until');
        if (!hideUntil || new Date().getTime() > parseInt(hideUntil)) {
            const timer = setTimeout(() => setShowAnnounce(true), 800);
            return () => {
                window.removeEventListener('scroll', handleScroll);
                clearTimeout(timer);
            };
        }

        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleHideForever = () => {
        // Lưu mốc thời gian ẩn trong 24 giờ (24 * 60 * 60 * 1000)
        const expireTime = new Date().getTime() + 24 * 60 * 60 * 1000;
        localStorage.setItem('hide_announcement_until', expireTime.toString());
        setShowAnnounce(false);
    };

    const plans = [
        {
            name: 'Locket Gold Onion Pro',
            price: '88,000',
            period: 'Vĩnh Viễn',
            description: 'Up Locket bằng Username.',
            features: [
                { text: 'Mở khóa Locket', included: true },
                { text: 'Không quảng cáo', included: true },
                { text: 'Upload ảnh từ thư viện', included: true },
                { text: 'Quay video Lockets 3s', included: true },
                { text: 'Xem những ai đã xem Lockets của bạn', included: true },
                { text: 'Thay đổi icon Locket', included: true },
                { text: 'Chế độ đăng riêng tư', included: false },
                { text: 'Viền màu Widget tùy chỉnh', included: true },
                { text: 'Mở khóa giới hạn bạn bè', included: true },
                { text: 'Huy hiệu Locket Premium', included: false },
            ],
            popular: true,
            role: 'vip',
            icon: <Smartphone className="w-6 h-6" />,
            color: 'from-slate-200 to-slate-300',
            os: 'ios',
            osLabel: 'Dành Cho iOS'
        },
        {
            name: 'Locket Gold Onion Premium',
            price: '123,000',
            period: 'Vĩnh Viễn',
            description: 'Đặc quyền quay video 15s và đăng Locket riêng tư + Huy Hiệu Gold',
            features: [
                { text: 'Mở khóa Locket', included: true },
                { text: 'Không quảng cáo', included: true },
                { text: 'Upload ảnh từ thư viện', included: true },
                { text: 'Quay video Lockets 15s', included: true },
                { text: 'Xem những ai đã xem Lockets của bạn', included: true },
                { text: 'Thay đổi icon Locket', included: true },
                { text: 'Chế độ đăng riêng tư', included: true },
                { text: 'Mở khóa giới hạn bạn bè', included: true },
                { text: 'Huy hiệu Locket Premium', included: true },
                { text: 'Viền màu Widget tùy chỉnh', included: true },
            ],
            popular: true,
            role: 'premium',
            icon: <Crown className="w-6 h-6" />,
            color: 'from-sky-500 to-pink-500',
            os: 'ios',
            osLabel: 'iOS Cao Cấp (Khuyên Dùng)'
        },
        {
            name: 'Locket Gold Android',
            price: '99,000',
            period: 'Vĩnh Viễn',
            description: 'Nâng cấp bằng Username Locket.',
            features: [
                { text: 'Mở khóa Locket', included: true },
                { text: 'Không quảng cáo', included: true },
                { text: 'Upload ảnh từ thư viện', included: true },
                { text: 'Quay video Lockets 3s', included: true },
                { text: 'Xem những ai đã xem Lockets của bạn', included: true },
                { text: 'Thay đổi icon Locket', included: true },
                { text: 'Mở khóa giới hạn bạn bè', included: true },
                { text: 'Viền màu Widget tùy chỉnh', included: true },
                { text: 'Huy hiệu Locket Premium', included: false },
            ],
            popular: false,
            role: 'basic',
            icon: <Smartphone className="w-6 h-6" />,
            color: 'from-slate-200 to-slate-300',
            os: 'android',
            osLabel: 'Dành Cho Android'
        },
    ];


    const handleSignOut = async () => {
        await signOut();
    };

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-sky-500/30">
            <AuroraBackground />
            <SEO
                title="LocketOnion.Shop | Hệ Thống Up Locket Gold Tự Động"
                jsonLd={{
                    '@context': 'https://schema.org',
                    '@type': 'WebSite',
                    name: 'LocketOnion.Shop',
                    url: window.location.origin,
                    description: 'Hệ thống nâng cấp Locket uy tín hàng đầu Việt Nam',
                    potentialAction: {
                        '@type': 'SearchAction',
                        target: `${window.location.origin}/?q={search_term_string}`,
                        'query-input': 'required name=search_term_string'
                    }
                }}
            />
            <header
                className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${isScrolled ? 'bg-white/80 backdrop-blur-md border-b border-slate-200 shadow-sm' : 'bg-transparent'}`}
                role="banner"
            >
                <div className="container mx-auto px-6 py-4 flex justify-between items-center">
                    <a href="/" className="flex items-center space-x-3 group">
                        <img
                            src="/onion.jpg"
                            alt="Locket Onion"
                            className="w-10 h-10 rounded-full shadow-lg shadow-sky-500/20 group-hover:scale-110 transition-transform border border-sky-200"
                        />
                        <span className="text-2xl font-black tracking-tighter text-gradient-onion uppercase">
                            Locket Onion
                        </span>
                    </a>

                    <nav className="hidden md:flex items-center space-x-4" role="navigation" aria-label="Menu chính">
                        <a href="#features" className="px-4 py-2 text-sm font-medium text-slate-600 rounded-full hover:bg-sky-50 hover:text-sky-600 transition-all">Tính năng</a>
                        <a href="#pricing" className="px-4 py-2 text-sm font-medium text-slate-600 rounded-full hover:bg-sky-50 hover:text-sky-600 transition-all">Bảng giá</a>
                        <a href="#faq" className="px-4 py-2 text-sm font-medium text-slate-600 rounded-full hover:bg-sky-50 hover:text-sky-600 transition-all">Hỗ trợ</a>
                        {user ? (
                            <div className="flex items-center space-x-4">
                                <a href="/dashboard" className="px-5 py-2 glass-onion rounded-full text-sm font-bold border border-sky-200 text-sky-600 hover:bg-sky-50 transition">Trang chủ</a>
                                <button 
                                    onClick={() => {
                                        setLocketUsername('');
                                        setIsChecked(false);
                                        setShowActivateModal(true);
                                    }} 
                                    className="px-5 py-2 bg-gradient-to-r from-sky-400 to-pink-500 text-white rounded-full text-sm font-black shadow-md hover:shadow-sky-500/20 hover:-translate-y-0.5 transition-all"
                                >
                                    Kích hoạt gold ngay
                                </button>
                                <button onClick={handleSignOut} className="text-sm text-slate-500 hover:text-sky-500 transition">Đăng xuất</button>
                            </div>
                        ) : (
                            <div className="flex items-center space-x-6">
                                <a href="/register" className="px-5 py-2 text-sm font-medium text-sky-600 border border-sky-200 rounded-full hover:bg-sky-50 transition-all">Đăng ký</a>
                                <a href="/login" className="px-6 py-2.5 btn-onion rounded-full text-sm font-bold shadow-lg hover:-translate-y-0.5 transition-all">
                                    Bắt đầu ngay
                                </a>
                            </div>
                        )}
                    </nav>

                    <button
                        className="md:hidden text-pink-500"
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        style={{ position: 'relative', zIndex: 100, opacity: 1 }}
                        aria-label={isMenuOpen ? 'Đóng menu' : 'Mở menu'}
                        aria-expanded={isMenuOpen}
                        id="mobile-menu-button"
                    >
                        {isMenuOpen ? <X className="w-8 h-8" /> : <Menu className="w-8 h-8" />}
                    </button>
                </div>

                {isMenuOpen && (
                    <div className="md:hidden bg-white border-b border-slate-200 p-6 animate-in slide-in-from-top duration-300" style={{ zIndex: 9999 }}>
                        <div className="flex flex-col space-y-6">
                            <a href="#features" className="text-lg font-medium text-slate-800" onClick={() => setIsMenuOpen(false)}>Tính năng</a>
                            <a href="#pricing" className="text-lg font-medium text-slate-800" onClick={() => setIsMenuOpen(false)}>Bảng giá</a>
                            <a href="#faq" className="text-lg font-medium text-slate-800" onClick={() => setIsMenuOpen(false)}>Hỗ trợ</a>
                            {user ? (
                                <>
                                    <button 
                                        onClick={() => {
                                            setLocketUsername('');
                                            setIsChecked(false);
                                            setShowActivateModal(true);
                                            setIsMenuOpen(false);
                                        }} 
                                        className="btn-onion text-center w-full"
                                    >
                                        Kích hoạt gold ngay
                                    </button>
                                    <a href="/dashboard" className="glass-onion rounded-xl py-3 text-center text-sm font-bold border border-sky-200 text-sky-600 hover:bg-sky-50 transition" onClick={() => setIsMenuOpen(false)}>Dashboard</a>
                                </>
                            ) : (
                                <a href="/login" className="btn-onion text-center" onClick={() => setIsMenuOpen(false)}>Bắt đầu ngay</a>
                            )}
                        </div>
                    </div>
                )}
            </header>

            <Hero />
            <section id="features" className="py-20 md:py-24 relative overflow-hidden bg-gradient-to-b from-white via-sky-50/30 to-white" aria-labelledby="features-heading">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-sky-500/30 to-transparent"></div>
                <div className="container mx-auto px-6 relative z-10">
                    <ScrollReveal direction="up" className="text-center mb-10 md:mb-16">
                        <div className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-white border border-slate-200 shadow-sm mb-6">
                            <Sparkles className="w-4 h-4 text-pink-500" />
                            <span className="text-xs font-bold uppercase tracking-wider text-pink-500/80">Premium Features</span>
                        </div>
                        <h2 id="features-heading" className="text-3xl sm:text-4xl md:text-5xl font-black mb-4 md:mb-6 tracking-tight text-slate-900">Các tính năng độc quyền</h2>
                        <p className="text-slate-500 max-w-2xl mx-auto text-base md:text-lg">Trải nghiệm những tính năng siêu việt chỉ có tại Locket Gold Onion.</p>
                    </ScrollReveal>
                </div>
                
                <div className="relative w-full overflow-hidden">
                    <div className="absolute left-0 top-0 bottom-0 w-8 sm:w-16 md:w-32 bg-gradient-to-r from-white to-transparent z-10 pointer-events-none"></div>
                    <div className="absolute right-0 top-0 bottom-0 w-8 sm:w-16 md:w-32 bg-gradient-to-l from-white to-transparent z-10 pointer-events-none"></div>

                    <div className="flex items-center py-4" style={{ animation: 'marquee 30s linear infinite', willChange: 'transform' }}>
                        {['1.jpg', '2.jpg', '3.jpg', '4.jpg', '5.jpg', '6.jpg', '7.jpg', '8.jpg', '1.jpg', '2.jpg', '3.jpg', '4.jpg', '5.jpg', '6.jpg', '7.jpg', '8.jpg'].map((img, i) => (
                            <div key={i} className="px-2 sm:px-3 md:px-4 flex-shrink-0" style={{ width: 'clamp(220px, 30vw, 340px)' }}>
                                <div className="relative group">
                                    <div className="absolute -inset-1 bg-gradient-to-br from-sky-400/20 via-pink-400/20 to-sky-400/20 rounded-[2rem] md:rounded-[2.5rem] blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                                    <img 
                                        src={`/${img}`} 
                                        alt={`Tính năng Locket Gold ${(i % 8) + 1}`} 
                                        className="relative w-full h-auto aspect-[9/16] object-cover rounded-[1.5rem] sm:rounded-[2rem] md:rounded-[2.5rem] border-4 sm:border-[6px] md:border-[8px] border-white shadow-xl shadow-slate-200/80 group-hover:shadow-2xl group-hover:shadow-sky-500/15 transition-all duration-500"
                                        loading="lazy"
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
            <section id="pricing" className="py-24 bg-gradient-to-b from-transparent to-sky-50" aria-labelledby="pricing-heading">
                <div className="container mx-auto px-6">
                    <ScrollReveal direction="up" className="text-center mb-16">
                        <h2 id="pricing-heading" className="text-4xl md:text-5xl font-black mb-6 tracking-tight text-glow-onion">Thông tin các gói dịch vụ</h2>
                        <p className="text-slate-500 max-w-xl mx-auto">Chọn gói nâng cấp phù hợp với bạn. Thanh toán một lần dùng mãi mãi.</p>
                    </ScrollReveal>

                    <div className="flex flex-col md:flex-row justify-center gap-8 max-w-5xl mx-auto">
                        {plans.map((plan, index) => (
                            <TiltCard
                                key={index}
                                className={`flex-1 rounded-[2.5rem] p-[2px] transition-all duration-500 ${plan.popular ? 'bg-gradient-to-br from-sky-400 via-pink-400 to-sky-600 shadow-2xl shadow-sky-500/20' : 'bg-slate-200'}`}
                            >
                                <div className="bg-white rounded-[2.4rem] p-8 h-full flex flex-col relative overflow-hidden">
                                    {plan.popular && (
                                        <div className="absolute top-0 right-0">
                                            <div className="bg-gradient-to-r from-sky-500 to-pink-500 text-white text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-bl-2xl shadow-md">
                                                Khuyên dùng
                                            </div>
                                        </div>
                                    )}

                                    {/* OS Badge */}
                                    <div className="mb-4 relative z-10">
                                        <span className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                                            plan.os === 'ios'
                                                ? plan.role === 'premium'
                                                    ? 'bg-amber-500/10 text-amber-600 border border-amber-500/20 shadow-sm animate-pulse'
                                                    : 'bg-blue-500/10 text-blue-600 border border-blue-500/20'
                                                : 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'
                                        }`}>
                                            {plan.os === 'ios' ? <AppleIcon className="w-3.5 h-3.5" /> : <AndroidIcon className="w-3.5 h-3.5" />}
                                            <span>{plan.osLabel}</span>
                                        </span>
                                    </div>

                                    <div className="mb-8 relative z-10">
                                        <div className="flex items-center space-x-3 mb-2 mt-2">
                                            <div className={`p-2.5 rounded-xl shadow-sm ${
                                                plan.os === 'ios'
                                                    ? plan.role === 'premium'
                                                        ? 'bg-amber-50 text-amber-500'
                                                        : 'bg-blue-50 text-blue-500'
                                                    : 'bg-emerald-50 text-emerald-500'
                                            }`}>
                                                {plan.icon}
                                            </div>
                                            <h3 className="text-2xl font-bold text-slate-800">{plan.name}</h3>
                                        </div>
                                        <p className="text-slate-500 text-sm">{plan.description}</p>
                                    </div>

                                    <div className="mb-8 relative z-10">
                                        <div className="flex items-baseline space-x-1">
                                            <span className="text-5xl font-black tracking-tighter text-slate-900">{plan.price}đ</span>
                                        </div>
                                        <span className="text-slate-500 text-sm font-medium">{plan.period}</span>
                                    </div>

                                    <ul className="space-y-4 mb-10 flex-1 relative z-10">
                                        {plan.features.map((feature, idx) => (
                                            <li key={idx} className="flex items-center space-x-3 text-sm">
                                                <div className={`p-0.5 rounded-full ${feature.included ? 'bg-sky-100 text-sky-500' : 'bg-slate-100 text-slate-400'}`}>
                                                    <Check className="w-3.5 h-3.5" />
                                                </div>
                                                <span className={feature.included ? 'text-slate-700' : 'text-slate-400'}>{feature.text}</span>
                                            </li>
                                        ))}
                                    </ul>

                                    <Link
                                        to={user ? "/dashboard" : "/login"}
                                        className={`relative z-10 w-full py-4 rounded-2xl font-bold transition-all text-center block ${plan.popular
                                            ? 'btn-onion'
                                            : 'bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100'
                                            }`}
                                    >
                                        Nâng cấp ngay
                                    </Link>
                                </div>
                            </TiltCard>
                        ))}
                    </div>
                </div>
            </section>

            <FAQ />
            <footer className="py-20 border-t border-slate-200 bg-white" role="contentinfo">
                <div className="container mx-auto px-6">
                    <div className="grid md:grid-cols-4 gap-12 mb-16">
                        <div className="col-span-1 md:col-span-2">
                            <div className="flex items-center space-x-3 mb-6">
                                <img
                                    src="/onion.jpg"
                                    alt="Locket Onion"
                                    className="w-10 h-10 rounded-full shadow-md"
                                />
                                <span className="text-2xl font-black tracking-tighter text-gradient-onion uppercase">
                                    Locket Onion
                                </span>
                            </div>
                            <p className="text-slate-500 max-w-sm leading-relaxed">
                                Hệ thống nâng cấp Locket Onion uy tín hàng đầu Việt Nam. Dịch vụ tự động, bảo mật, với giao diện hiện đại mang trải nghiệm tối ưu nhất cho người dùng.
                            </p>
                        </div>

                        <div>
                            <h4 className="font-bold text-slate-800 mb-6 uppercase tracking-widest text-xs">Liên kết</h4>
                            <ul className="space-y-4 text-sm text-slate-500">
                                <li><a href="#" className="hover:text-sky-500 transition">Trang chủ</a></li>
                                <li><a href="#features" className="hover:text-sky-500 transition">Tính năng</a></li>
                                <li><a href="#pricing" className="hover:text-sky-500 transition">Bảng giá</a></li>
                            </ul>
                        </div>

                        <div>
                            <h4 className="font-bold text-slate-800 mb-6 uppercase tracking-widest text-xs">Cộng đồng</h4>
                            <ul className="space-y-4 text-sm text-slate-500">
                                <li><a href="http://zalo.me/84585654965" className="hover:text-sky-500 transition">Zalo Admin</a></li>
                                <li><a href="https://zalo.me/g/zlmodz428" className="hover:text-sky-500 transition">Zalo Group</a></li>
                            </ul>
                        </div>
                    </div>

                    <div className="pt-8 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-400">
                        <p>Copyright © {new Date().getFullYear()} LocketOnion.shop All rights reserved.</p>
                        <div className="flex space-x-8">
                            <a href="#" className="hover:text-slate-600 transition">Chính sách bảo mật</a>
                            <a href="#" className="hover:text-slate-600 transition">Điều khoản sử dụng</a>
                        </div>
                    </div>
                </div>
            </footer>

            {/* Modal Thông Báo Hệ Thống */}
            {showAnnounce && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-fade-in">
                    <div className="bg-white rounded-[2.5rem] max-w-lg w-full p-8 shadow-2xl relative overflow-hidden border border-slate-100 animate-scale-in">
                        {/* Decorative Gradient Background */}
                        <div className="absolute top-0 right-0 w-32 h-32 bg-sky-500/10 rounded-full blur-2xl -z-10" />
                        <div className="absolute bottom-0 left-0 w-32 h-32 bg-pink-500/10 rounded-full blur-2xl -z-10" />

                        {/* Close button top right */}
                        <button 
                            onClick={() => setShowAnnounce(false)} 
                            className="absolute top-6 right-6 p-2 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100/50 transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <div className="flex items-center space-x-3 mb-6">
                            <div className="p-3 bg-gradient-to-tr from-sky-400 to-pink-500 rounded-2xl text-white shadow-md">
                                <Sparkles className="w-6 h-6 animate-pulse" />
                            </div>
                            <h3 className="text-xl font-black text-slate-800 tracking-tight">THÔNG BÁO HỆ THỐNG</h3>
                        </div>

                        <div className="space-y-4 text-slate-600 text-sm leading-relaxed mb-6">
                            <p className="text-slate-600 text-base font-semibold leading-relaxed">
                                Các bạn lần đầu mua dịch vụ thì hãy nhớ tham gia cộng đồng Locket Gold Onion để check uy tín và feedback nhé ạ hoặc bạn nào chưa tham gia thì tham gia để nhận được nhiều ưu đãi của các dịch vụ khác nha!
                            </p>

                            {/* Zalo Group Link Box */}
                            <a 
                                href="https://zalo.me/g/zlmodz428" 
                                target="_blank" 
                                rel="noreferrer" 
                                className="flex items-center space-x-3 p-4 bg-sky-50/50 hover:bg-sky-50 border border-sky-100 rounded-2xl transition-all group"
                            >
                                <div className="p-2 bg-[#0068FF] rounded-xl text-white shadow-sm group-hover:scale-110 transition-transform">
                                    <ZaloIcon className="w-5 h-5" />
                                </div>
                                <div className="flex-1 text-left">
                                    <span className="font-bold text-slate-700 block text-xs uppercase tracking-wider">Nhóm Zalo hỗ trợ & Quà tặng</span>
                                    <span className="text-[#0068FF] font-black text-sm flex items-center gap-1">
                                        Nhóm Zalo: <span className="underline break-all">https://zalo.me/g/zlmodz428</span>
                                    </span>
                                </div>
                            </a>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3">
                            <button
                                onClick={() => setShowAnnounce(false)}
                                className="flex-1 py-3.5 px-4 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-50 transition-colors text-sm"
                            >
                                Đã hiểu
                            </button>
                            <button
                                onClick={handleHideForever}
                                className="flex-1 py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#0068FF] to-sky-500 text-white font-bold hover:opacity-90 transition-all shadow-md text-sm"
                            >
                                Đã tham gia (Không hiện lại)
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Kích Hoạt Gold Ngay */}
            {showActivateModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-fade-in">
                    <div className="bg-white rounded-[2.5rem] max-w-md w-full p-8 shadow-2xl relative overflow-hidden border border-slate-100 animate-scale-in text-center">
                        {/* Decorative background gradients */}
                        <div className="absolute top-0 right-0 w-28 h-28 bg-sky-500/10 rounded-full blur-2xl -z-10" />
                        <div className="absolute bottom-0 left-0 w-28 h-28 bg-pink-500/10 rounded-full blur-2xl -z-10" />

                        {/* Top Crown Icon */}
                        <div className="flex justify-center mb-6">
                            <div className="p-4 bg-sky-500 rounded-3xl text-white shadow-lg shadow-sky-500/20">
                                <Crown className="w-8 h-8" />
                            </div>
                        </div>

                        {/* Title & Subtitle */}
                        <h3 className="text-2xl font-black text-slate-800 tracking-tight mb-2">Nâng cấp Locket Onion</h3>
                        <p className="text-slate-500 text-sm font-medium mb-6">Nhập username Locket cần nâng cấp</p>

                        {/* Form area */}
                        <div className="text-left mb-6">
                            <label htmlFor="locket-username-input" className="block text-sm font-bold text-slate-700 mb-2">
                                Username hoặc Link Locket
                            </label>
                            <div className="relative flex items-center">
                                <div className="absolute left-4 text-slate-400">
                                    <User className="w-5 h-5" />
                                </div>
                                <input
                                    id="locket-username-input"
                                    type="text"
                                    placeholder="Username hoặc locket.cam/..."
                                    value={locketUsername}
                                    onChange={(e) => setLocketUsername(e.target.value)}
                                    disabled={isChecking}
                                    className="w-full pl-12 pr-28 py-4 border border-slate-200 rounded-2xl text-slate-800 placeholder-slate-400 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/10 transition-all font-semibold text-sm"
                                />
                                <button
                                    onClick={handleCheckLocket}
                                    disabled={isChecking || !locketUsername.trim()}
                                    className={`absolute right-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                                        !locketUsername.trim()
                                            ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                            : 'bg-sky-50 text-sky-600 hover:bg-sky-100'
                                    }`}
                                >
                                    {isChecking ? (
                                        <Loader2 className="w-4 h-4 animate-spin mx-3" />
                                    ) : (
                                        "Kiểm tra"
                                    )}
                                </button>
                            </div>
                            <p className="text-[11px] text-slate-400 mt-2 font-medium">
                                Nhập đúng Username đang sử dụng trên app Locket
                            </p>
                        </div>

                        {/* Primary Button */}
                        <div className="mb-6">
                            {!isChecked ? (
                                <button
                                    disabled
                                    className="w-full py-4 bg-slate-100 text-slate-400 font-bold rounded-2xl text-sm transition-all cursor-not-allowed"
                                >
                                    Nhập Username để kiểm tra
                                </button>
                            ) : (
                                <button
                                    onClick={handleUpgradeRedirect}
                                    className="w-full py-4 bg-gradient-to-r from-sky-400 to-pink-500 hover:opacity-95 text-white font-black rounded-2xl text-sm transition-all shadow-lg shadow-sky-500/20"
                                >
                                    Nâng cấp ngay
                                </button>
                            )}
                        </div>

                        {/* Cancel link */}
                        <button
                            onClick={() => setShowActivateModal(false)}
                            className="text-slate-400 hover:text-slate-600 font-bold text-sm transition-all"
                        >
                            Để sau
                        </button>
                    </div>
                </div>
            )}
            {/* Thanh Chức Năng Cố Định ở Cuối (Chỉ Hiện Trên Điện Thoại) */}
            <div className="fixed bottom-6 left-4 right-4 z-40 md:hidden p-[2px] rounded-[2rem] mobile-nav-glow-border">
                <div className="bg-white rounded-[1.9rem] px-2 py-2 flex justify-between items-center shadow-md">
                    {/* Tab: Trang chủ */}
                    <button 
                        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                        className="flex flex-col items-center justify-center flex-1 py-1 text-slate-700 hover:text-sky-600 transition-colors"
                    >
                        <Home className="w-5 h-5 mb-0.5 text-slate-700" />
                        <span className="text-[9px] font-extrabold uppercase tracking-wider">Home</span>
                    </button>

                    {/* Tab: Tính năng */}
                    <button 
                        onClick={() => {
                            const section = document.getElementById('features');
                            if (section) section.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="flex flex-col items-center justify-center flex-1 py-1 text-slate-700 hover:text-sky-600 transition-colors"
                    >
                        <Sparkles className="w-5 h-5 mb-0.5 text-slate-700" />
                        <span className="text-[9px] font-extrabold uppercase tracking-wider">Features</span>
                    </button>

                    {/* Highlighted Centered Action: Kích hoạt Gold */}
                    <div className="flex-1 flex justify-center -mt-8">
                        <button 
                            onClick={() => {
                                if (user) {
                                    setLocketUsername('');
                                    setIsChecked(false);
                                    setShowActivateModal(true);
                                } else {
                                    toast.error("Vui lòng đăng nhập để kích hoạt Locket Gold!");
                                    // Navigate to login page
                                    setTimeout(() => {
                                        window.location.href = '/login';
                                    }, 1000);
                                }
                            }}
                            className="bg-gradient-to-r from-sky-400 to-pink-500 text-white px-3.5 py-2.5 rounded-full shadow-lg shadow-sky-500/25 hover:scale-105 active:scale-95 transition-all relative z-50 border-[3.5px] border-white flex items-center gap-1 whitespace-nowrap"
                        >
                            <Crown className="w-4 h-4 animate-pulse" />
                            <span className="text-[10px] font-black uppercase tracking-tight">Kích hoạt</span>
                        </button>
                    </div>

                    {/* Tab: Bảng giá */}
                    <button 
                        onClick={() => {
                            const section = document.getElementById('pricing');
                            if (section) section.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="flex flex-col items-center justify-center flex-1 py-1 text-slate-700 hover:text-sky-600 transition-colors"
                    >
                        <Zap className="w-5 h-5 mb-0.5 text-slate-700" />
                        <span className="text-[9px] font-extrabold uppercase tracking-wider">Bảng giá</span>
                    </button>

                    {/* Tab: Liên hệ Zalo */}
                    <a 
                        href="https://zalo.me/g/zlmodz428"
                        target="_blank"
                        rel="noreferrer"
                        className="flex flex-col items-center justify-center flex-1 py-1 text-slate-700 hover:text-[#0068FF] transition-colors"
                    >
                        <MessageSquare className="w-5 h-5 mb-0.5 text-slate-700" />
                        <span className="text-[9px] font-extrabold uppercase tracking-wider">Zalo</span>
                    </a>
                </div>
            </div>
        </div>
    );
};

export default LandingPage;

