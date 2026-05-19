import React, { useState } from 'react';
import { ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';

const FAQ = () => {
    const faqs = [
        {
            question: 'Locket Onion là gì?',
            answer: 'Locket Onion là phiên bản nâng cấp cao cấp của ứng dụng Locket, cho phép bạn mở khóa các tính năng như không quảng cáo, upload ảnh chất lượng cao, và dùng trên nhiều thiết bị.',
        },
        {
            question: 'Làm sao để kích hoạt sau khi mua?',
            answer: 'Sau khi thanh toán thành công, bạn sẽ nhận được mã kích hoạt (Key) trong trang Dashboard. Bạn chỉ cần vào ứng dụng Locket, phần Cài đặt và nhập mã này để kích hoạt.',
        },
        {
            question: 'Tôi có thể dùng trên cả iPhone và Android không?',
            answer: 'Có, nếu bạn mua gói VIP Premium, bạn có thể sử dụng linh hoạt trên cả hai nền tảng iOS và Android.',
        },
        {
            question: 'Bảo hành như thế nào?',
            answer: 'Chúng tôi bảo hành trọn đời cho mọi gói dịch vụ. Nếu có bất kỳ vấn đề gì về tài khoản hay mã kích hoạt, chúng tôi sẽ hỗ trợ 1-1 ngay lập tức.',
        },
        {
            question: 'Thanh toán qua những hình thức nào?',
            answer: 'Chúng tôi hỗ trợ chuyển khoản ngân hàng qua mã QR (VietQR), ví MoMo và các loại thẻ cào điện thoại phổ biến.',
        },
    ];

    const [openIndex, setOpenIndex] = useState(null);

    return (
        <section id="faq" className="py-24 bg-slate-50">
            <div className="container mx-auto px-6 max-w-3xl">
                <div className="text-center mb-16">
                    <div className="inline-flex items-center space-x-2 text-pink-500 mb-4">
                        <HelpCircle className="w-5 h-5" />
                        <span className="text-sm font-bold uppercase tracking-widest">Hỏi đáp</span>
                    </div>
                    <h2 className="text-4xl font-black mb-4 text-slate-900">Bạn có câu hỏi?</h2>
                    <p className="text-slate-500">Mọi thứ bạn cần biết về dịch vụ Locket Onion.</p>
                </div>

                <div className="space-y-4">
                    {faqs.map((faq, index) => (
                        <div
                            key={index}
                            className={`rounded-2xl border transition-all duration-300 ${openIndex === index
                                    ? 'bg-white border-sky-300 shadow-md shadow-sky-500/10'
                                    : 'bg-white border-slate-200 hover:border-sky-200'
                                }`}
                        >
                            <button
                                className="w-full px-8 py-6 flex items-center justify-between text-left"
                                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                            >
                                <span className={`text-lg font-bold transition-colors ${openIndex === index ? 'text-sky-600' : 'text-slate-700'}`}>
                                    {faq.question}
                                </span>
                                {openIndex === index ? (
                                    <ChevronUp className="w-5 h-5 text-sky-500" />
                                ) : (
                                    <ChevronDown className="w-5 h-5 text-slate-400" />
                                )}
                            </button>
                            {openIndex === index && (
                                <div className="px-8 pb-6 animate-in fade-in slide-in-from-top-2 duration-300">
                                    <p className="text-slate-500 leading-relaxed">
                                        {faq.answer}
                                    </p>
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                <div className="mt-16 p-8 rounded-[2rem] bg-gradient-to-br from-sky-50 to-pink-50 border border-slate-200 text-center shadow-sm">
                    <p className="text-slate-600 mb-6">Vẫn còn thắc mắc khác?</p>
                    <a 
                        href="http://zalo.me/84585654965" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="inline-block px-8 py-3 bg-sky-500 text-white font-bold rounded-xl hover:bg-sky-600 transition active:scale-95 shadow-md shadow-sky-500/20"
                    >
                        Liên hệ hỗ trợ ngay
                    </a>
                </div>
            </div>
        </section>
    );
};

export default FAQ;
