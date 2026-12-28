import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST() {
  const cookieStore = await cookies();
  cookieStore.delete("sb-sociner-auth-token");
  for (const c of cookieStore.getAll()) {
    if (c.name.startsWith("sb-") && c.name.endsWith("-auth-token")) {
      cookieStore.delete(c.name);
    }
  }
  return NextResponse.json({ ok: true });
}
