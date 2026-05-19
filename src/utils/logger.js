/**
 * Centralized logging utility.
 * Follows superpowers systematic-debugging:
 * - Categorized log levels
 * - Structured error context
 * - User-friendly error message mapping
 * - Production-safe (no sensitive data in logs)
 */

const LOG_LEVELS = {
  DEBUG: 0,
  INFO: 1,
  WARN: 2,
  ERROR: 3,
};
const MIN_LEVEL = process.env.NODE_ENV === 'production' ? LOG_LEVELS.WARN : LOG_LEVELS.DEBUG;

/**
 * Error categories for systematic debugging.
 */
export const ErrorCategory = {
  NETWORK: 'NETWORK',
  AUTH: 'AUTH',
  PAYMENT: 'PAYMENT',
  UPGRADE: 'UPGRADE',
  VALIDATION: 'VALIDATION',
  RENDER: 'RENDER',
  UNKNOWN: 'UNKNOWN',
};

/**
 * User-friendly error messages mapped from technical errors.
 * Follows UI UX Pro Max UX guidelines: never show raw errors to users.
 */
const USER_MESSAGES = {
  [ErrorCategory.NETWORK]: 'Lỗi kết nối mạng. Vui lòng kiểm tra internet và thử lại.',
  [ErrorCategory.AUTH]: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
  [ErrorCategory.PAYMENT]: 'Có lỗi xảy ra trong quá trình thanh toán. Vui lòng thử lại.',
  [ErrorCategory.UPGRADE]: 'Lỗi nâng cấp Locket. Vui lòng thử lại sau.',
  [ErrorCategory.VALIDATION]: 'Thông tin không hợp lệ. Vui lòng kiểm tra lại.',
  [ErrorCategory.RENDER]: 'Có lỗi hiển thị. Vui lòng tải lại trang.',
  [ErrorCategory.UNKNOWN]: 'Có lỗi xảy ra. Vui lòng thử lại.',
  INSUFFICIENT_BALANCE: 'Số dư không đủ. Vui lòng nạp thêm tiền.',
  DUPLICATE_USERNAME: 'Đơn hàng này đã được đăng ký username rồi!',
  USER_NOT_FOUND: 'Không tìm thấy người dùng Locket này.',
  RATE_LIMITED: 'Bạn thao tác quá nhanh. Vui lòng chờ một chút.',
};

/**
 * Get user-friendly message for an error.
 */
export const getUserMessage = (error, category = ErrorCategory.UNKNOWN) => {
  if (typeof error === 'string') {
    return USER_MESSAGES[error] || USER_MESSAGES[category];
  }
  
  const message = error?.message || '';
  if (message.includes('INSUFFICIENT_BALANCE')) return USER_MESSAGES.INSUFFICIENT_BALANCE;
  if (message.includes('23505')) return USER_MESSAGES.DUPLICATE_USERNAME;
  if (message.includes('fetch') || message.includes('network')) return USER_MESSAGES[ErrorCategory.NETWORK];
  if (message.includes('auth') || message.includes('token')) return USER_MESSAGES[ErrorCategory.AUTH];
  
  return USER_MESSAGES[category];
};

/**
 * Structured log entry.
 */
const createLogEntry = (level, category, message, data) => ({
  timestamp: new Date().toISOString(),
  level,
  category,
  message,
  ...(data && { data }),
});

/**
 * Logger instance.
 */
const logger = {
  debug: (category, message, data) => {
    if (MIN_LEVEL <= LOG_LEVELS.DEBUG) {
      console.debug(`[${category}]`, message, data || '');
    }
  },

  info: (category, message, data) => {
    if (MIN_LEVEL <= LOG_LEVELS.INFO) {
      console.info(`[${category}]`, message, data || '');
    }
  },

  warn: (category, message, data) => {
    if (MIN_LEVEL <= LOG_LEVELS.WARN) {
      console.warn(`[${category}]`, message, data || '');
    }
  },

  error: (category, message, error) => {
    if (MIN_LEVEL <= LOG_LEVELS.ERROR) {
      const entry = createLogEntry('ERROR', category, message, {
        errorMessage: error?.message,
        stack: process.env.NODE_ENV === 'development' ? error?.stack : undefined,
      });
      console.error(`[${category}]`, message, entry);
    }
  },

  /**
   * Log and return a user-friendly message.
   * Combines logging + user message in one call.
   */
  logAndGetMessage: (category, technicalMessage, error) => {
    logger.error(category, technicalMessage, error);
    return getUserMessage(error, category);
  },
};

export default logger;
