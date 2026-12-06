/* ============================================================
   项目：快手 APP 移动端网站（高级网页设计 I 三级项目）
   作者：24001011030 李汶静
   时间：2026-12-06
   文件：js/login.js  登录页交互（表单校验 / 密码显隐 / token 保存 / 回跳）
============================================================ */

document.addEventListener('DOMContentLoaded', function () {
  const form = document.getElementById('loginForm');
  const phoneInput = document.getElementById('phone');
  const pwdInput = document.getElementById('pwd');
  const phoneErr = document.getElementById('phoneErr');
  const pwdErr = document.getElementById('pwdErr');
  const loginBtn = document.getElementById('loginBtn');
  const eyeBtn = document.getElementById('eyeBtn');
  const backBtn = document.getElementById('backBtn');
  const forgotBtn = document.getElementById('forgotBtn');

  const PHONE_RE = /^1[3-9]\d{9}$/;
  const PWD_RE = /^[A-Za-z0-9_]{6,20}$/;

  /* 已登录则直接进入目标页 */
  if (liAuth.user()) {
    location.replace(liResolveRedirect());
    return;
  }

  /* 注册成功后带回手机号，自动填入 */
  const presetPhone = new URLSearchParams(location.search).get('phone');
  if (presetPhone && PHONE_RE.test(presetPhone)) {
    phoneInput.value = presetPhone;
    setTimeout(function () {
      pwdInput.focus();
    }, 200);
    liToast('注册成功，请输入密码登录');
  }

  /** 解析并校验回跳地址，避免跳到站外 */
  function liResolveRedirect() {
    const params = new URLSearchParams(location.search);
    const target = params.get('redirect') || 'index.html';
    const allow = ['index.html', 'admin.html', 'profile.html', 'setting.html'];
    return allow.indexOf(target) > -1 ? target : 'index.html';
  }

  function setError(input, target, message) {
    target.textContent = message || '';
    input.classList.toggle('li_auth_field--err', Boolean(message));
  }

  function validatePhone() {
    const value = phoneInput.value.trim();
    if (!value) {
      setError(phoneInput, phoneErr, '请输入手机号');
      return false;
    }
    if (!PHONE_RE.test(value)) {
      setError(phoneInput, phoneErr, '手机号格式不正确');
      return false;
    }
    setError(phoneInput, phoneErr, '');
    return true;
  }

  function validatePwd() {
    const value = pwdInput.value;
    if (!value) {
      setError(pwdInput, pwdErr, '请输入密码');
      return false;
    }
    if (!PWD_RE.test(value)) {
      setError(pwdInput, pwdErr, '密码为 6-20 位字母、数字或下划线');
      return false;
    }
    setError(pwdInput, pwdErr, '');
    return true;
  }

  phoneInput.addEventListener('blur', validatePhone);
  pwdInput.addEventListener('blur', validatePwd);
  phoneInput.addEventListener('input', function () {
    if (phoneErr.textContent) validatePhone();
  });
  pwdInput.addEventListener('input', function () {
    if (pwdErr.textContent) validatePwd();
  });

  /* 密码显隐 */
  eyeBtn.addEventListener('click', function () {
    const show = pwdInput.type === 'password';
    pwdInput.type = show ? 'text' : 'password';
    eyeBtn.classList.toggle('li_auth_eye--on', show);
    eyeBtn.setAttribute('aria-label', show ? '隐藏密码' : '显示密码');
  });

  /* 提交登录 */
  form.addEventListener('submit', async function (event) {
    event.preventDefault();
    if (!validatePhone() || !validatePwd()) return;

    loginBtn.disabled = true;
    loginBtn.textContent = '登录中…';

    const result = await liApi.login(phoneInput.value.trim(), pwdInput.value);

    if (result.code === 0) {
      liToast('登录成功，正在进入…');
      setTimeout(function () {
        location.replace(liResolveRedirect());
      }, 500);
      return;
    }

    loginBtn.disabled = false;
    loginBtn.textContent = '登录';
    if (result.code === 1003) {
      setError(pwdInput, pwdErr, result.message);
      pwdInput.select();
    } else {
      setError(phoneInput, phoneErr, result.message);
    }
    liToast(result.message);
  });

  /* 返回：优先历史记录，否则回首页 */
  backBtn.addEventListener('click', function () {
    if (history.length > 1) {
      history.back();
    } else {
      location.href = 'index.html';
    }
  });

  forgotBtn.addEventListener('click', function () {
    liToast('演示项目暂未开放找回密码，请使用演示账号');
  });
});
