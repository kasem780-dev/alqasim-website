/* ============================================================
   تسجيل الدخول للأدمن - نسخة التشخيص
   ============================================================ */

import { supabase } from './supabase-client.js';

const togglePassword = document.getElementById('togglePassword');
const passwordInput = document.getElementById('password');
if (togglePassword && passwordInput) {
  togglePassword.addEventListener('click', () => {
    const type = passwordInput.type === 'password' ? 'text' : 'password';
    passwordInput.type = type;
    togglePassword.innerHTML = type === 'password' 
      ? '<i class="fa-solid fa-eye"></i>' 
      : '<i class="fa-solid fa-eye-slash"></i>';
  });
}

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

    // 1) تسجيل الدخول
    const { data: authData, error: authError } = 
      await supabase.auth.signInWithPassword({ email, password });

    if (authError) {
      errorBox.textContent = '❌ بيانات الدخول غير صحيحة: ' + authError.message;
      btn.disabled = false;
      btn.innerHTML = '<i class="fa-solid fa-right-to-bracket"></i> دخول';
      return;
    }

    // 2) فحص جدول الأدمن
    console.log('USER ID:', authData.user.id);
    
    const { data: adminData, error: adminError } = await supabase
      .from('admin_users')
      .select('role')
      .eq('user_id', authData.user.id)
      .maybeSingle();  // ← بدل .single() حتى لا يعطي خطأ عند عدم وجود صف

    // 3) تشخيص مفصل على الشاشة
    if (adminError) {
      errorBox.innerHTML = 
        `❌ خطأ في قراءة جدول الأدمن<br>` +
        `<small>${adminError.message}</small><br>` +
        `<small>الكود: ${adminError.code}</small>`;
      btn.disabled = false;
      btn.innerHTML = '<i class="fa-solid fa-right-to-bracket"></i> دخول';
      return;
    }

    if (!adminData) {
      // المستخدم مسجّل لكن ليس في جدول الأدمن
      errorBox.innerHTML = 
        `⚠️ ليس لديك صلاحية الوصول للوحة التحكم<br>` +
        `<small>UID: ${authData.user.id.slice(0, 8)}...</small>`;
      
      // ⚠️ ملاحظة: لا نسجّل الخروج حتى نتمكن من التشخيص
      // await supabase.auth.signOut();
      
      btn.disabled = false;
      btn.innerHTML = '<i class="fa-solid fa-right-to-bracket"></i> دخول';
      return;
    }

    // 4) نجاح
    console.log('✅ المستخدم أدمن:', adminData);
    window.location.replace('admin.html');
  });
}
