"use client";
import Footer from "../components/Footer";
import Header from "../components/header";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
    
      {children}
      <Footer/>

    </>
  );
}
