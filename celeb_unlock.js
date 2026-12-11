// Celeb.st VIP 解锁脚本 v2
// 处理 HTML 页面中 data-page 属性内嵌的媒体数据 + JSON API 响应

(function() {
    'use strict';
    
    const $ = $request;
    const $response = $response;
    const args = $argument || {};
    
    if (!$.url || !$response || !$response.body) return;
    
    try {
        const url = $.url.toLowerCase();
        let body = $response.body;
        
        // 检查是否是 HTML 页面（包含 data-page 属性）
        const isHTML = typeof body === 'string' && body.includes('data-page=');
        const isJSON = typeof body === 'string' && (body.trim().startsWith('{') || body.trim().startsWith('['));
        
        if (isHTML) {
            // 处理 HTML 页面中的 data-page 属性
            body = unlockHTMLPage(body);
        } else if (isJSON) {
            // 处理 JSON API 响应
            body = unlockJSON(body);
        } else {
            $done({});
            return;
        }
        
        // 构建响应头
        const headers = { ...($response.headers || {}) };
        delete headers['content-encoding'];
        delete headers['Content-Encoding'];
        delete headers['content-length'];
        delete headers['Content-Length'];
        headers['Content-Length'] = Buffer.byteLength(body, 'utf8');
        
        $done({
            status: $response.status || 200,
            headers: headers,
            body: body
        });
        
    } catch (e) {
        // 出错时返回原响应
        $done({});
    }
    
    function unlockHTMLPage(html) {
        // 匹配 data-page="{...}" 属性（HTML 编码的 JSON）
        // 格式: data-page="{&quot;component&quot;:&quot;Creator/Media&quot;,&quot;props&quot;:{...}}"
        const dataPageRegex = /data-page="([^"]*)"/g;
        let match;
        let modified = false;
        let result = html;
        
        while ((match = dataPageRegex.exec(html)) !== null) {
            const encodedJSON = match[1];
            if (encodedJSON.includes('media') || encodedJSON.includes('locked')) {
                // 解码 HTML 实体
                const jsonStr = encodedJSON
                    .replace(/&quot;/g, '"')
                    .replace(/&amp;/g, '&')
                    .replace(/&lt;/g, '<')
                    .replace(/&gt;/g, '>')
                    .replace(/&#039;/g, "'");
                
                try {
                    const data = JSON.parse(jsonStr);
                    unlockNestedMedia(data);
                    
                    // 重新编码为 HTML 实体
                    const newJSON = JSON.stringify(data);
                    const newEncoded = newJSON
                        .replace(/&/g, '&amp;')
                        .replace(/"/g, '&quot;')
                        .replace(/</g, '&lt;')
                        .replace(/>/g, '&gt;');
                    
                    result = result.replace(match[0], 'data-page="' + newEncoded + '"');
                    modified = true;
                } catch (e) {
                    // JSON 解析失败，尝试直接替换 locked 字段
                }
            }
        }
        
        // 如果 data-page 处理失败，直接对 HTML 做文本替换
        if (!modified) {
            // 替换 "locked":true 为 "locked":false（JSON 格式）
            result = result.replace(/"locked":\s*true/g, '"locked":false');
            // 替换 &quot;locked&quot;:true（HTML 编码格式）
            result = result.replace(/&quot;locked&quot;:\s*true/g, '&quot;locked&quot;:false');
        }
        
        return result;
    }
    
    function unlockJSON(body) {
        try {
            let data = JSON.parse(body);
            unlockNestedMedia(data);
            return JSON.stringify(data);
        } catch (e) {
            return body;
        }
    }
    
    function unlockNestedMedia(obj) {
        if (!obj || typeof obj !== 'object') return;
        
        for (const key of Object.keys(obj)) {
            const value = obj[key];
            
            if (Array.isArray(value)) {
                // 处理 media 数组
                value.forEach(item => {
                    if (item && typeof item === 'object') {
                        if (item.locked === true) {
                            item.locked = false;
                            // 补全 m3u8 URL
                            if (item.video_id && !item.src) {
                                item.src = 'https://m.yf921a.st/videos/' + item.id + '/video.m3u8';
                            }
                        }
                        // 递归处理嵌套对象
                        unlockNestedMedia(item);
                    }
                });
            } else if (value && typeof value === 'object') {
                unlockNestedMedia(value);
            }
        }
    }
    
})();
