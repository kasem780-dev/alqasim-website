/* ============================================================
   إعدادات الاتصال بـ Supabase
   ⚠️ استبدل القيم أدناه بعد إنشاء المشروع في Supabase
   ============================================================ */

import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

// 👇 ضع رابط مشروعك هنا (من Settings -> API)
const SUPABASE_URL = 'https://ujonfkvimedmjkdggrpi.supabase.co';

// 👇 ضع المفتاح العام هنا (anon public key)
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVqb25ma3ZpbWVkbWprZGdncnBpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcxNjMyNjcsImV4cCI6MjExMjczOTI2N30.D987PQw2ZuS_8LkIMCAU6crOSI2FJsx_8KelmRm62u0';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);