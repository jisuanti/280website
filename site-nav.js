/* ===== 全站统一底部玻璃导航 ===== */
(function(){
    'use strict';
    const SUPABASE_URL = 'https://gbktpjnitqpwomcprrol.supabase.co';
    const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imdia3Rwam5pdHFwd29tY3Bycm9sIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM0MTk2NDIsImV4cCI6MjA5ODk5NTY0Mn0.TIp9NAdDRZrI16Jq_no7Ga9EpX7ooc6b5Ck7r-sNqww';
    const MODULES = [
        { id: 'book', name: '历史书', icon: '📖' },
        { id: 'notice', name: '公告栏', icon: '📋' },
        { id: 'novel', name: '小说', icon: '📖' },
        { id: 'submit', name: '创作投稿', icon: '✍️' },
        { id: 'discuss', name: '讨论', icon: '💬' },
        { id: 'share', name: '日常分享', icon: '📸' },
        { id: 'activate', name: '激活数字', icon: '🔢' }
    ];
    const HEADERS = {
        'apikey': SUPABASE_KEY,
        'Authorization': `Bearer ${SUPABASE_KEY}`
    };
    let user = null;
    let activeId = null;

    function escapeHtml(str){
        if(str === null || str === undefined) return '';
        return String(str)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#039;');
    }
    function readUser(){
        try{
            const raw = localStorage.getItem('userInfo');
            return raw ? JSON.parse(raw) : null;
        }catch(e){ return null; }
    }
    function initialOf(u){
        const name = u && u.nickname ? String(u.nickname).trim() : '我';
        return escapeHtml(name.slice(0, 1) || '我');
    }
    function avatarMarkup(u){
        const src = u && u.avatar ? String(u.avatar).trim() : '';
        if(!src) return `<span class="avatar-fallback">${initialOf(u)}</span>`;
        return `<img src="${escapeHtml(src)}" alt="头像" onerror="this.style.display='none';var f=this.nextElementSibling;if(f)f.style.display='flex';"><span class="avatar-fallback" style="display:none">${initialOf(u)}</span>`;
    }
    // 全局头像加载兜底：外链头像失效（403/防盗链/过期）时自动替换为占位，避免裂图
    document.addEventListener('error', function(e){
        const img = e.target;
        if(!img || img.tagName !== 'IMG') return;
        if(img.getAttribute('onerror')) return; // 已有自定义兜底，交给原处理（如导航栏首字母）
        const own = String(img.className || '');
        const parentCls = String((img.parentElement && img.parentElement.className) || '');
        if(!/avatar/i.test(own) && !/avatar/i.test(parentCls)) return;
        if(img.dataset.avatarGuarded) return;
        img.dataset.avatarGuarded = '1';
        try{
            const fb = document.createElement('span');
            fb.className = own;
            fb.textContent = '👤';
            fb.style.display = 'inline-flex';
            fb.style.alignItems = 'center';
            fb.style.justifyContent = 'center';
            img.replaceWith(fb);
        }catch(err){ img.style.display = 'none'; }
    }, true);
    function personSvg(){
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-3.3 3.1-5.5 7-5.5s7 2.2 7 5.5"/></svg>`;
    }
    function currentName(){
        const active = MODULES.find(m => m.id === activeId);
        return active ? active.name : (window.SITE_NAV_PAGE || '280班');
    }
    function render(){
        const nav = document.getElementById('mainNav');
        if(!nav) return;
        nav.innerHTML = MODULES.map(m => `
            <button class="dock-nav-item ${activeId === m.id ? 'active' : ''}" data-module="${m.id}">
                <span class="dock-nav-icon">${m.icon}</span>
                <span class="dock-nav-name">${escapeHtml(m.name)}</span>
                <span class="dock-nav-arrow">›</span>
            </button>
        `).join('');
        nav.querySelectorAll('[data-module]').forEach(btn => {
            btn.addEventListener('click', () => go(btn.getAttribute('data-module')));
        });
        const currentEl = document.getElementById('dockCurrent');
        if(currentEl) currentEl.textContent = currentName();
    }
    function renderUser(){
        const dockAvatar = document.getElementById('dockAvatar');
        const userBar = document.getElementById('userBar');
        if(dockAvatar) dockAvatar.innerHTML = user ? avatarMarkup(user) : personSvg();
        if(!userBar) return;
        if(!user){
            userBar.innerHTML = `<a href="login.html">登录</a><a href="register.html">注册</a><a href="userlist.html">用户列表</a>`;
            return;
        }
        userBar.innerHTML = `
            <a href="profile.html">${avatarMarkup(user)}<span>${escapeHtml(user.nickname || '用户')}</span></a>
            <a href="profile.html">个人主页</a>
            <a href="userlist.html">用户列表</a>
            <a href="javascript:void(0)" data-logout>退出</a>
        `;
        const logoutEl = userBar.querySelector('[data-logout]');
        if(logoutEl) logoutEl.addEventListener('click', logout);
    }
    function toggle(){ document.getElementById('dock').classList.toggle('open'); }
    function close(){ document.getElementById('dock').classList.remove('open'); }
    function go(id){
        close();
        if(typeof window.indexOpenModule === 'function'){
            window.indexOpenModule(id);
        }else{
            location.href = 'index.html?module=' + encodeURIComponent(id);
        }
    }
    function setActive(id){
        activeId = id || null;
        render();
    }
    function setUser(u){
        user = u || null;
        renderUser();
    }
    async function syncUser(){
        if(!user) return null;
        try{
            // 被封禁的账号：立即清除登录态并提示
            try{
                const cfgRes = await fetch(`${SUPABASE_URL}/rest/v1/submissions?status=eq.admin_config&select=content&limit=1`, { headers: HEADERS, signal: AbortSignal.timeout(8000) });
                if(cfgRes.ok){
                    const cfgRows = await cfgRes.json();
                    if(Array.isArray(cfgRows) && cfgRows[0]){
                        const cfg = JSON.parse(cfgRows[0].content);
                        if(Array.isArray(cfg.banned) && cfg.banned.some(x => String(x) === String(user.id))){
                            localStorage.removeItem('userInfo');
                            user = null;
                            renderUser();
                            alert('你的账号已被封禁');
                            location.href = 'index.html';
                            return null;
                        }
                    }
                }
            }catch(e){}
            const res = await fetch(`${SUPABASE_URL}/rest/v1/users?id=eq.${encodeURIComponent(user.id)}&select=id,nickname,avatar`, { headers: HEADERS });
            if(!res.ok) return user;
            const rows = await res.json();
            if(Array.isArray(rows) && rows[0]){
                const u = rows[0];
                const next = Object.assign({}, user, {
                    nickname: u.nickname || user.nickname,
                    avatar: u.avatar || ''
                });
                localStorage.setItem('userInfo', JSON.stringify(next));
                user = next;
                renderUser();
            }
        }catch(e){}
        return user;
    }
    async function onlineList(){
        try{
            const res = await fetch(`${SUPABASE_URL}/rest/v1/online_users`, { headers: HEADERS });
            if(!res.ok) return [];
            const list = await res.json();
            const now = Date.now();
            return Array.isArray(list)
                ? list.filter(u => now - new Date(u.last_active).getTime() < 90000)
                : [];
        }catch(e){ return []; }
    }
    async function refreshOnline(){
        const active = await onlineList();
        const el = document.getElementById('onlineCount');
        if(el) el.textContent = active.length;
    }
    async function showOnline(){
        const active = await onlineList();
        alert(active.length ? '当前在线：\n' + active.map(u => u.nickname).join('\n') : '暂无在线用户');
    }
    function logout(){
        localStorage.removeItem('userInfo');
        user = null;
        location.href = 'index.html';
    }
    function inject(){
        if(document.getElementById('dock')) return;
        const dock = document.createElement('nav');
        dock.className = 'dock';
        dock.id = 'dock';
        dock.innerHTML = `
            <div class="dock-panel">
                <div class="dock-panel-head">
                    <span class="dock-title">280班</span>
                    <span class="dock-online" id="dockOnline">
                        <span class="online-dot"></span>
                        <span id="onlineCount">-</span> 人在线
                    </span>
                </div>
                <div class="dock-nav" id="mainNav"></div>
                <div class="dock-foot">
                    <div class="user-bar" id="userBar"></div>
                    <a href="admin.html" class="admin-link">管理</a>
                </div>
            </div>
            <div class="dock-bar">
                <button class="dock-toggle" id="dockToggle" aria-label="展开导航">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 14l6-6 6 6"/></svg>
                </button>
                <div class="dock-current">
                    <small>当前板块</small>
                    <span id="dockCurrent">280班</span>
                </div>
                <div class="dock-user" id="dockAvatar" aria-label="用户"></div>
            </div>
        `;
        document.body.appendChild(dock);
        document.body.classList.add('has-dock');
        document.getElementById('dockToggle').addEventListener('click', toggle);
        dock.querySelector('.dock-current').addEventListener('click', toggle);
        document.getElementById('dockAvatar').addEventListener('click', toggle);
        document.getElementById('dockOnline').addEventListener('click', showOnline);
        document.addEventListener('click', e => {
            if(!e.target.closest('#dock')) close();
        });
        document.addEventListener('keydown', e => {
            if(e.key === 'Escape') close();
        });
    }
    function init(){
        inject();
        user = readUser();
        render();
        renderUser();
        if(user) syncUser();
        if(!document.getElementById('moduleContent')){
            refreshOnline();
            setInterval(refreshOnline, 60000);
        }
    }
    window.SiteNav = {
        toggle, close, go, setActive, setUser, syncUser,
        refreshOnline,
        getUser(){ return user; },
        logout
    };
    if(document.readyState === 'loading'){
        document.addEventListener('DOMContentLoaded', init);
    }else{
        init();
    }
})();
