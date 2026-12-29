// src/utils/dateTime.js

/**
 * Parse định dạng thời gian "15:41:39 13/10/2025" thành Date object
 * @param {string} timeString - Định dạng "HH:mm:ss dd/MM/yyyy"
 * @returns {Date|null}
 */
const parseCustomTimeFormat = (timeString) => {
    if (!timeString) return null;
    
    // Nếu đã là Date object
    if (timeString instanceof Date) {
        return isNaN(timeString.getTime()) ? null : timeString;
    }
    
    // Thử parse với định dạng từ backend: "15:41:39 13/10/2025"
    const match = timeString.match(/^(\d{2}):(\d{2}):(\d{2}) (\d{2})\/(\d{2})\/(\d{4})$/);
    if (match) {
        const [, hours, minutes, seconds, day, month, year] = match;
        // Tạo Date object (month - 1 vì JavaScript month bắt đầu từ 0)
        const date = new Date(
            parseInt(year),
            parseInt(month) - 1,
            parseInt(day),
            parseInt(hours),
            parseInt(minutes),
            parseInt(seconds)
        );
        return isNaN(date.getTime()) ? null : date;
    }
    
    // Thử parse với các định dạng khác
    let date = new Date(timeString);
    return isNaN(date.getTime()) ? null : date;
};

/**
 * Chuyển đổi time sang múi giờ Việt Nam (UTC+7)
 * @param {string|Date} time - Thời gian
 * @param {string} format - Định dạng trả về ('full', 'time', 'date', 'datetime')
 * @returns {string}
 */
export const formatVietnamTime = (time, format = 'full') => {
    const date = parseCustomTimeFormat(time);
    
    if (!date) {
        console.warn('Invalid date format:', time);
        return '--:-- --/--/----';
    }
    
    // Format theo múi giờ Việt Nam
    try {
        switch (format) {
            case 'time':
                return date.toLocaleTimeString('vi-VN', {
                    hour: '2-digit',
                    minute: '2-digit',
                    timeZone: 'Asia/Ho_Chi_Minh'
                });
                
            case 'date':
                return date.toLocaleDateString('vi-VN', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    timeZone: 'Asia/Ho_Chi_Minh'
                });
                
            case 'datetime':
                return date.toLocaleString('vi-VN', {
                    hour: '2-digit',
                    minute: '2-digit',
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    timeZone: 'Asia/Ho_Chi_Minh'
                }).replace(',', '');
                
            case 'full':
            default:
                // Định dạng: 15:41:39 13/10/2025
                return date.toLocaleString('vi-VN', {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    timeZone: 'Asia/Ho_Chi_Minh'
                }).replace(',', '');
        }
    } catch (error) {
        console.error('Error formatting time:', error);
        return '--:-- --/--/----';
    }
};

/**
 * Hiển thị thời gian tương đối (ví dụ: "5 phút trước")
 * @param {string|Date} date 
 * @returns {string}
 */
export const getRelativeTime = (date) => {
    const parsedDate = parseCustomTimeFormat(date);
    
    if (!parsedDate) {
        return 'Vừa xong';
    }
    
    const now = new Date();
    const diffInSeconds = Math.floor((now - parsedDate) / 1000);
    
    if (diffInSeconds < 60) return 'Vừa xong';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} phút trước`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} giờ trước`;
    if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)} ngày trước`;
    
    return formatVietnamTime(parsedDate, 'datetime');
};

// Export mặc định
export default {
    formatVietnamTime,
    getRelativeTime
};