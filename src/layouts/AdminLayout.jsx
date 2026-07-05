import { useState } from "react";
import { Outlet, NavLink, useNavigate } from "react-router";
import { Crown, LayoutDashboard, Package, Tag, Layers, User, LogOut, Menu, X, ChevronRight, Diamond } from "lucide-react";
const NAV_ITEMS = [{
  label: "Dashboard",
  icon: LayoutDashboard,
  path: "/dashboard"
}, {
  label: "Products",
  icon: Package,
  path: "/dashboard/products"
}, {
  label: "Categories",
  icon: Tag,
  path: "/dashboard/categories"
}, {
  label: "Sub Categories",
  icon: Layers,
  path: "/dashboard/subcategories"
}, {
  label: "Profile",
  icon: User,
  path: "/dashboard/profile"
}];
export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const handleLogout = () => navigate("/");
  const SidebarContent = () => <div className="flex flex-col h-full" style={{
    background: "linear-gradient(180deg, #0d0a0f 0%, #130d1e 50%, #0d0a0f 100%)"
  }}>
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-6 border-b" style={{
      borderColor: "rgba(201,168,76,0.12)"
    }}>
        <div className="w-9 h-9 flex items-center justify-center rounded-full flex-shrink-0" style={{
        background: "rgba(201,168,76,0.1)",
        border: "1px solid rgba(201,168,76,0.35)"
      }}>
          <Crown size={16} color="#c9a84c" />
        </div>
        {!collapsed && <div>
            <p style={{
          fontFamily: "'Playfair Display', serif",
          color: "#f5e6c8",
          fontSize: "1rem",
          fontWeight: 600,
          lineHeight: 1.1
        }}>
              Lumière
            </p>
            <p className="text-xs tracking-widest uppercase" style={{
          color: "rgba(201,168,76,0.55)",
          fontSize: "0.58rem"
        }}>
              Admin Panel
            </p>
          </div>}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map(({
        label,
        icon: Icon,
        path
      }) => <NavLink key={path} to={path} end={path === "/dashboard"} onClick={() => setMobileOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group relative" style={({
        isActive
      }) => ({
        background: isActive ? "rgba(201,168,76,0.1)" : "transparent",
        border: isActive ? "1px solid rgba(201,168,76,0.2)" : "1px solid transparent"
      })}>
            {({
          isActive
        }) => <>
                {isActive && <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r-full" style={{
            background: "#c9a84c"
          }} />}
                <Icon size={17} style={{
            color: isActive ? "#c9a84c" : "rgba(245,230,200,0.35)",
            flexShrink: 0,
            transition: "color 0.2s"
          }} />
                {!collapsed && <span className="text-sm transition-colors duration-200" style={{
            fontFamily: "'Jost', sans-serif",
            fontWeight: isActive ? 500 : 400,
            color: isActive ? "#f5e6c8" : "rgba(245,230,200,0.45)",
            whiteSpace: "nowrap"
          }}>
                    {label}
                  </span>}
                {!collapsed && isActive && <ChevronRight size={13} className="ml-auto" style={{
            color: "rgba(201,168,76,0.5)"
          }} />}
              </>}
          </NavLink>)}
      </nav>

      {/* Ornament divider */}
      <div className="px-5 py-2 flex items-center gap-2">
        <div className="flex-1 h-px" style={{
        background: "rgba(201,168,76,0.1)"
      }} />
        <Diamond size={8} style={{
        color: "rgba(201,168,76,0.3)",
        flexShrink: 0
      }} />
        <div className="flex-1 h-px" style={{
        background: "rgba(201,168,76,0.1)"
      }} />
      </div>

      {/* Logout */}
      <div className="px-3 pb-5">
        <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200" style={{
        border: "1px solid transparent"
      }} onMouseEnter={e => {
        e.currentTarget.style.background = "rgba(192,57,43,0.08)";
        e.currentTarget.style.borderColor = "rgba(192,57,43,0.2)";
      }} onMouseLeave={e => {
        e.currentTarget.style.background = "transparent";
        e.currentTarget.style.borderColor = "transparent";
      }}>
          <LogOut size={17} style={{
          color: "rgba(192,57,43,0.6)",
          flexShrink: 0
        }} />
          {!collapsed && <span className="text-sm" style={{
          fontFamily: "'Jost', sans-serif",
          fontWeight: 400,
          color: "rgba(192,57,43,0.6)"
        }}>
              Logout
            </span>}
        </button>
      </div>
    </div>;
  return <div className="flex h-screen overflow-hidden" style={{
    background: "#0d0a0f",
    fontFamily: "'Jost', sans-serif"
  }}>

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col flex-shrink-0 transition-all duration-300 relative" style={{
      width: collapsed ? "68px" : "240px",
      borderRight: "1px solid rgba(201,168,76,0.1)"
    }}>
        <SidebarContent />
        {/* Collapse toggle */}
        <button onClick={() => setCollapsed(!collapsed)} className="absolute -right-3 top-8 w-6 h-6 flex items-center justify-center rounded-full transition-all duration-200 z-10" style={{
        background: "#1a1020",
        border: "1px solid rgba(201,168,76,0.25)",
        color: "#c9a84c"
      }}>
          {collapsed ? <ChevronRight size={12} /> : <X size={12} />}
        </button>
      </aside>

      {/* Mobile sidebar overlay */}
      {mobileOpen && <div className="lg:hidden fixed inset-0 z-40 flex">
          <div className="w-64 flex flex-col" style={{
        borderRight: "1px solid rgba(201,168,76,0.1)"
      }}>
            <SidebarContent />
          </div>
          <div className="flex-1 bg-black/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
        </div>}

      {/* Main content area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="flex items-center justify-between px-6 py-4 flex-shrink-0" style={{
        borderBottom: "1px solid rgba(201,168,76,0.1)",
        background: "rgba(13,10,15,0.95)"
      }}>
          <button className="lg:hidden" onClick={() => setMobileOpen(true)} style={{
          color: "#c9a84c"
        }}>
            <Menu size={20} />
          </button>

          <div className="flex items-center gap-2 lg:ml-0 ml-3">
            <div className="w-1.5 h-1.5 rounded-full" style={{
            background: "#c9a84c"
          }} />
            <span className="text-xs tracking-widest uppercase" style={{
            color: "rgba(201,168,76,0.6)",
            fontWeight: 500
          }}>
              Admin Portal
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-sm" style={{
              color: "#f5e6c8",
              fontWeight: 500
            }}>Admin User</p>
              <p className="text-xs" style={{
              color: "rgba(245,230,200,0.35)"
            }}>Super Admin</p>
            </div>
            <div className="w-9 h-9 rounded-full flex items-center justify-center" style={{
            background: "rgba(201,168,76,0.1)",
            border: "1px solid rgba(201,168,76,0.3)"
          }}>
              <User size={16} color="#c9a84c" />
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6" style={{
        background: "linear-gradient(160deg, #0d0a0f 0%, #110c1a 100%)"
      }}>
          <Outlet />
        </main>
      </div>
    </div>;
}
