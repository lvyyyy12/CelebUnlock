// Celeb.st 广告拦截脚本
// 匹配: earmuffpostnasalrisotto.com, a.celeb.st 广告端点

(function() {
    'use strict';
    
    const $ = $request;
    const $response = $response;
    
    if (!$.url || !$response) return;
    
    try {
        // 广告/追踪请求直接返回空响应或 204
        const url = $.url.toLowerCase();
        
        if (url.includes('earmuffpostnasalrisotto.com') || 
            url.includes('a.celeb.st/api/spots') ||
            url.includes('a.celeb.st/api/click') ||
            url.includes('a.celeb.st/api/users') ||
            url.includes('a.celeb.st/api/items') ||
            url.includes('a.celeb.st/api/v2/items')) {
            
            // 返回空响应阻止广告加载
            $done({
                status: 204,
                headers: {
                    'Content-Type': 'text/plain',
                    'Cache-Control': 'no-cache'
                },
                body: ''
            });
            return;
        }
        
        $done({});
    } catch (e) {
        $done({});
    }
})();
