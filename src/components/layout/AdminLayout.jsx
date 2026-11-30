import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { initials } from '../../lib/format.js'
import { useAuthStore } from '../../store/authStore.js'
import { toast } from '../../store/toastStore.js'
import Icon from '../ui/Icon.jsx'
import Logo from '../ui/Logo.jsx'

const links = [
  { to: '/admin', label: 'Overview', icon: 'dashboard', code: '00', end: true },
  { to: '/admin/menu', label: 'Menu', icon: 'bowl', code: '01' },
  { to: '/admin/orders', label: 'Orders', icon: 'receipt', code: '02' },
  { to: '/admin/categories', label: 'Categories', icon: 'tag', code: '03' },
  { to: '/admin/customers', label: 'Customers', icon: 'users', code: '04' },
  { to: '/admin/reports', label: 'Reports', icon: 'chart', code: '05' },
]

function SidebarLinks({ onNavigate }) {
  return (
    <nav className="space-y-1" aria-label="Admin">
      {links.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          end={link.end}
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
              isActive
                ? 'bg-paper/10 text-paper'
                : 'text-paper/55 hover:bg-paper/[0.06] hover:text-paper'
            }`
          }
        >
          <Icon name={link.icon} size={17} />
          <span className="flex-1">{link.label}</span>
          <span className="font-mono text-[9px] text-paper/50">{link.code}</span>
        </NavLink>
      ))}
    </nav>
  )
}

export default function AdminLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    setDrawerOpen(false)
  }, [location.pathname])

  function handleLogout() {
    logout()
    toast.info('Signed out of the console')
    navigate('/admin/login')
  }

  return (
    <div className="grain min-h-dvh bg-paper lg:grid lg:grid-cols-[256px_1fr] print:block">
      <aside className="sticky top-0 hidden h-dvh flex-col bg-ink text-paper lg:flex print:hidden">
        <div className="border-b border-paper/10 px-6 py-6">
          <Logo tone="light" to="/admin" />
          <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.18em] text-paper/60">
            Kitchen console
          </p>
        </div>
        <div className="flex-1 px-3 py-5">
          <SidebarLinks />
        </div>
        <div className="border-t border-paper/10 p-4">
          <Link
            to="/"
            className="mb-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-paper/50 transition-colors hover:bg-paper/[0.06] hover:text-paper"
          >
            <Icon name="arrow-up-right" size={14} />
            Back to storefront
          </Link>
          <div className="flex items-center gap-3 rounded-lg bg-paper/[0.06] p-3">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-paper font-mono text-[10px] font-medium text-ink">
              {initials(user?.name)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-paper">{user?.name}</p>
              <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-paper/60">
                Admin
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="text-paper/60 transition-colors hover:text-paper"
              aria-label="Sign out"
            >
              <Icon name="logout" size={16} />
            </button>
          </div>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-paper/10 bg-ink px-5 text-paper lg:hidden print:hidden">
          <Logo tone="light" to="/admin" />
          <button
            type="button"
            onClick={() => setDrawerOpen((value) => !value)}
            className="grid size-10 place-items-center rounded-full text-paper hover:bg-paper/10"
            aria-label={drawerOpen ? 'Close admin menu' : 'Open admin menu'}
            aria-expanded={drawerOpen}
          >
            <Icon name={drawerOpen ? 'close' : 'menu'} size={20} />
          </button>
        </header>

        {drawerOpen && (
          <div className="fixed inset-x-0 top-16 z-50 border-b border-paper/10 bg-ink px-4 py-4 text-paper lg:hidden print:hidden">
            <SidebarLinks onNavigate={() => setDrawerOpen(false)} />
            <div className="mt-3 flex items-center justify-between border-t border-paper/10 pt-3">
              <Link
                to="/"
                className="flex items-center gap-2 px-3 py-2 text-xs text-paper/60"
                onClick={() => setDrawerOpen(false)}
              >
                <Icon name="arrow-up-right" size={14} />
                Storefront
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-2 px-3 py-2 text-xs text-paper/60"
              >
                <Icon name="logout" size={14} />
                Sign out
              </button>
            </div>
          </div>
        )}

        <main className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 sm:py-10 print:max-w-none print:p-0">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
