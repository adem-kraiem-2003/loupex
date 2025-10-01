"use client";

import { usePathname } from 'next/navigation';
import Header from './header';

const hideHeaderForPaths = ['/admin', '/admin/products', '/admin/orders', '/admin/users', '/admin/settings'];

export default function ClientLayoutWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isIntroPage = pathname === '/';
  const isAdminPage = pathname?.startsWith('/admin');

  return (
    <>
      {!isIntroPage && !isAdminPage && <Header />}
      {children}
    </>
  );
}