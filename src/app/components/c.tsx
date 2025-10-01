"use client";

import { usePathname } from "next/navigation";
import InitializeApp from "./InitializeApp";
import Header from "./header";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isIntroPage = pathname === "/";
  const isAdminPage = pathname?.startsWith("/admin");

  return (
    <>
      <InitializeApp />
      {!isIntroPage && !isAdminPage && <Header />}
      {children}
    </>
  );
}
