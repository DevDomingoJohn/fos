import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { initials } from '../../lib/format.js'
import { useAuthStore } from '../../store/authStore.js'
import { useCartStore } from '../../store/cartStore.js'
import { toast } from '../../store/toastStore.js'
import Button from '../ui/Button.jsx'
import Icon from '../ui/Icon.jsx'
import Logo from '../ui/Logo.jsx'

const navLinkClass = ({ isActive }) =>
  `relative py-1 text-sm transition-colors after:absolute after:-bottom-0.5 after:left-0 after:h-px after:bg-ink after:transition-all after:duration-200 ${
    isActive
      ? 'text-ink after:w-full'
      : 'text-muted after:w-0 hover:text-ink hover:after:w-full'
  }`

function UserMenu({ user, onLogout }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    function onClick(event) {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false)
    }
    function onKey(event) {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [])

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-2 rounded-full border border-line-strong py-1 pl-1 pr-2.5 transition-colors hover:border-ink"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <span className="grid size-7 place-items-center rounded-full bg-ink font-mono text-[10px] font-medium text-paper">
          {initials(user.name)}
        </span>
        <span className="hidden max-w-24 truncate text-[13px] font-medium text-ink sm:block">
          {user.name.split(' ')[0]}
        </span>
        <Icon name="chevron-down" size={13} className="text-muted" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-[calc(100%+10px)] w-60 overflow-hidden rounded-xl border border-line bg-paper-2 shadow-lift"
        >
          <div className="border-b border-line px-4 py-3">
            <p className="truncate text-sm font-medium text-ink">{user.name}</p>
            <p className="truncate text-xs text-muted">{user.email}</p>
          </div>
          <div className="p-1.5">
            {user.role === 'customer' ? (
              <>
                <Link
                  to="/orders"
                  role="menuitem"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink hover:bg-ink/[0.05]"
                >
                  <Icon name="receipt" size={16} className="text-muted" />
                  My orders
                </Link>
              </>
            ) : (
              <Link
                to="/admin"
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-chili hover:bg-chili/[0.06]"
              >
                <Icon name="dashboard" size={16} />
                Admin console
              </Link>
            )}
            <Link
              to="/account"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink hover:bg-ink/[0.05]"
            >
              <Icon name="user" size={16} className="text-muted" />
              Account
            </Link>
          </div>
          <div className="border-t border-line p-1.5">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false)
                onLogout()
              }}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-muted hover:bg-ink/[0.05] hover:text-ink"
            >
              <Icon name="logout" size={16} />
              Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)
  const cartCount = useCartStore((state) =>
    state.items.reduce((sum, item) => sum + item.qty, 0),
  )

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  function handleLogout() {
    logout()
    toast.info('Signed out', 'Your bag is saved on this device.')
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-6 px-5 sm:px-8">
        <div className="flex items-center gap-8">
          <Logo />
          <nav className="hidden items-center gap-6 md:flex" aria-label="Main">
            <NavLink to="/menu" className={navLinkClass}>
              Menu
            </NavLink>
            <Link
              to="/#kitchen"
              className="py-1 text-sm text-muted transition-colors hover:text-ink"
            >
              The kitchen
            </Link>
            {user?.role === 'customer' && (
              <NavLink to="/orders" className={navLinkClass}>
                My orders
              </NavLink>
            )}
            {user?.role === 'customer' && (
              <NavLink to="/account" className={navLinkClass}>
                Account
              </NavLink>
            )}
            {user?.role === 'admin' && (
              <NavLink to="/admin" className={navLinkClass}>
                Admin console
              </NavLink>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            to="/cart"
            className="relative grid size-10 place-items-center rounded-full border border-transparent text-ink transition-colors hover:border-line-strong hover:bg-paper-2"
            aria-label={`Bag, ${cartCount} item${cartCount === 1 ? '' : 's'}`}
          >
            <Icon name="bag" size={19} />
            {cartCount > 0 && (
              <span className="absolute right-0 top-0 grid size-4 place-items-center rounded-full bg-chili font-mono text-[9px] font-medium text-white">
                {cartCount > 9 ? '9+' : cartCount}
              </span>
            )}
          </Link>

          {user ? (
            <div className="hidden sm:block">
              <UserMenu user={user} onLogout={handleLogout} />
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Button to="/login" variant="ghost" size="sm">
                Sign in
              </Button>
              <Button to="/register" size="sm">
                Create account
              </Button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((value) => !value)}
            className="grid size-10 place-items-center rounded-full text-ink transition-colors hover:bg-paper-2 md:hidden"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            <Icon name={mobileOpen ? 'close' : 'menu'} size={20} />
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-line bg-paper md:hidden">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-1 px-5 py-4">
            <Link to="/menu" className="rounded-lg px-3 py-2.5 text-sm text-ink hover:bg-ink/[0.05]">
              Menu
            </Link>
            <Link to="/#kitchen" className="rounded-lg px-3 py-2.5 text-sm text-ink hover:bg-ink/[0.05]">
              The kitchen
            </Link>
            {user ? (
              <>
                {user.role === 'customer' ? (
                  <Link to="/orders" className="rounded-lg px-3 py-2.5 text-sm text-ink hover:bg-ink/[0.05]">
                    My orders
                  </Link>
                ) : (
                  <Link to="/admin" className="rounded-lg px-3 py-2.5 text-sm text-chili hover:bg-chili/[0.06]">
                    Admin console
                  </Link>
                )}
                <Link to="/account" className="rounded-lg px-3 py-2.5 text-sm text-ink hover:bg-ink/[0.05]">
                  Account
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-lg px-3 py-2.5 text-left text-sm text-muted hover:bg-ink/[0.05]"
                >
                  Sign out
                </button>
              </>
            ) : (
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Button to="/login" variant="secondary" size="sm">
                  Sign in
                </Button>
                <Button to="/register" size="sm">
                  Create account
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
