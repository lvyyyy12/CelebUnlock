// Celeb.st VIP 解锁脚本
// 解锁被锁定的视频内容，移除 locked: true 限制

(function() {
    'use strict';
    
    const $ = $request;
    const $response = $response;
    const args = $argument || {};
    
    if (!$.url || !$response || !$response.body) return;
    
    try {
        const url = $.url.toLowerCase();
        let body = $response.body;
        
        // 处理 gzip 压缩
        const contentEncoding = $response.headers?.['content-encoding'] || $response.headers?.['Content-Encoding'] || '';
        if (contentEncoding.includes('gzip')) {
            // Loon 会自动解压，但以防万一
            try {
                const gzip = require('gzip');
                body = gzip.decompress(body);
            } catch (e) {
                // 忽略解压错误
            }
        }
        
        // 解析 JSON
        let data;
        try {
            data = JSON.parse(body);
        } catch (e) {
            // 非 JSON 响应，跳过
            $done({});
            return;
        }
        
        const action = args.action || 'unlock';
        
        if (action === 'unlock' && url.includes('/api/v1/creator/') && url.includes('/media')) {
            // 解锁创作者媒体列表 API
            data = unlockMediaList(data);
        } else if (action === 'unlock_page' && url.includes('/creator/') && url.includes('/videos')) {
            // 解锁视频页面嵌入的数据
            data = unlockVideoPage(data);
        }
        
        // 重新编码
        const newBody = JSON.stringify(data);
        
        $done({
            status: $response.status,
            headers: {
                ...$response.headers,
                'Content-Encoding': 'identity',
                'Content-Length': Buffer.byteLength(newBody, 'utf8')
            },
            body: newBody
        });
        
    } catch (e) {
        // 出错时返回原响应
        $done({});
    }
    
    function unlockMediaList(data) {
        // 处理分页响应格式: { media: [...], pages: N, currentPage: N, ... }
        // 或直接数组格式
        let mediaArray = [];
        let isPaginated = false;
        
        if (Array.isArray(data)) {
            mediaArray = data;
        } else if (data && Array.isArray(data.media)) {
            mediaArray = data.media;
            isPaginated = true;
        } else if (data && Array.isArray(data.data)) {
            mediaArray = data.data;
            isPaginated = true;
        }
        
        if (mediaArray.length > 0) {
            mediaArray.forEach(item => {
                if (item && typeof item === 'object') {
                    // 解锁视频
                    if (item.locked === true) {
                        item.locked = false;
                        // 如果有 video_id 但没有 src，尝试构造 m3u8 URL
                        if (item.video_id && !item.src) {
                            item.src = `https://m.yf921a.st/videos/${item.id}/video.m3u8`;
                        }
                    }
                    // 解锁图片（如果有类似字段）
                    if (item.image_locked === true) {
                        item.image_locked = false;
                    }
                    // 移除 preview 限制
                    if (item.preview && item.preview.seconds) {
                        item.preview.seconds = item.duration || item.preview.seconds;
                    }
                }
            });
            
            if (isPaginated) {
                data.media = mediaArray;
                if (data.data) data.data = mediaArray;
            } else {
                data = mediaArray;
            }
        }
        
        return data;
    }
    
    function unlockVideoPage(data) {
        // 视频页面通常返回 HTML，但可能包含内嵌 JSON 数据
        // 如果是 JSON 格式的页面数据
        if (typeof data === 'object' && data !== null) {
            // 递归解锁所有嵌套的 media 数组
            unlockNestedMedia(data);
        }
        return data;
    }
    
    function unlockNestedMedia(obj) {
        if (!obj || typeof obj !== 'object') return;
        
        for (const key of Object.keys(obj)) {
            const value = obj[key];
            if (Array.isArray(value)) {
                value.forEach(item => {
                    if (item && typeof item === 'object' && item.locked === true) {
                        item.locked = false;
                        if (item.video_id && !item.src) {
                            item.src = `https://m.yf921a.st/videos/${item.id}/video.m3u8`;
                        }
                    }
                });
            } else if (value && typeof value === 'object') {
                unlockNestedMedia(value);
            }
        }
    }
    
})();
