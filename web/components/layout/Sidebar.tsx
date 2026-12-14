"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Scissors, Brush } from "lucide-react";
import {
  Sidebar as SidebarRoot,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
}

const navItems: NavItem[] = [
  {
    label: "Home",
    href: "/dashboard",
    icon: Home,
  },
  {
    label: "Clip",
    href: "/clip",
    icon: Scissors,
  },
  {
    label: "Remove Background",
    href: "/remove-bg",
    icon: Brush,
  },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <SidebarRoot
      collapsible="icon"
      className="border-r  bg-brand-light select-none"
    >
      <SidebarHeader className="p-4 group-data-[collapsible=icon]:p-2">
        <div className="flex items-center gap-3.5 px-1 py-1 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-neutral-950 text-white shadow-sm group-data-[collapsible=icon]:h-8 group-data-[collapsible=icon]:w-8">
            <Scissors className="h-4 w-4" />
          </div>
          <span className="truncate text-xl font-bold tracking-tight text-neutral-900 group-data-[collapsible=icon]:hidden">
            Creator Studio
          </span>
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2 group-data-[collapsible=icon]:px-0">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-1.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      isActive={isActive}
                      tooltip={item.label}
                      render={<Link href={item.href} />}
                    >
                      <Icon/>
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4 text-xs font-medium text-neutral-400 group-data-[collapsible=icon]:hidden">
        v1.0.0
      </SidebarFooter>
    </SidebarRoot>
  );
}