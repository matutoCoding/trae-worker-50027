const Utils = {
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    formatNumber(num, decimals = 0) {
        return Number(num).toFixed(decimals);
    },

    clamp(value, min, max) {
        return Math.min(Math.max(value, min), max);
    },

    randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    },

    isChinese(char) {
        const code = char.charCodeAt(0);
        return code >= 0x4e00 && code <= 0x9fa5;
    },

    countChars(text) {
        return text.replace(/\s+/g, '').length;
    },

    getRiskColor(level) {
        const colors = {
            high: '#e74c3c',
            medium: '#f39c12',
            low: '#27ae60'
        };
        return colors[level] || '#999';
    },

    getRiskText(level) {
        const texts = {
            high: '高风险',
            medium: '中风险',
            low: '低风险'
        };
        return texts[level] || '未知';
    },

    getStatusText(status) {
        const statusMap = {
            pending: '待开始',
            writing: '写样中',
            mounting: '上版中',
            carving: '刻字中',
            proofing: '校样中',
            done: '已完成'
        };
        return statusMap[status] || status;
    },

    getCategoryText(category) {
        const categoryMap = {
            classic: '经典版式',
            sutra: '佛经版式',
            novel: '小说版式',
            official: '官刻版式'
        };
        return categoryMap[category] || category;
    },

    downloadJSON(data, filename) {
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    },

    readFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = (e) => reject(e);
            reader.readAsText(file);
        });
    },

    generateId(prefix = 'id') {
        return prefix + '-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
    },

    lerp(a, b, t) {
        return a + (b - a) * t;
    }
};
