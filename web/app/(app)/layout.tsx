import { Sidebar } from "@/components/layout/Sidebar";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <Sidebar />
      <SidebarInset className="min-w-0 bg-white">
        <header className="flex h-12 shrink-0 items-center gap-2 border-b border-neutral-200/70 px-4">
          <SidebarTrigger className="-ml-1 text-neutral-600 hover:text-neutral-900" />
        </header>
        <main className="flex-1 min-w-0 overflow-y-auto p-4 md:p-6">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}