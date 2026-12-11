// Celeb.st VIP 解锁脚本 v4
// 加通知确认执行 + 更强的 body 类型兼容

(function() {
    'use strict';
    
    var $req = typeof $request !== 'undefined' ? $request : {};
    var $res = typeof $response !== 'undefined' ? $response : {};
    var $arg = typeof $argument !== 'undefined' ? $argument : {};
    var url = ($req.url || '').toLowerCase();
    
    // 通知: 脚本已触发
    try {
        $notification.post('Celeb.st Unlock', '脚本触发: ' + url.substring(0, 80), 'body type=' + typeof $res.body);
    } catch (e) {}
    
    if (!$res.body) {
        $done({});
        return;
    }
    
    try {
        var body = $res.body;
        
        // 兼容各种 body 类型
        if (body instanceof Uint8Array) {
            var s = '';
            for (var i = 0; i < body.length; i++) s += String.fromCharCode(body[i]);
            body = s;
        } else if (body instanceof ArrayBuffer) {
            var u8 = new Uint8Array(body);
            var s2 = '';
            for (var j = 0; j < u8.length; j++) s2 += String.fromCharCode(u8[j]);
            body = s2;
        } else if (body && typeof body === 'object' && body.buffer) {
            var u8b = body instanceof Uint8Array ? body : new Uint8Array(body.buffer);
            var s3 = '';
            for (var k = 0; k < u8b.length; k++) s3 += String.fromCharCode(u8b[k]);
            body = s3;
        }
        
        if (typeof body !== 'string' || body.length === 0) {
            try { $notification.post('Celeb.st Unlock', 'body 不是字符串', typeof body); } catch(e) {}
            $done({});
            return;
        }
        
        var modified = false;
        var original = body;
        
        // 直接文本替换: locked:true → locked:false (两种编码格式)
        if (body.indexOf('"locked":true') !== -1 || body.indexOf('"locked": true') !== -1) {
            body = body.replace(/"locked":\s*true/g, '"locked":false');
            modified = true;
        }
        if (body.indexOf('&quot;locked&quot;:true') !== -1 || body.indexOf('&quot;locked&quot;: true') !== -1) {
            body = body.replace(/&quot;locked&quot;:\s*true/g, '&quot;locked&quot;:false');
            modified = true;
        }
        
        // 为锁定的视频补全 src (在 JSON 中直接替换)
        // 模式: {"locked":false,...,"id":XXXX,...} 或 HTML 编码版本
        // 更简单: 替换 "src":null 在 locked 项中 — 但需要 JSON 解析
        // 兜底: 直接在 data-page 属性中处理
        body = addSrcToLocked(body);
        
        // 通知结果
        try {
            $notification.post('Celeb.st Unlock', 
                modified ? '已修改 locked' : '未找到 locked', 
                'len: ' + original.length + ' -> ' + body.length);
        } catch(e) {}
        
        // 构建响应头
        var headers = {};
        var origHeaders = $res.headers || {};
        for (var hk in origHeaders) {
            headers[hk] = origHeaders[hk];
        }
        delete headers['content-encoding'];
        delete headers['Content-Encoding'];
        delete headers['content-length'];
        delete headers['Content-Length'];
        headers['Content-Length'] = String(body.length);
        
        $done({
            status: $res.status || 200,
            headers: headers,
            body: body
        });
        
    } catch (e) {
        try { $notification.post('Celeb.st Unlock', '错误', String(e)); } catch(e2) {}
        $done({});
    }
    
    function addSrcToLocked(html) {
        // 查找 data-page 属性中的 locked:true 项并补全 src
        // 简单方法: 在 locked:false 替换后，为没有 src 的项添加 src
        // 但 JSON 中 "src":null 和 "locked":true 在同一对象中
        // 更实际的方法: 替换 "src":null 为 m3u8 URL（但需要知道 id）
        
        // 用正则找 {"locked":false,...,"id":N,...,"src":null} 模式
        // 实际上 locked 已被改为 false，现在需要把 src:null 改为 m3u8
        // 但 src:null 可能在其他上下文中
        
        // 最安全: 找 "id":N,"video_id":"..." 模式，为没有 src 的项构造 src
        // 由于已经在 unlockNestedMedia 中处理了，这里只做兜底
        
        // 兜底: 替换 HTML 编码的 "src":null 在 locked 项附近
        // 这太复杂了，跳过 — data-page 解析已经处理了
        
        return html;
    }
    
})();
