/* ============================================================
   项目：快手 APP 移动端网站（高级网页设计 I 三级项目）
   作者：24001011030 李汶静
   时间：2026-12-12
   文件：js/login.js  登录页交互（验证码 / 角色入口 / token 保存 / 回跳）
============================================================ */

document.addEventListener('DOMContentLoaded', function () {
  const form = document.getElementById('loginForm');
  const phoneInput = document.getElementById('phone');
  const pwdInput = document.getElementById('pwd');
  const captchaInput = document.getElementById('captcha');
  const phoneErr = document.getElementById('phoneErr');
  const pwdErr = document.getElementById('pwdErr');
  const captchaErr = document.getElementById('captchaErr');
  const captchaImage = document.getElementById('captchaImage');
  const loginBtn = document.getElementById('loginBtn');
  const eyeBtn = document.getElementById('eyeBtn');
  const backBtn = document.getElementById('backBtn');
  const forgotBtn = document.getElementById('forgotBtn');
  const rememberMe = document.getElementById('rememberMe');
  const switchAccount = document.getElementById('switchAccount');

  const PHONE_RE = /^1[3-9]\d{9}$/;
  const PWD_RE = /^[A-Za-z0-9_]{6,20}$/;
  const params = new URLSearchParams(location.search);
  const source = params.get('source') === 'admin' || params.get('redirect') === 'admin.html'
    ? 'admin'
    : 'user';
  const submitText = source === 'admin' ? '登录后台' : '登录';
  let captchaId = '';

  if (source === 'admin') {
    document.querySelector('.li_auth_head h1').textContent = '后台管理员登录';
    loginBtn.textContent = submitText;
  }

  /* 已登录且角色匹配才允许直接回跳；跨端登录时清除原登录态。 */
  const currentUser = liAuth.user();
  if (currentUser) {
    if (currentUser.role === source) {
      location.replace(liResolveRedirect());
      return;
    }
    liAuth.clear();
  }

  /* ---------- 记住账号与密码：自动填充，可切换账号 ---------- */
  const LI_CRED_KEY = 'li_saved_credentials';
  let saved = null;
  try {
    saved = JSON.parse(localStorage.getItem(LI_CRED_KEY) || 'null');
  } catch (e) {
    saved = null;
  }

  function applySavedCredential() {
    if (!saved || !saved.phone) return;
    phoneInput.value = saved.phone;
    if (saved.pwd) pwdInput.value = saved.pwd;
    if (rememberMe) rememberMe.checked = saved.remember !== false;
    if (switchAccount) switchAccount.hidden = false;
  }

  function saveCredential() {
    if (!rememberMe || !rememberMe.checked) {
      localStorage.removeItem(LI_CRED_KEY);
      return;
    }
    localStorage.setItem(LI_CRED_KEY, JSON.stringify({
      phone: phoneInput.value.trim(),
      pwd: pwdInput.value,
      remember: true,
      source: source
    }));
  }

  /* 切换账号：清除已记住的账号密码并清空表单 */
  if (switchAccount) {
    switchAccount.addEventListener('click', function () {
      localStorage.removeItem(LI_CRED_KEY);
      phoneInput.value = '';
      pwdInput.value = '';
      captchaInput.value = '';
      saved = null;
      switchAccount.hidden = true;
      phoneInput.focus();
      liToast('已清除记忆，请输入新账号');
    });
  }

  /* 演示账号一键填入（记忆仍由复选框决定） */
  document.querySelectorAll('.li_auth_fill').forEach(function (btn) {
    btn.addEventListener('click', function () {
      phoneInput.value = btn.dataset.phone;
      pwdInput.value = 'admin123';
      setError(phoneInput, phoneErr, '');
      setError(pwdInput, pwdErr, '');
      liToast('已填入演示账号，请输入验证码');
    });
  });

  applySavedCredential();

  /* 注册成功后带回手机号，自动填入（优先级高于记忆账号） */
  const presetPhone = params.get('phone');
  if (presetPhone && PHONE_RE.test(presetPhone)) {
    phoneInput.value = presetPhone;
    saved = null;
    if (switchAccount) switchAccount.hidden = true;
    setTimeout(function () {
      pwdInput.focus();
    }, 200);
    liToast('注册成功，请输入密码登录');
  }

  /** 解析并校验回跳地址，保留详情页等页面的站内查询参数 */
  function liResolveRedirect() {
    const fallback = source === 'admin' ? 'admin.html' : 'index.html';
    const target = params.get('redirect') || fallback;
    const page = target.split('?')[0];
    const allow = ['index.html', 'admin.html', 'profile.html', 'setting.html',
      'follow.html', 'message.html', 'chat.html', 'detail.html'];
    return allow.indexOf(page) > -1 ? target : fallback;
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

  function validateCaptcha() {
    if (!/^[A-Za-z0-9]{4}$/.test(captchaInput.value.trim())) {
      setError(captchaInput, captchaErr, '请输入 4 位图形验证码');
      return false;
    }
    setError(captchaInput, captchaErr, '');
    return true;
  }

  async function loadCaptcha() {
    captchaId = '';
    captchaInput.value = '';
    captchaImage.textContent = '加载中…';
    try {
      const result = await liApi.captcha();
      if (result.code !== 0) throw new Error(result.message);
      captchaId = result.data.captchaId;
      captchaImage.innerHTML = result.data.svg;
    } catch (err) {
      captchaImage.textContent = '点击重试';
      setError(captchaInput, captchaErr, '验证码加载失败，请点击右侧重试');
    }
  }

  phoneInput.addEventListener('blur', validatePhone);
  pwdInput.addEventListener('blur', validatePwd);
  captchaInput.addEventListener('blur', validateCaptcha);
  phoneInput.addEventListener('input', function () {
    if (phoneErr.textContent) validatePhone();
  });
  pwdInput.addEventListener('input', function () {
    if (pwdErr.textContent) validatePwd();
  });
  captchaInput.addEventListener('input', function () {
    if (captchaErr.textContent) validateCaptcha();
  });
  captchaImage.addEventListener('click', loadCaptcha);

  /* 密码显隐 */
  eyeBtn.addEventListener('click', function () {
    const show = pwdInput.type === 'password';
    pwdInput.type = show ? 'text' : 'password';
    eyeBtn.classList.toggle('li_auth_eye--on', show);
    eyeBtn.setAttribute('aria-label', show ? '隐藏密码' : '显示密码');
  });

  /* 提交登录：手机号、密码、验证码和登录入口全部由后端再次校验 */
  form.addEventListener('submit', async function (event) {
    event.preventDefault();
    if (!validatePhone() || !validatePwd() || !validateCaptcha()) return;

    loginBtn.disabled = true;
    loginBtn.textContent = '登录中…';
    let result;
    try {
      result = await liApi.login(phoneInput.value.trim(), pwdInput.value, {
        source: source,
        captchaId: captchaId,
        captcha: captchaInput.value.trim()
      });
    } catch (err) {
      result = { code: -1, message: '网络异常，请稍后重试' };
    }

    if (result.code === 0) {
      saveCredential();
      liToast('登录成功，正在进入…');
      setTimeout(function () {
        location.replace(liResolveRedirect());
      }, 500);
      return;
    }

    loginBtn.disabled = false;
    loginBtn.textContent = submitText;
    if (result.code === 1003) {
      setError(pwdInput, pwdErr, result.message);
      pwdInput.select();
    } else if (result.code === 1007 || result.code === -1) {
      setError(captchaInput, captchaErr, result.message);
    } else {
      setError(phoneInput, phoneErr, result.message);
    }
    liToast(result.message);
    loadCaptcha();
  });

  /* 返回：优先历史记录，否则回首页 */
  backBtn.addEventListener('click', function () {
    if (history.length > 1) {
      history.back();
    } else {
      location.href = source === 'admin' ? 'admin.html' : 'index.html';
    }
  });

  forgotBtn.addEventListener('click', function () {
    liToast('演示项目暂未开放找回密码，请使用演示账号');
  });

  loadCaptcha();
});
