import React, { useState, useEffect } from 'react';
import { Sparkles, ChevronRight, Play } from 'lucide-react';
import TypewriterText from './TypewriterText';

const Hero = () => {
    const featureImages = ['1.jpg', '2.jpg', '3.jpg', '4.jpg', '5.jpg', '6.jpg', '7.jpg', '8.jpg'];

    const [isMobile, setIsMobile] = useState(() => {
        if (typeof window !== 'undefined') {
            return window.innerWidth < 768;
        }
        return false;
    });

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 768);
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    return (
        <section className="relative pt-32 pb-20 overflow-hidden" aria-label="Giới thiệu Locket Onion">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[600px] bg-gradient-to-b from-sky-500/10 via-transparent to-transparent -z-10"></div>
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-pink-400/10 blur-[120px] rounded-full -z-10 animate-pulse"></div>

            <div className="container mx-auto px-6">
                <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
                    <div className="flex-1 text-center lg:text-left">
                        <div className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-white border border-slate-200 shadow-sm mb-8 animate-float">
                            <Sparkles className="w-4 h-4 text-sky-500" />
                            <span className="text-xs font-bold uppercase tracking-wider text-sky-600/80">Premium Upgrade 2026</span>
                        </div>

                        <h1 className="text-5xl md:text-6xl lg:text-8xl font-black mb-8 leading-[0.9] tracking-tighter min-h-[1.2em]">
                            <TypewriterText
                                text="LOCKET ONION"
                                typingSpeed={100}
                                className="text-gradient-onion text-glow-onion"
                            />
                        </h1>

                        <div className="text-base sm:text-lg text-slate-700 mb-10 max-w-2xl leading-relaxed text-left bg-slate-50 p-5 sm:p-6 rounded-2xl border-l-[4px] border-l-purple-500 shadow-sm">
                            <p className="mb-5">
                                Độc quyền tại <span className="font-semibold text-purple-500">LocketOnion.Shop</span> — Nền tảng tự động nâng cấp Locket Gold thông qua Username / Link kết bạn. Quy trình được mã hóa, tuyệt đối an toàn và bảo vệ quyền riêng tư của khách hàng với <span className="font-bold">cam kết 100% quy tắc 3 KHÔNG</span>:
                            </p>
                            <ul className="space-y-4">
                                <li className="flex items-start">
                                    <span className="flex-shrink-0 flex items-center justify-center w-5 h-5 rounded-full bg-red-100 text-red-500 text-xs mt-1 mr-3 font-bold">✕</span>
                                    <span><span className="font-bold text-red-500">KHÔNG</span> yêu cầu tải Shadowrocket thao tác cực kì đơn giản và dễ dàng.</span>
                                </li>
                                <li className="flex items-start">
                                    <span className="flex-shrink-0 flex items-center justify-center w-5 h-5 rounded-full bg-red-100 text-red-500 text-xs mt-1 mr-3 font-bold">✕</span>
                                    <span><span className="font-bold text-red-500">KHÔNG</span> yêu cầu đăng nhập iCloud hay can thiệp vào thiết bị.</span>
                                </li>
                                <li className="flex items-start">
                                    <span className="flex-shrink-0 flex items-center justify-center w-5 h-5 rounded-full bg-red-100 text-red-500 text-xs mt-1 mr-3 font-bold">✕</span>
                                    <span><span className="font-bold text-red-500">KHÔNG</span> cần cung cấp tài khoản hay mật khẩu Locket của bạn.</span>
                                </li>
                            </ul>
                        </div>

                        <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                            <a href="#pricing" className="btn-onion group flex items-center">
                                Up Locket Gold Onion
                                <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                            </a>
                            <button className="btn-outline-onion flex items-center justify-center bg-white">
                                <Play className="w-4 h-4 mr-2 text-sky-500" />
                                Xem video HD
                            </button>
                        </div>

                        <div className="mt-12 flex items-center justify-center lg:justify-start space-x-8 text-slate-500">
                            <div className="flex flex-col">
                                <span className="text-2xl font-bold text-slate-800">10.000+</span>
                                <span className="text-xs uppercase tracking-widest font-medium">Người dùng</span>
                            </div>
                            <div className="w-px h-8 bg-slate-200"></div>
                            <div className="flex flex-col">
                                <span className="text-2xl font-bold text-slate-800">4.9/5</span>
                                <span className="text-xs uppercase tracking-widest font-medium">Đánh giá</span>
                            </div>
                            <div className="w-px h-8 bg-slate-200"></div>
                            <div className="flex flex-col">
                                <span className="text-2xl font-bold text-slate-800">24/7</span>
                                <span className="text-xs uppercase tracking-widest font-medium">Hỗ trợ</span>
                            </div>
                        </div>
                    </div>

                    {/* Băng chuyền ảnh tính năng */}
                    <div className="flex-1 relative flex justify-center lg:justify-end w-full max-w-[500px] lg:max-w-none">
                        <div className="relative w-full overflow-hidden rounded-3xl" style={{ height: isMobile ? '320px' : '520px' }}>
                            {/* Fade edges top/bottom */}
                            <div className="absolute top-0 left-0 right-0 h-16 bg-gradient-to-b from-slate-50 to-transparent z-10 pointer-events-none"></div>
                            <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-slate-50 to-transparent z-10 pointer-events-none"></div>

                            {/* Carousel track */}
                            <div className="flex gap-3 sm:gap-4 h-full">
                                {/* Column 1 - scrolls up */}
                                <div className="flex-1 overflow-hidden relative">
                                    <div 
                                        className="flex flex-col gap-3 sm:gap-4"
                                        style={{ animation: 'scroll-up 25s linear infinite', willChange: 'transform' }}
                                    >
                                        {[...featureImages.slice(0, 4), ...featureImages.slice(0, 4)].map((img, i) => (
                                            <img
                                                key={`col1-${i}`}
                                                src={`/${img}`}
                                                alt={`Tính năng ${(i % 4) + 1}`}
                                                className="w-full rounded-2xl sm:rounded-3xl object-cover shadow-lg shadow-slate-200/60 border-2 border-white/80"
                                                style={{ aspectRatio: '9/14' }}
                                                loading={i < 2 ? 'eager' : 'lazy'}
                                            />
                                        ))}
                                    </div>
                                </div>

                                {/* Column 2 - scrolls down */}
                                <div className="flex-1 overflow-hidden relative">
                                    <div 
                                        className="flex flex-col gap-3 sm:gap-4"
                                        style={{ animation: 'scroll-down 25s linear infinite', willChange: 'transform' }}
                                    >
                                        {[...featureImages.slice(4, 8), ...featureImages.slice(4, 8)].map((img, i) => (
                                            <img
                                                key={`col2-${i}`}
                                                src={`/${img}`}
                                                alt={`Tính năng ${(i % 4) + 5}`}
                                                className="w-full rounded-2xl sm:rounded-3xl object-cover shadow-lg shadow-slate-200/60 border-2 border-white/80"
                                                style={{ aspectRatio: '9/14' }}
                                                loading={i < 2 ? 'eager' : 'lazy'}
                                            />
                                        ))}
                                    </div>
                                </div>

                                {/* Column 3 - scrolls up slow (hidden on small mobile) */}
                                <div className="flex-1 overflow-hidden relative hidden sm:block">
                                    <div 
                                        className="flex flex-col gap-3 sm:gap-4"
                                        style={{ animation: 'scroll-up 35s linear infinite', willChange: 'transform' }}
                                    >
                                        {[...featureImages.slice(2, 6), ...featureImages.slice(2, 6)].map((img, i) => (
                                            <img
                                                key={`col3-${i}`}
                                                src={`/${img}`}
                                                alt={`Tính năng ${(i % 4) + 3}`}
                                                className="w-full rounded-2xl sm:rounded-3xl object-cover shadow-lg shadow-slate-200/60 border-2 border-white/80"
                                                style={{ aspectRatio: '9/14' }}
                                                loading={i < 2 ? 'eager' : 'lazy'}
                                            />
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Glow decorations */}
                            {!isMobile && (
                                <>
                                    <div className="absolute -top-5 -right-5 w-32 h-32 bg-sky-500/15 blur-[50px] rounded-full animate-pulse"></div>
                                    <div className="absolute -bottom-5 -left-5 w-40 h-40 bg-pink-400/15 blur-[60px] rounded-full animate-pulse delay-700"></div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Hero;
