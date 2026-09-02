import type { Metadata } from 'next';

import { AdminNav } from '@/components/admin/admin-nav';
import { getSession } from '@/lib/auth/session';

export const metadata: Metadata = {
  title: { default: 'Admin', template: '%s — BelgianBreaches admin' },
  robots: { index: false, follow: false },
};

/**
 * The admin shell. Each page still calls `requireAdmin()` itself — the layout
 * only decides whether to render the chrome, and a layout is not a security
 * boundary in the App Router.
 */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();

  if (!session) return <>{children}</>;

  return (
    <div className="relative z-10 flex min-h-screen flex-col lg:flex-row">
      <AdminNav userId={session.userId} />
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
    </div>
  );
}
