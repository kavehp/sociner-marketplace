import { NextResponse } from "next/server";
import { getAdminSession } from "@/modules/admin-control/auth";

export async function GET() {
  const session = await getAdminSession();
  return NextResponse.json({
    authenticated: Boolean(session.userId && session.email),
    email: session.email,
    role: session.role,
  });
}
