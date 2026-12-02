import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

/** Kết nối Supabase theo phiên đăng nhập của người dùng (chịu phân quyền theo dòng RLS). */
export async function supabaseServer() {
  const store = await cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // gọi từ Server Component: bỏ qua, phiên được làm mới ở lần gọi từ Server Action
        }
      },
    },
  });
}
