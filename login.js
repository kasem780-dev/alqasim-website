/* ============================================================
   تسجيل الدخول للأدمن
   ============================================================ */

import { supabase } from './supabase-client.js';

// إظهار/إخفاء كلمة المرور
const togglePassword = document.getElementById('togglePassword');
const passwordInput = document.getElementById('password');
if (togglePassword && passwordInput) {
  togglePassword.addEventListener('click', () => {
    const type = passwordInput.type === 'password' ? 'text' : 'password';
    passwordInput.type = type;
    togglePassword.innerHTML = type === 'password' ? '<i class="fa-solid fa-eye"></i>' : '<i class="fa-solid fa-eye-slash"></i>';
  });
}

// إرسال النموذج
const loginForm = document.getElementById('loginForm');
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const errorBox = document.getElementById('loginError');
    
    errorBox.textContent = '';
    const btn = loginForm.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جارٍ الدخول...';

    // محاولة تسجيل الدخول
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      errorBox.textContent = '❌ بيانات الدخول غير صحيحة';
      btn.disabled = false;
      btn.innerHTML = '<i class="fa-solid fa-right-to-bracket"></i> دخول';
      return;
    }

    // التحقق من صلاحية الأدمن
    const { data: adminData } = await supabase
      .from('admin_users')
      .select('role')
      .eq('user_id', data.user.id)
      .single();

    if (!adminData) {
      await supabase.auth.signOut();
      errorBox.textContent = '⚠️ ليس لديك صلاحية الوصول للوحة التحكم';
      btn.disabled = false;
      btn.innerHTML = '<i class="fa-solid fa-right-to-bracket"></i> دخول';
      return;
    }

    // نجاح
    window.location.replace('admin.html');
  });
}