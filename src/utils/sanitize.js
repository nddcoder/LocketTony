/**
 * Input sanitization utilities.
 * Follows agent-skills security-and-hardening:
 * - Prevent XSS attacks
 * - Validate and sanitize user inputs
 * - URL validation
 * 
 * These are client-side defenses. Server-side validation (Supabase RLS)
 * is the primary security layer.
 */

/**
 * Sanitize a string by escaping HTML special characters.
 * Prevents XSS when rendering user-provided content.
 */
export const escapeHtml = (str) => {
  if (typeof str !== 'string') return '';
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  };
  return str.replace(/[&<>"']/g, (char) => map[char]);
};

/**
 * Sanitize a Locket username.
 * Only allows alphanumeric, dots, underscores, hyphens.
 */
export const sanitizeUsername = (username) => {
  if (typeof username !== 'string') return '';
  return username
    .trim()
    .toLowerCase()
    .replace(/[^a-zA-Z0-9._-]/g, '')
    .substring(0, 30);
};

/**
 * Extract username from a Locket link or plain username.
 */
export const extractLocketUsername = (input) => {
  if (typeof input !== 'string') return { username: '', link: null };
  
  const trimmed = input.trim();
  const isLink = trimmed.includes('locket.cam/');
  
  if (isLink) {
    const parts = trimmed.split('locket.cam/');
    const rawUsername = parts[parts.length - 1].split(/[?#]/)[0]; // Remove query params
    return {
      username: sanitizeUsername(rawUsername),
      link: trimmed,
    };
  }
  
  return {
    username: sanitizeUsername(trimmed),
    link: null,
  };
};

/**
 * Validate an email address format.
 */
export const isValidEmail = (email) => {
  if (typeof email !== 'string') return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
};

/**
 * Validate a Vietnamese phone number.
 */
export const isValidVietnamesePhone = (phone) => {
  if (typeof phone !== 'string') return false;
  const phoneRegex = /^(0|\+84)(3|5|7|8|9)\d{8}$/;
  return phoneRegex.test(phone.replace(/\s/g, ''));
};

/**
 * Sanitize a URL to prevent javascript: protocol attacks.
 */
export const sanitizeUrl = (url) => {
  if (typeof url !== 'string') return '#';
  const trimmed = url.trim();
  const dangerousProtocols = ['javascript:', 'data:', 'vbscript:'];
  const lowerUrl = trimmed.toLowerCase();
  if (dangerousProtocols.some(p => lowerUrl.startsWith(p))) {
    return '#';
  }
  
  return trimmed;
};

/**
 * Validate and clamp a numeric amount.
 * Ensures the value is a positive number within bounds.
 */
export const validateAmount = (amount, min = 0, max = 100_000_000) => {
  const num = Number(amount);
  if (isNaN(num) || !isFinite(num)) return null;
  if (num < min || num > max) return null;
  return Math.round(num); // VND doesn't use decimals
};

/**
 * Rate limiter for client-side API call throttling.
 * Returns a function that tracks calls and returns whether the call is allowed.
 */
export const createRateLimiter = (maxCalls = 10, windowMs = 60000) => {
  const calls = [];
  
  return () => {
    const now = Date.now();
    while (calls.length > 0 && calls[0] < now - windowMs) {
      calls.shift();
    }
    
    if (calls.length >= maxCalls) {
      return false; // Rate limited
    }
    
    calls.push(now);
    return true; // Allowed
  };
};
