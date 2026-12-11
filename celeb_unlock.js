// Celeb.st VIP 解锁脚本 v3
// 修复: binary-body-mode 下 body 是 Uint8Array 需要先解码

(function() {
    'use strict';
    
    const $ = $request;
    const $response = $response;
    const args = $argument || {};
    
    if (!$.url || !$response || !$response.body) return;
    
    try {
        let body = $response.body;
        
        // 关键修复: binary-body-mode=true 时 body 是 Uint8Array/ArrayBuffer
        if (body instanceof Uint8Array || body instanceof ArrayBuffer || (body && typeof body === 'object' && body.buffer)) {
            body = String.fromCharCode.apply(null, body instanceof Uint8Array ? body : new Uint8Array(body));
        }
        
        if (typeof body !== 'string' || body.length === 0) {
            $done({});
            return;
        }
        
        const isHTML = body.includes('data-page=') || body.includes('<!DOCTYPE') || body.includes('<html');
        const isJSON = body.trim().startsWith('{') || body.trim().startsWith('[');
        
        if (isHTML) {
            body = unlockHTMLPage(body);
        } else if (isJSON) {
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
        $done({});
    }
    
    function unlockHTMLPage(html) {
        let result = html;
        let modified = false;
        
        // 方法1: 处理 data-page 属性
        const dataPageRegex = /data-page="([^"]*)"/g;
        let match;
        while ((match = dataPageRegex.exec(html)) !== null) {
            const encodedJSON = match[1];
            if (encodedJSON.includes('media') || encodedJSON.includes('locked') || encodedJSON.includes('Videos')) {
                const jsonStr = decodeHTMLEntities(encodedJSON);
                try {
                    const data = JSON.parse(jsonStr);
                    unlockNestedMedia(data);
                    const newJSON = JSON.stringify(data);
                    const newEncoded = encodeHTMLEntities(newJSON);
                    result = result.replace(match[0], 'data-page="' + newEncoded + '"');
                    modified = true;
                } catch (e) {}
            }
        }
        
        // 方法2: 兜底 - 直接文本替换 locked:true → locked:false
        if (!modified) {
            result = result.replace(/"locked":\s*true/g, '"locked":false');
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
    
    function decodeHTMLEntities(str) {
        return str
            .replace(/&quot;/g, '"')
            .replace(/&amp;/g, '&')
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/&#039;/g, "'")
            .replace(/&#39;/g, "'");
    }
    
    function encodeHTMLEntities(str) {
        return str
            .replace(/&/g, '&amp;')
            .replace(/"/g, '&quot;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
    }
    
    function unlockNestedMedia(obj) {
        if (!obj || typeof obj !== 'object') return;
        
        for (const key of Object.keys(obj)) {
            const value = obj[key];
            
            if (Array.isArray(value)) {
                value.forEach(item => {
                    if (item && typeof item === 'object') {
                        if (item.locked === true) {
                            item.locked = false;
                            if (!item.src && item.id) {
                                item.src = 'https://m.yf921a.st/videos/' + item.id + '/video.m3u8';
                            }
                        }
                        unlockNestedMedia(item);
                    }
                });
            } else if (value && typeof value === 'object') {
                unlockNestedMedia(value);
            }
        }
    }
    
})();
