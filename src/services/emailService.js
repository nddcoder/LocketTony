import emailjs from '@emailjs/browser';
const EMAILJS_CONFIG = {
    serviceId: 'YOUR_EMAILJS_SERVICE_ID',
    publicKey: 'YOUR_EMAILJS_PUBLIC_KEY'
};
emailjs.init(EMAILJS_CONFIG.publicKey);
export const sendAdminPaymentNotification = async (orderData) => {
    const templateParams = {
        to_email: 'admin@aimastery.com', // Replace with your admin email
        subject: 'Thanh toán mới - Đơn hàng ' + orderData.orderCode,
        order_code: orderData.orderCode,
        customer_name: orderData.customerName,
        customer_email: orderData.customerEmail,
        amount: orderData.amount.toLocaleString('vi-VN'),
        product_name: orderData.productName,
        payment_time: new Date().toLocaleString('vi-VN')
    };

    try {
        await emailjs.send(
            EMAILJS_CONFIG.serviceId,
            'admin_payment_template', // Create this template in EmailJS
            templateParams
        );
        console.log('Admin notification sent successfully');
    } catch (error) {
        console.error('Error sending admin notification:', error);
        throw error;
    }
};
export const sendCustomerConfirmation = async (orderData) => {
    const templateParams = {
        to_email: orderData.customerEmail,
        to_name: orderData.customerName,
        subject: 'Xác nhận thanh toán thành công',
        order_code: orderData.orderCode,
        product_name: orderData.productName,
        amount: orderData.amount.toLocaleString('vi-VN'),
        access_url: 'https://aimastery.com/lessons', // Your lesson page URL
        support_email: 'support@aimastery.com'
    };

    try {
        await emailjs.send(
            EMAILJS_CONFIG.serviceId,
            'customer_confirmation_template', // Create this template in EmailJS
            templateParams
        );
        console.log('Customer confirmation sent successfully');
    } catch (error) {
        console.error('Error sending customer confirmation:', error);
        throw error;
    }
};
export const sendPaymentNotifications = async (orderData) => {
    try {
        await Promise.all([
            sendAdminPaymentNotification(orderData),
            sendCustomerConfirmation(orderData)
        ]);
        console.log('All payment notifications sent successfully');
    } catch (error) {
        console.error('Error sending payment notifications:', error);
    }
};

/**
 * Send OTP code via email using Vercel serverless function
 * (Cannot call Resend API directly from browser due to CORS)
 * @param {string} toEmail - Recipient email address
 * @param {string} otpCode - 6-digit OTP code
 * @returns {Promise<boolean>} - Success status
 */
export const sendOTPEmail = async (toEmail, otpCode) => {
    try {
        const response = await fetch('/api/send-otp', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email: toEmail,
                otpCode: otpCode
            })
        });

        if (!response.ok) {
            const error = await response.json();
            console.error('Send OTP error:', error);
            return false;
        }

        const data = await response.json();
        return data.success === true;
    } catch (error) {
        console.error('Email send error:', error);
        return false;
    }
};

/**
 * Generate a random 6-digit OTP code
 * @returns {string} - 6-digit OTP code
 */
export const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};
