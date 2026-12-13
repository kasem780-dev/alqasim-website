/* ============================================================
   حماية صفحة الأدمن - يعمل فور التحميل
   ============================================================ */

import { supabase } from './supabase-client.js';

(async function guard() {
  const { data: { session } } = await supabase.auth.getSession();
  
  if (!session) {
    window.location.replace('login.html');
    return;
  }
  
  // التحقق من صلاحية الأدمن
  const { data: admin } = await supabase
    .from('admin_users')
    .select('role')
    .eq('user_id', session.user.id)
    .single();
    
  if (!admin) {
    await supabase.auth.signOut();
    window.location.replace('login.html');
  }
})();