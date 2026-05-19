import toast from 'react-hot-toast';
const PHP_BACKEND_BASE = process.env.REACT_APP_PHP_API_URL || '/php-backend';
const API_BASE_URL = `${PHP_BACKEND_BASE}/api`;

const apiClient = async (endpoint, options = {}) => {
    const token = localStorage.getItem('locket_jwt_token');
    
    const defaultHeaders = {
        'Content-Type': 'application/json',
    };
    
    if (token) {
        defaultHeaders['Authorization'] = `Bearer ${token}`;
    }

    const config = {
        ...options,
        headers: {
            ...defaultHeaders,
            ...options.headers,
        },
    };

    const formattedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    const finalUrl = `${API_BASE_URL}${formattedEndpoint}`;

    try {
        const response = await fetch(finalUrl, config);
        const responseClone = response.clone();
        
        let data;
        try {
            data = await response.json();
        } catch (jsonErr) {
            try {
                const text = await responseClone.text();
                console.error('Invalid JSON response from API:', text.substring(0, 500));
                throw new Error(`[API-ERROR] Server trả về dữ liệu không phải JSON (Status: ${response.status}). Có thể do sai đường dẫn hoặc lỗi PHP. (URL: ${finalUrl})`);
            } catch (textErr) {
                throw new Error(`[API-ERROR] Không thể đọc phản hồi từ server (Status: ${response.status}). (URL: ${finalUrl})`);
            }
        }
        
        if (!response.ok) {
            if (response.status === 401) {
                localStorage.removeItem('locket_jwt_token');
                window.location.href = '/login';
            }
            throw new Error(data.msg || data.error || 'API Request Failed');
        }
        
        return data;
    } catch (error) {
        console.error('API Error:', error);
        if (error.message.includes('Failed to fetch')) {
            throw new Error(`[FETCH-ERROR] Không thể kết nối tới Server API. (URL: ${finalUrl})`);
        }
        throw error;
    }
};

export default apiClient;
