'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Building2, GraduationCap, LayoutDashboard, LogOut, Plus, School, ShieldCheck } from 'lucide-react';

const links = [
  { href: '/super-admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/super-admin/schools', label: 'Schools', icon: School },
  { href: '/super-admin/schools/new', label: 'Register school', icon: Plus },
];

export default function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  function signOut() {
    for (const storage of [localStorage, sessionStorage]) {
      for (const key of ['token', 'accessToken', 'authToken', 'user', 'auth', 'accountRole']) {
        storage.removeItem(key);
      }
    }
    router.replace('/login');
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 md:flex">
      <aside className="flex w-full flex-col border-b border-slate-200 bg-white md:min-h-screen md:w-64 md:border-b-0 md:border-r">
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <GraduationCap size={22} />
          </div>
          <div>
            <p className="font-semibold tracking-tight">EduManage</p>
            <p className="text-xs text-slate-500">Platform administration</p>
          </div>
        </div>
        <div className="flex items-center gap-3 px-5 py-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-50 text-indigo-700">
            <ShieldCheck size={18} />
          </div>
          <div>
            <p className="text-sm font-medium">Super Admin</p>
            <p className="text-xs text-slate-500">Global workspace</p>
          </div>
        </div>
        <nav className="flex gap-2 overflow-x-auto px-3 pb-3 md:flex-1 md:flex-col md:overflow-visible">
          {links.map(({ href, label, icon: Icon }) => {
            const active = href === '/super-admin'
              ? pathname === href
              : pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                className={`flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  active ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon size={18} />
                {label}
              </Link>
            );
          })}
        </nav>
        <button
          type="button"
          onClick={signOut}
          className="m-3 hidden items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 md:flex"
        >
          <LogOut size={18} />
          Sign out
        </button>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4 sm:px-8">
          <div>
            <p className="text-sm font-medium text-slate-500">EduManage platform</p>
            <p className="mt-0.5 text-lg font-semibold">School network</p>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600">
            <Building2 size={14} />
            Super Admin
          </div>
          <button type="button" onClick={signOut} className="ml-3 rounded-lg p-2 text-slate-500 hover:bg-slate-100 md:hidden" aria-label="Sign out">
            <LogOut size={18} />
          </button>
        </header>
        <main className="mx-auto w-full max-w-7xl p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
