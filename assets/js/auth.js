/* CHQ Cloud Deploy Guide · auth.js v1.0.0
 * 前端演示口令门：SHA-256 校验，不存明文口令；非生产鉴权，不挡源码读取。
 */
const AUTH_CONFIG = {
  username: 'chq',
  // 口令的 SHA-256 哈希，与 CHQ 门户统一口径；明文口令不入库。
  passwordHash: '3c5114a7e2d87f0e8f5cdf7a1b970fc6f4e30c6ea0ceeb5695ee54b6d24e11df',
  tokenKey: 'chq_cloud_deploy_gate_v1',
  userKey: 'chq_cloud_deploy_user',
  sessionDuration: 24 * 60 * 60 * 1000
};

async function sha256(message) {
  const encoder = new TextEncoder();
  const data = encoder.encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

function generateToken(username) {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2);
  return btoa(`${username}:${timestamp}:${random}`);
}

async function handleLogin(username, password, remember = false) {
  try {
    const inputHash = await sha256(password);
    if (username !== AUTH_CONFIG.username || inputHash !== AUTH_CONFIG.passwordHash) {
      return { success: false, message: '用户名或密码错误' };
    }
    const token = generateToken(username);
    const expiry = remember ? Date.now() + 30 * 24 * 60 * 60 * 1000 : Date.now() + AUTH_CONFIG.sessionDuration;
    const authData = { token, username, expiry, loginAt: new Date().toISOString() };
    localStorage.setItem(AUTH_CONFIG.tokenKey, JSON.stringify(authData));
    localStorage.setItem(AUTH_CONFIG.userKey, username);
    return { success: true, message: '登录成功' };
  } catch (err) {
    console.error('Login error:', err);
    return { success: false, message: '登录发生错误，请重试' };
  }
}

function checkAuth() {
  try {
    const authData = JSON.parse(localStorage.getItem(AUTH_CONFIG.tokenKey));
    if (!authData) return false;
    if (Date.now() > authData.expiry) { logout(); return false; }
    return true;
  } catch { return false; }
}

function logout() {
  localStorage.removeItem(AUTH_CONFIG.tokenKey);
  localStorage.removeItem(AUTH_CONFIG.userKey);
  window.location.href = 'index.html';
}

function getCurrentUser() {
  return localStorage.getItem(AUTH_CONFIG.userKey) || 'Guest';
}

function requireAuth() {
  if (!checkAuth()) { window.location.href = 'index.html'; }
}

window.CHQAuth = { login: handleLogin, logout, checkAuth, getCurrentUser, requireAuth, sha256 };
