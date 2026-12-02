import { createClient } from '@supabase/supabase-js';

/** Kết nối quyền cao nhất (khoá service). CHỈ dùng phía máy chủ cho việc quản trị tài khoản; không đưa ra trình duyệt. */
export function supabaseAdmin() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
