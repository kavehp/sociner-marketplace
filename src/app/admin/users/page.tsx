import { Suspense } from "react";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { UsersClient, type AdminUserRow } from "./UsersClient";

async function UsersContent() {
  let rows: AdminUserRow[] = [];
  if (db) {
    try {
      const result = await db
        .select()
        .from(users)
        .orderBy(desc(users.createdAt))
        .limit(100);
      rows = result.map((u) => ({
        id: u.id,
        username: u.username,
        displayName: u.displayName,
        email: u.email,
        role: u.role,
        isVerified: u.isVerified,
        isBanned: u.isBanned,
        createdAt: u.createdAt.toISOString(),
      }));
    } catch {
      rows = [];
    }
  }

  return <UsersClient initialUsers={rows} />;
}

export default function AdminUsersPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-zinc-400">Loading Users...</div>}>
      <UsersContent />
    </Suspense>
  );
}
