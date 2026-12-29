"use client";
import { Header } from "@/components/layout/header_component";
import { Footer } from "@/components/layout/footer_component";
import { ChatWidget } from "@/components/chat/ChatWidget";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Barre translucide : le contenu défile dessous */}
      <Header />
      <main id="contenu" className="flex w-full flex-1 flex-col">
        {children}
      </main>
      <Footer />
      <ChatWidget />
    </div>
  );
}
