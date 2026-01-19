'use client';
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Book, Home, Mic, Newspaper, Users, Video, CreditCard, Settings } from "lucide-react";
import { SidebarProvider, Sidebar, SidebarHeader, SidebarContent, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarInset } from "@/components/ui/sidebar";
import { Icons } from "@/components/icons";
import ProtectedRoute from "@/components/protected-route";

const AdminSidebar = () => {
  const pathname = usePathname();
  const navItems = [
    { href: "/admin/dashboard", label: "Dashboard", icon: Home },
    { href: "/admin/authors", label: "Authors", icon: Users },
    { href: "/admin/books", label: "Books", icon: Book },
    { href: "/admin/articles", label: "Articles", icon: Newspaper },
    { href: "/admin/videos", label: "Videos", icon: Video },
    { href: "/admin/audios", label: "Audios", icon: Mic },
    { href: "/admin/subscriptions", label: "Subscriptions", icon: CreditCard },
    { href: "/admin/users", label: "Users", icon: Users },
    { href: "/admin/settings", label: "Settings", icon: Settings },
  ];

  return (
    <Sidebar>
      <SidebarHeader>
        <Link href="/admin/dashboard" className="flex items-center gap-2">
          <Icons.logo className="size-6 text-sidebar-primary" />
          <span className="text-lg font-semibold font-headline text-sidebar-foreground">Admin Panel</span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {navItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <Link href={item.href}>
                <SidebarMenuButton isActive={pathname.startsWith(item.href)}>
                  <item.icon />
                  <span>{item.label}</span>
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
    </Sidebar>
  );
};


export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute admin>
        <SidebarProvider>
            <div className="flex h-screen overflow-hidden">
                <AdminSidebar />
                <SidebarInset>
                    <div className="p-4 md:p-8 flex-1 h-full overflow-y-auto">
                        {children}
                    </div>
                </SidebarInset>
            </div>
        </SidebarProvider>
    </ProtectedRoute>
  );
}
