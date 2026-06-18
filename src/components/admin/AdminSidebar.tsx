import { NavLink, useNavigate } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { CalendarCheck, Package, BarChart3, Bell, Settings, LogOut, Activity, TrendingUp, FileText, Users, Warehouse } from "lucide-react";

const items = [
  { title: "Bookings", url: "/admin", icon: CalendarCheck, end: true },
  { title: "Packages", url: "/admin/packages", icon: Package },
  { title: "Operations", url: "/admin/operations", icon: Activity },
  { title: "Inventory", url: "/admin/inventory", icon: Warehouse },
  { title: "Leads", url: "/admin/leads", icon: Users },
  { title: "Invoices", url: "/admin/invoices", icon: FileText },
  { title: "Analytics", url: "/admin/analytics", icon: BarChart3 },
  { title: "Yield & Margin", url: "/admin/yield", icon: TrendingUp },
  { title: "Notifications", url: "/admin/notifications", icon: Bell },
  { title: "Account", url: "/admin/account", icon: Settings },
];

export function AdminSidebar() {
  const { user, signOut } = useAdminAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await signOut();
    navigate("/admin/login");
  }

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b p-4">
        <div className="text-lg font-semibold">Andaman Fiesta</div>
        <div className="text-xs text-muted-foreground">Admin</div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      end={item.end}
                      className={({ isActive }) =>
                        `flex items-center gap-2 ${isActive ? "bg-accent text-accent-foreground" : ""}`
                      }
                    >
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t p-2">
        <div className="px-2 py-1 text-xs text-muted-foreground truncate">{user?.email}</div>
        <Button variant="ghost" size="sm" className="w-full justify-start" onClick={handleLogout}>
          <LogOut className="mr-2 h-4 w-4" />
          Logout
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}