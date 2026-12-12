/* ============================================================
   项目：快手 APP 移动端网站（高级网页设计 I 三级项目）
   作者：24001011030 李汶静
   时间：2026-12-12
   文件：js/register.js  注册页交互（表单校验 / 密码强度 / 图形验证码）
============================================================ */

document.addEventListener('DOMContentLoaded', function () {
  const form = document.getElementById('registerForm');
  const phoneInput = document.getElementById('phone');
  const nameInput = document.getElementById('name');
  const pwdInput = document.getElementById('pwd');
  const pwd2Input = document.getElementById('pwd2');
  const captchaInput = document.getElementById('captcha');
  const agreeInput = document.getElementById('agree');
  const phoneErr = document.getElementById('phoneErr');
  const nameErr = document.getElementById('nameErr');
  const pwdErr = document.getElementById('pwdErr');
  const pwd2Err = document.getElementById('pwd2Err');
  const captchaErr = document.getElementById('captchaErr');
  const agreeErr = document.getElementById('agreeErr');
  const captchaImage = document.getElementById('captchaImage');
  const registerBtn = document.getElementById('registerBtn');
  const eyeBtn = document.getElementById('eyeBtn');
  const backBtn = document.getElementById('backBtn');
  const termsLink = document.getElementById('termsLink');
  const privacyLink = document.getElementById('privacyLink');
  const strengthBars = document.querySelectorAll('.li_auth_strength i');
  const strengthText = document.querySelector('.li_auth_strength span');

  const PHONE_RE = /^1[3-9]\d{9}$/;
  const PWD_RE = /^[A-Za-z0-9_]{6,20}$/;
  let captchaId = '';

  /* 已登录的普通用户无需注册，管理员也不能使用前台注册页 */
  if (liAuth.user()) {
    location.replace('index.html');
    return;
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

  function validateName() {
    const value = nameInput.value.trim();
    const count = Array.from(value).length;
    if (!value) {
      setError(nameInput, nameErr, '请输入昵称');
      return false;
    }
    if (count < 2 || count > 12) {
      setError(nameInput, nameErr, '昵称需为 2-12 个字');
      return false;
    }
    setError(nameInput, nameErr, '');
    return true;
  }

  /** 密码强度：长度 + 字符种类，返回 0-3 */
  function liPwdScore(value) {
    if (!value) return 0;
    let score = 0;
    if (value.length >= 6) score += 1;
    if (value.length >= 10) score += 1;
    if (/[A-Za-z]/.test(value) && /\d/.test(value)) score += 1;
    if (/[^A-Za-z0-9_]/.test(value)) score += 1;
    return Math.min(3, score);
  }

  function renderStrength() {
    const score = liPwdScore(pwdInput.value);
    const labels = ['弱', '中', '强', '很强'];
    strengthBars.forEach(function (bar, index) {
      bar.classList.toggle('li_auth_strength--on', index < score);
    });
    strengthText.textContent = pwdInput.value ? labels[score] : '';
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

  function validatePwd2() {
    const value = pwd2Input.value;
    if (!value) {
      setError(pwd2Input, pwd2Err, '请再次输入密码');
      return false;
    }
    if (value !== pwdInput.value) {
      setError(pwd2Input, pwd2Err, '两次输入的密码不一致');
      return false;
    }
    setError(pwd2Input, pwd2Err, '');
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

  function validateAgree() {
    if (!agreeInput.checked) {
      agreeErr.textContent = '请先阅读并同意用户协议';
      return false;
    }
    agreeErr.textContent = '';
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
  nameInput.addEventListener('blur', validateName);
  pwdInput.addEventListener('blur', validatePwd);
  pwd2Input.addEventListener('blur', validatePwd2);
  captchaInput.addEventListener('blur', validateCaptcha);

  phoneInput.addEventListener('input', function () {
    if (phoneErr.textContent) validatePhone();
  });
  nameInput.addEventListener('input', function () {
    if (nameErr.textContent) validateName();
  });
  pwdInput.addEventListener('input', function () {
    renderStrength();
    if (pwdErr.textContent) validatePwd();
    if (pwd2Err.textContent) validatePwd2();
  });
  pwd2Input.addEventListener('input', function () {
    if (pwd2Err.textContent) validatePwd2();
  });
  captchaInput.addEventListener('input', function () {
    if (captchaErr.textContent) validateCaptcha();
  });
  agreeInput.addEventListener('change', validateAgree);
  captchaImage.addEventListener('click', loadCaptcha);

  /* 密码显隐 */
  eyeBtn.addEventListener('click', function () {
    const show = pwdInput.type === 'password';
    pwdInput.type = show ? 'text' : 'password';
    eyeBtn.classList.toggle('li_auth_eye--on', show);
    eyeBtn.setAttribute('aria-label', show ? '隐藏密码' : '显示密码');
  });

  /* 提交注册 */
  form.addEventListener('submit', async function (event) {
    event.preventDefault();
    const valid = [validatePhone(), validateName(), validatePwd(), validatePwd2(),
      validateCaptcha(), validateAgree()];
    if (valid.indexOf(false) > -1) return;

    registerBtn.disabled = true;
    registerBtn.textContent = '注册中…';
    let result;
    try {
      result = await liApi.register({
        phone: phoneInput.value.trim(),
        name: nameInput.value.trim(),
        pwd: pwdInput.value,
        captchaId: captchaId,
        captcha: captchaInput.value.trim()
      });
    } catch (err) {
      result = { code: -1, message: '网络异常，请稍后重试' };
    }

    if (result.code === 0) {
      liToast('注册成功，正在跳转登录…');
      setTimeout(function () {
        location.replace('login.html?phone=' + encodeURIComponent(result.data.phone));
      }, 700);
      return;
    }

    registerBtn.disabled = false;
    registerBtn.textContent = '注册并登录';
    if (result.code === 1007 || result.code === -1) {
      setError(captchaInput, captchaErr, result.message);
    } else {
      setError(phoneInput, phoneErr, result.message);
    }
    liToast(result.message);
    loadCaptcha();
  });

  backBtn.addEventListener('click', function () {
    if (history.length > 1) {
      history.back();
    } else {
      location.href = 'login.html';
    }
  });

  termsLink.addEventListener('click', function () {
    liToast('演示项目：用户协议内容略');
  });
  privacyLink.addEventListener('click', function () {
    liToast('演示项目：隐私政策内容略');
  });

  loadCaptcha();
});
