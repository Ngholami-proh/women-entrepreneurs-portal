import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { verifyPassword, createSession } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";
export async function POST(req: Request) {
  try {
    await ensureSeeded();
    const { email, password } = await req.json();
    if (!email || !password) return Response.json({ error: "ایمیل و رمز عبور را وارد کنید." }, { status: 400 });
    const rows = await db.select().from(users).where(eq(users.email, String(email).toLowerCase().trim())).limit(1);
    const user = rows[0];
    if (!user || !verifyPassword(String(password), user.passwordHash)) return Response.json({ error: "ایمیل یا رمز عبور نادرست است." }, { status: 401 });
    if (user.status === "blocked") return Response.json({ error: "حساب کاربری شما مسدود شده است. با مدیر تماس بگیرید." }, { status: 403 });
    await createSession({ id: user.id, email: user.email, role: user.role, name: user.name });
    return Response.json({ ok: true, role: user.role, name: user.name });
  } catch (e) { console.error(e); return Response.json({ error: "خطای سرور. دوباره تلاش کنید." }, { status: 500 }); }
}
