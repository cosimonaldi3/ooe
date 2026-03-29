import { NavLink } from "react-router-dom"
import { format } from "date-fns"
import {
  LayoutDashboard,
  ClipboardEdit,
  Settings,
  Factory,
  Package,
  Gauge,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Separator } from "@/components/ui/separator"

const navItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/log", label: "Log Shift", icon: ClipboardEdit },
]

const adminItems = [
  { to: "/admin/machines", label: "Machines", icon: Factory },
  { to: "/admin/part-numbers", label: "Part Numbers", icon: Package },
  { to: "/admin/capacity", label: "Capacity", icon: Gauge },
]

export function Sidebar() {
  const today = format(new Date(), "EEEE, MMM d, yyyy")

  return (
    <aside className="flex h-screen w-64 flex-col border-r bg-sidebar text-sidebar-foreground">
      <div className="flex h-14 items-center gap-2 border-b px-4">
        <Gauge className="h-6 w-6 text-sidebar-primary" />
        <span className="text-lg font-bold tracking-tight">OEE Tracker</span>
      </div>

      <div className="px-4 py-3">
        <p className="text-xs text-muted-foreground">{today}</p>
      </div>

      <Separator />

      <nav className="flex-1 space-y-1 px-2 py-3">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/"}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent/50"
              )
            }
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </NavLink>
        ))}

        <Separator className="my-3" />

        <p className="flex items-center gap-2 px-3 py-1 text-xs font-semibold uppercase text-muted-foreground">
          <Settings className="h-3.5 w-3.5" />
          Admin
        </p>

        {adminItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent/50"
              )
            }
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t p-4">
        <p className="text-xs text-muted-foreground">v1.0.0</p>
      </div>
    </aside>
  )
}
