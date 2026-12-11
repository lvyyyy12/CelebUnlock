// Celeb.st Cookie 设置脚本
// 设置 celeb_account=1 cookie 模拟 VIP 登录状态

(function() {
    'use strict';
    
    const $ = $request;
    const args = $argument || {};
    
    if (!$.url || args.action !== 'set_cookie') return;
    
    try {
        const url = $.url.toLowerCase();
        
        // 只处理 celeb.st 域名
        if (!url.includes('celeb.st')) {
            $done({});
            return;
        }
        
        // 获取现有 Cookie 头
        const headers = $.headers || {};
        let cookieHeader = headers.Cookie || headers.cookie || '';
        
        // 检查是否已有 celeb_account cookie
        const hasAccountCookie = /celeb_account\s*=\s*1/i.test(cookieHeader);
        
        if (!hasAccountCookie) {
            // 添加 VIP 账号 cookie
            const newCookie = cookieHeader 
                ? `${cookieHeader}; celeb_account=1`
                : 'celeb_account=1';
            
            $done({
                headers: {
                    ...headers,
                    Cookie: newCookie
                }
            });
        } else {
            $done({});
        }
        
    } catch (e) {
        $done({});
    }
})();
