import React, { useState } from 'react';

const FloatingContact = () => {
    const [open, setOpen] = useState(false);

    return (
        <>
            <div className="fixed bottom-24 right-6 md:bottom-6 z-50 flex flex-col items-end gap-3">
                {open && (
                    <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 p-4 w-64 animate-scale-in">
                        <p className="text-sm font-bold text-slate-700 mb-3">Liên hệ hỗ trợ</p>
                        <div className="space-y-2">
                            <a
                                href="http://zalo.me/84585654965"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-3 p-3 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 transition group"
                            >
                                <div className="w-9 h-9 rounded-full bg-sky-500 flex items-center justify-center text-white font-bold text-xs shadow-md">Zalo</div>
                                <div>
                                    <div className="text-sm font-bold text-slate-800 group-hover:text-sky-600 transition">Zalo Admin</div>
                                    <div className="text-xs text-slate-400">Chat trực tiếp với Admin</div>
                                </div>
                            </a>
                            <a
                                href="https://zalo.me/g/zlmodz428"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-3 p-3 rounded-xl bg-purple-50 hover:bg-purple-100 border border-purple-200 transition group"
                            >
                                <div className="w-9 h-9 rounded-full bg-purple-500 flex items-center justify-center text-white font-bold text-xs shadow-md">Zalo</div>
                                <div>
                                    <div className="text-sm font-bold text-slate-800 group-hover:text-purple-600 transition">Group Zalo</div>
                                    <div className="text-xs text-slate-400">Tham gia nhóm hỗ trợ</div>
                                </div>
                            </a>
                        </div>
                    </div>
                )}
                <div className="relative">
                    <span className="absolute inset-0 rounded-full bg-gradient-to-br from-sky-500 via-purple-500 to-pink-500 animate-ping opacity-30"></span>
                    <span className="absolute inset-[-4px] rounded-full bg-gradient-to-br from-sky-400 via-purple-400 to-pink-400 animate-[ripple_2s_ease-out_infinite] opacity-20"></span>
                    <button
                        onClick={() => setOpen(prev => !prev)}
                        className="relative w-14 h-14 rounded-full bg-gradient-to-br from-sky-500 via-purple-500 to-pink-500 shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50 hover:scale-110 transition-all duration-300 flex items-center justify-center animate-bounce-slow"
                    >
                        <img
                            src="/onion.jpg"
                            alt="Contact"
                            className="w-10 h-10 rounded-full border-2 border-white/80 object-cover"
                        />
                        <span className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-400 border-2 border-white rounded-full animate-pulse"></span>
                    </button>
                </div>
            </div>
            {open && (
                <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            )}

            <style>{`
                @keyframes ripple {
                    0% { transform: scale(1); opacity: 0.3; }
                    100% { transform: scale(1.8); opacity: 0; }
                }
                @keyframes bounce-slow {
                    0%, 100% { transform: translateY(0); }
                    50% { transform: translateY(-6px); }
                }
                .animate-bounce-slow {
                    animation: bounce-slow 3s ease-in-out infinite;
                }
            `}</style>
        </>
    );
};

export default FloatingContact;
