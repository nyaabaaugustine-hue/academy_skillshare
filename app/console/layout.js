import { redirect } from "next/navigation";

import { getAdminSession } from "../../lib/admin-auth";
import ConsoleNav from "./console-nav";
import "./console.css";

export const metadata = {
  title: "SkillBridge console",
  robots: { index: false, follow: false },
};

export default async function ConsoleLayout({ children }) {
  // The staff sign-in lives at /admin/login; send signed-out visitors there.
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  return (
    <div className="console flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col justify-between bg-sidebar p-4 md:flex">
        <div className="flex flex-col gap-8">
          <a href="/console" className="flex items-center gap-3 px-2 pt-2">
            <span
              aria-hidden="true"
              className="grid size-9 place-items-center rounded-lg bg-primary text-base font-bold text-primary-foreground"
            >
              S
            </span>
            <span className="flex flex-col leading-tight">
              <strong className="text-sm text-white">SkillBridge</strong>
              <small className="text-xs text-sidebar-muted">Staff console</small>
            </span>
          </a>
          <ConsoleNav />
        </div>

        <div className="flex flex-col gap-3 rounded-lg bg-white/5 p-3 text-xs text-sidebar-foreground/80">
          <div className="flex flex-col">
            <span className="text-sidebar-muted">Signed in as</span>
            <strong className="truncate text-white" title={session.email}>
              {session.email || "Administrator"}
            </strong>
          </div>
          <div className="flex items-center justify-between">
            <a href="/" target="_blank" rel="noreferrer" className="hover:text-white">
              Public site ↗
            </a>
            <a href="/admin" className="hover:text-white">
              Classic admin
            </a>
          </div>
          <form action="/api/admin/logout" method="post">
            <button type="submit" className="text-left hover:text-white">
              Sign out
            </button>
          </form>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b bg-card px-4 py-3 md:hidden">
          <a href="/console" className="text-sm font-semibold">
            SkillBridge console
          </a>
          <div className="flex gap-4 text-sm">
            <a href="/console/rankings">Rankings</a>
            <a href="/console/courses">Courses</a>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
