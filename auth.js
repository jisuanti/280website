/* ============================================================
 * auth.js —— 280班网站 · 密码安全工具
 * 使用浏览器内置 Web Crypto API 对用户密码做 SHA-256 + 随机盐 哈希。
 * 存储格式：sha256$<32位十六进制盐>$<64位十六进制哈希>
 * 兼容旧版明文密码：登录成功后会自动把明文升级为哈希。
 * ============================================================ */
const PWD_SCHEME = 'sha256';

function pwdCryptoAvailable(){
    return !!(window.crypto && window.crypto.subtle && window.crypto.getRandomValues);
}

function _randomSalt(){
    const bytes = new Uint8Array(16);
    window.crypto.getRandomValues(bytes);
    return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
}

async function sha256Hex(text){
    const data = new TextEncoder().encode(text);
    const digest = await window.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('');
}

/* 生成加盐哈希，返回值可直接存库 */
async function hashPassword(password){
    if(!pwdCryptoAvailable()) throw new Error('当前环境不支持密码加密，请使用 https 打开本站');
    const salt = _randomSalt();
    const hash = await sha256Hex(salt + ':' + password);
    return PWD_SCHEME + '$' + salt + '$' + hash;
}

function isHashedPassword(stored){
    return typeof stored === 'string' && stored.indexOf(PWD_SCHEME + '$') === 0;
}

/* 校验密码，返回 { ok, needsUpgrade } */
async function verifyPassword(input, stored){
    if(isHashedPassword(stored)){
        const parts = stored.split('$');
        if(parts.length !== 3) return { ok: false, needsUpgrade: false };
        if(!pwdCryptoAvailable()) return { ok: false, needsUpgrade: false };
        const hash = await sha256Hex(parts[1] + ':' + input);
        let diff = hash.length ^ parts[2].length;
        for(let i = 0; i < hash.length && i < parts[2].length; i++){
            diff |= hash.charCodeAt(i) ^ parts[2].charCodeAt(i);
        }
        return { ok: diff === 0, needsUpgrade: false };
    }
    const ok = stored === input; // 旧版明文密码
    return { ok: ok, needsUpgrade: ok };
}