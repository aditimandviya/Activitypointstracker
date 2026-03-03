import React from "react";
import { Link, useLocation } from "wouter";
import { FileText, LayoutDashboard, Menu } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";

const navItems = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard },
  { title: "Official Documents", url: "/documents", icon: FileText },
];

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const style = {
    "--sidebar-width": "18rem",
    "--sidebar-width-icon": "4rem",
  } as React.CSSProperties;

  return (
    <SidebarProvider style={style}>
      <div className="flex min-h-screen w-full bg-secondary/30">
        <Sidebar className="border-r shadow-sm z-50">
          <SidebarHeader className="h-16 flex items-center px-6 pt-4">
            <h2 className="text-xl font-display font-bold text-primary flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white shadow-lg">
                <FileText className="w-4 h-4" />
              </div>
              DocPoints
            </h2>
          </SidebarHeader>
          <SidebarContent className="px-4 mt-6">
            <SidebarGroup>
              <SidebarGroupLabel className="text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-2">
                Menu
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu className="gap-2">
                  {navItems.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton 
                        asChild 
                        isActive={location === item.url}
                        className="rounded-xl transition-all h-11"
                      >
                        <Link href={item.url} className="flex items-center gap-3 font-medium">
                          <item.icon className={`w-5 h-5 ${location === item.url ? "text-primary" : "text-muted-foreground"}`} />
                          <span className={location === item.url ? "text-foreground font-bold" : "text-muted-foreground"}>
                            {item.title}
                          </span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>

        <div className="flex flex-col flex-1 min-w-0">
          <header className="h-16 flex items-center justify-between px-6 bg-background/80 backdrop-blur-md border-b sticky top-0 z-40">
            <div className="flex items-center gap-4">
              <SidebarTrigger>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="w-5 h-5" />
                </Button>
              </SidebarTrigger>
              <h1 className="text-lg font-display font-semibold hidden md:block text-foreground">
                {navItems.find(item => item.url === location)?.title || "App"}
              </h1>
            </div>
          </header>
          
          <main className="flex-1 p-4 md:p-8 overflow-y-auto">
            <div className="max-w-6xl mx-auto">
              {children}
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

// Ensure Button is available in this file for the mobile trigger
import { Button } from "@/components/ui/button";
