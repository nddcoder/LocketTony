/**
 * VietQR + DVSTEAM Configuration
 * 
 * Tích hợp với VietQR để tạo mã thanh toán
 * và tự động xác nhận qua DVSTEAM API
 */

export const BANK_CONFIG = {
    bankId: '970422',
    accountNo: '17888866699988',
    accountName: 'NGUYEN DINH BINH',
    TEMPLATE: 'compact2'
};

/**
 * Tạo URL QR thanh toán qua VietQR + Sepay
 * @param {number} amount - Số tiền
 * @param {string} orderCode - Mã đơn hàng
 * @returns {string} URL ảnh QR
 */
export const generateVietQRUrl = (amount, orderCode) => {
    const description = encodeURIComponent(`LOCKETONION${orderCode}`);
    return `https://img.vietqr.io/image/${BANK_CONFIG.bankId}-${BANK_CONFIG.accountNo}-compact2.png?amount=${amount}&addInfo=${description}&accountName=${encodeURIComponent(BANK_CONFIG.accountName)}`;
};

/**
 * Generate unique deposit code
 * Format: NAP + timestamp + random
 */
export const generateDepositCode = () => {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 5).toUpperCase();
    return `NAP${timestamp}${random}`;
};

/**
 * Generate order code
 */
export const generateOrderCode = () => {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `LG${timestamp}${random}`;
};

/**
 * Parse deposit code from transfer content
 * DVSTEAM API sẽ gửi content chứa mã này
 */
export const parseDepositCodeFromContent = (content) => {
    if (!content) return null;
    const match = content.match(/NAP[A-Z0-9]+/i);
    return match ? match[0].toUpperCase() : null;
};

export const BANK_LIST = [
    { code: 'MB', bin: '970422', name: 'MB Bank' },
    { code: 'VCB', bin: '970436', name: 'Vietcombank' },
    { code: 'TCB', bin: '970407', name: 'Techcombank' },
    { code: 'ACB', bin: '970416', name: 'ACB' },
    { code: 'TPB', bin: '970423', name: 'TPBank' },
    { code: 'VPB', bin: '970432', name: 'VPBank' },
    { code: 'BIDV', bin: '970418', name: 'BIDV' },
    { code: 'VTB', bin: '970415', name: 'VietinBank' },
    { code: 'SHB', bin: '970443', name: 'SHB' },
    { code: 'MSB', bin: '970426', name: 'MSB' }
];
