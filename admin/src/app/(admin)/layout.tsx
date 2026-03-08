'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useMemo } from 'react';
import { clearAccessToken, getCurrentUser, loadAccessToken } from '../../lib/auth';

const links = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/merchants', label: 'Merchants' },
  { href: '/orders', label: 'Orders' }
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  const user = useMemo(() => getCurrentUser(), [pathname]);

  useEffect(() => {
    const token = loadAccessToken();
    const parsed = getCurrentUser();
    if (!token || !parsed || parsed.role !== 'ADMIN') {
      router.replace('/login');
    }
  }, [router, pathname]);

  const logout = () => {
    clearAccessToken();
    router.replace('/login');
  };

  return (
    <div className="flex min-h-screen">
      <aside className="w-64 border-r border-slate-200 bg-white p-4">
        <h2 className="text-xl font-bold">Pickzy Admin</h2>

        <nav className="mt-6 space-y-2">
          {links.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                href={link.href}
                key={link.href}
                className={`block rounded-lg px-3 py-2 text-sm font-medium ${active ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-100'}`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-10 rounded-lg bg-slate-100 p-3 text-sm">
          <p className="font-medium">Logged in</p>
          <p className="mt-1 text-slate-700">{user?.phone ?? '-'}</p>
          <button onClick={logout} className="mt-3 rounded bg-red-600 px-3 py-1 text-xs font-semibold text-white">Logout</button>
        </div>
      </aside>

      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
