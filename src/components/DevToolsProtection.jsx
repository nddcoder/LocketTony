/**
 * DevTools Protection Component
 * Chặn F12, DevTools, chuột phải và các phím tắt xem source
 * CHỈ ÁP DỤNG TRÊN DESKTOP - không chặn trên mobile
 * 
 * LƯU Ý: Các biện pháp này chỉ ngăn người dùng thông thường.
 * Người có kiến thức vẫn có thể bypass được.
 */

import { useEffect } from 'react';
const isMobileDevice = () => {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
        || window.innerWidth <= 768;
};

const DevToolsProtection = () => {
    useEffect(() => {
        if (isMobileDevice()) {
            return;
        }
        const handleContextMenu = (e) => {
            e.preventDefault();
            return false;
        };
        const handleKeyDown = (e) => {
            if (e.keyCode === 123) {
                e.preventDefault();
                return false;
            }
            if (e.ctrlKey && e.shiftKey && e.keyCode === 73) {
                e.preventDefault();
                return false;
            }
            if (e.ctrlKey && e.shiftKey && e.keyCode === 74) {
                e.preventDefault();
                return false;
            }
            if (e.ctrlKey && e.shiftKey && e.keyCode === 67) {
                e.preventDefault();
                return false;
            }
            if (e.ctrlKey && e.keyCode === 85) {
                e.preventDefault();
                return false;
            }
            if (e.ctrlKey && e.keyCode === 83) {
                e.preventDefault();
                return false;
            }
        };
        const detectDevTools = () => {
            const threshold = 160;
            const widthThreshold = window.outerWidth - window.innerWidth > threshold;
            const heightThreshold = window.outerHeight - window.innerHeight > threshold;

            if (widthThreshold || heightThreshold) {
                document.body.innerHTML = `
                    <div style="
                        display: flex;
                        justify-content: center;
                        align-items: center;
                        height: 100vh;
                        background: #000;
                        color: #f59e0b;
                        font-family: system-ui;
                        font-size: 24px;
                        text-align: center;
                        padding: 20px;
                    ">
                        <div>
                            <h1>⚠️ DevTools Detected</h1>
                            <p>Vui lòng đóng DevTools để tiếp tục sử dụng.</p>
                            <p style="font-size: 14px; color: #666;">Làm mới trang sau khi đóng DevTools</p>
                        </div>
                    </div>
                `;
            }
        };
        const blockDebug = () => {
            const checkDebugger = new Function('debugger');
            setInterval(() => {
                checkDebugger();
            }, 100);
        };
        document.addEventListener('contextmenu', handleContextMenu);
        document.addEventListener('keydown', handleKeyDown);
        const devToolsInterval = setInterval(detectDevTools, 1000);
        if (typeof console !== 'undefined') {
            console.log('%c⚠️ DỪNG LẠI!', 'color: red; font-size: 50px; font-weight: bold;');
            console.log('%cĐây là tính năng dành cho nhà phát triển.', 'font-size: 18px;');
            console.log('%cNếu ai đó bảo bạn paste code vào đây, đó là lừa đảo!', 'font-size: 16px; color: red;');
        }
        return () => {
            document.removeEventListener('contextmenu', handleContextMenu);
            document.removeEventListener('keydown', handleKeyDown);
            clearInterval(devToolsInterval);
        };
    }, []);

    return null; // Component không render gì
};

export default DevToolsProtection;
