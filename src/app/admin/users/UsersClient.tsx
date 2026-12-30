"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { CheckCircle2, ExternalLink, Search, UserCheck } from "lucide-react";
import {
  updateUserControlAction,
  startImpersonationAction,
} from "@/modules/admin-control/actions";

export interface AdminUserRow {
  id: string;
  username: string;
  displayName: string;
  email: string;
  role: "USER" | "DESIGNER" | "CLIENT" | "MODERATOR" | "ADMIN" | "SUPER_ADMIN";
  isVerified: boolean;
  isBanned: boolean;
  createdAt: string;
}

export function UsersClient({ initialUsers }: { initialUsers: AdminUserRow[] }) {
  const [rows, setRows] = useState(initialUsers);
  const [query, setQuery] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const filtered = rows.filter(
    (u) =>
      u.email.toLowerCase().includes(query.toLowerCase()) ||
      u.username.toLowerCase().includes(query.toLowerCase()) ||
      u.displayName.toLowerCase().includes(query.toLowerCase())
  );

  const handleSave = (user: AdminUserRow) => {
    startTransition(async () => {
      const res = await updateUserControlAction({
        userId: user.id,
        role: user.role,
        isVerified: user.isVerified,
        isBanned: user.isBanned,
      });
      setMsg(res.ok ? `Updated @${user.username}` : res.error ?? "Failed to update user");
    });
  };

  return (
    <div className="max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Users Control Panel ({rows.length})</h1>
          <p className="text-sm text-zinc-400">
            Manage roles, verification badges, bans, and user impersonation.
          </p>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search email or username..."
            className="rounded-lg border border-zinc-700 bg-zinc-950 pl-9 pr-3 py-2 text-sm"
          />
        </div>
      </div>

      {msg && (
        <div className="flex items-center gap-2 rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-4 py-3 text-sm text-indigo-200">
          <CheckCircle2 className="h-4 w-4" />
          {msg}
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-900/60">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-zinc-800 text-xs uppercase text-zinc-400">
            <tr>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Verified</th>
              <th className="px-4 py-3">Banned</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {filtered.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3">
                  <div className="font-semibold text-white">{u.displayName}</div>
                  <div className="text-xs text-zinc-400 font-mono">
                    @{u.username} · {u.email}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <select
                    value={u.role}
                    onChange={(e) =>
                      setRows((prev) =>
                        prev.map((item) =>
                          item.id === u.id
                            ? { ...item, role: e.target.value as AdminUserRow["role"] }
                            : item
                        )
                      )
                    }
                    className="rounded border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 text-xs"
                  >
                    <option value="USER">USER</option>
                    <option value="DESIGNER">DESIGNER</option>
                    <option value="CLIENT">CLIENT</option>
                    <option value="MODERATOR">MODERATOR</option>
                    <option value="ADMIN">ADMIN</option>
                    <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                  </select>
                </td>
                <td className="px-4 py-3">
                  <input
                    type="checkbox"
                    checked={u.isVerified}
                    onChange={(e) =>
                      setRows((prev) =>
                        prev.map((item) =>
                          item.id === u.id ? { ...item, isVerified: e.target.checked } : item
                        )
                      )
                    }
                    className="h-4 w-4"
                  />
                </td>
                <td className="px-4 py-3">
                  <input
                    type="checkbox"
                    checked={u.isBanned}
                    onChange={(e) =>
                      setRows((prev) =>
                        prev.map((item) =>
                          item.id === u.id ? { ...item, isBanned: e.target.checked } : item
                        )
                      )
                    }
                    className="h-4 w-4 accent-red-500"
                  />
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleSave(u)}
                      className="rounded bg-indigo-600 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-500"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() =>
                        startTransition(async () => {
                          await startImpersonationAction({
                            targetUserId: u.id,
                            targetUsername: u.username,
                          });
                          setMsg(`Impersonating @${u.username}`);
                        })
                      }
                      className="inline-flex items-center gap-1 rounded border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 text-xs text-amber-300 hover:bg-amber-500/20"
                    >
                      <UserCheck className="h-3 w-3" /> Impersonate
                    </button>
                    <Link
                      href={`/designer/${u.username}`}
                      className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-white"
                    >
                      Profile <ExternalLink className="h-3 w-3" />
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
