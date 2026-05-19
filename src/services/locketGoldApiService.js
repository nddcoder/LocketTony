/**
 * Locket Gold API Service
 * Kết nối với Python Backend (Flask) thay vì PHP
 * URL được cấu hình qua .env hoặc mặc định dùng /api (Nginx reverse proxy)
 */
const VERCEL_API_BASE = 'https://locket-api-bice.vercel.app/api';
const VPS_API_BASE = process.env.REACT_APP_PYTHON_API_URL || '/api';

async function securedFetch(endpoint, payload) {
    const controller = new AbortController();
    const isVercel = endpoint.includes('/resolve') || endpoint.includes('/check');
    const timeoutMs = isVercel ? 10000 : 15000;
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
        let baseUrl = isVercel ? VERCEL_API_BASE : VPS_API_BASE;

        let response;
        if (isVercel) {
            const params = new URLSearchParams(payload).toString();
            response = await fetch(`${baseUrl}${endpoint}?${params}`, { signal: controller.signal });
        } else {
            response = await fetch(`${baseUrl}${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
                signal: controller.signal
            });
        }

        clearTimeout(timeoutId);

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error || errorData.msg || `API error ${response.status}`);
        }

        return response.json();
    } catch (err) {
        clearTimeout(timeoutId);
        if (err.name === 'AbortError') {
            throw new Error('Kết nối tới server quá lâu, vui lòng thử lại');
        }
        throw new Error(`${err.message}`);
    }
}

/**
 * Check if a Locket username exists and get user info
 * Frontend gọi hàm này khi user gõ username (real-time fetch)
 */
export const checkLocketUser = async (username) => {
    try {
        let input = username.trim();
        if (input.includes('locket.cam/')) {
            input = input.split('locket.cam/').pop().split('?')[0].split('#')[0];
        }
        const sanitizedUsername = input.replace('@', '').replace(/[^a-zA-Z0-9._-]/g, '').substring(0, 30);

        if (!sanitizedUsername || sanitizedUsername.length < 2) {
            return { success: false, error: 'Username không hợp lệ' };
        }
        const resolveData = await securedFetch('/resolve', {
            username: sanitizedUsername
        });

        if (!resolveData.success || !resolveData.uid) {
            return {
                success: false,
                error: resolveData.error || 'Không tìm thấy user Locket'
            };
        }
        const checkData = await securedFetch('/check', {
            uid: resolveData.uid
        });

        return {
            success: true,
            username: resolveData.username || sanitizedUsername,
            uid: resolveData.uid,
            name: resolveData.display_name || resolveData.username || sanitizedUsername,
            avatar: resolveData.profile_picture_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(resolveData.username || sanitizedUsername)}&background=f59e0b&color=000&size=120&bold=true&format=svg`,
            goldActive: checkData.active || false,
            goldExpires: checkData.expires_date || null
        };
    } catch (error) {
        console.error('Check Locket user error:', error);
        return { success: false, error: error.message || 'Không thể kết nối đến server' };
    }
};

/**
 * Trigger the upgrade process via Python API
 */
export const upgradeLocketGold = async (username) => {
    try {
        const sanitizedUsername = username.replace(/[^a-zA-Z0-9._-]/g, '').substring(0, 30);

        if (!sanitizedUsername) {
            return { success: false, error: 'Username không hợp lệ' };
        }

        const data = await securedFetch('/upgrade', {
            username: sanitizedUsername
        });

        if (data.success) {
            return {
                success: true,
                ...data
            };
        } else {
            return {
                success: false,
                error: data.error || data.msg || 'Nâng cấp thất bại'
            };
        }
    } catch (error) {
        console.error('Upgrade Locket Gold error:', error);
        return { success: false, error: error.message || 'Không thể kết nối đến server. Vui lòng thử lại.' };
    }
};

export const pollUpgradeStatus = async (clientId) => {
    try {
        const data = await securedFetch('/queue/status', {
            client_id: clientId
        });
        return data;
    } catch (error) {
        console.error('Poll status error:', error);
        return { success: false, error: 'Lỗi kiểm tra trạng thái' };
    }
};

export const handleGoToUpgrade = (username) => {
    window.open(`https://locketonion.shop/upgrade?username=${username}`, '_blank');
};

