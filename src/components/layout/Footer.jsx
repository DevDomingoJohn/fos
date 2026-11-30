import { Link } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore.js'
import Logo from '../ui/Logo.jsx'

const year = new Date().getFullYear()

export default function Footer() {
  const user = useAuthStore((state) => state.user)

  return (
    <footer className="mt-24 bg-ink text-paper">
      <div className="mx-auto w-full max-w-6xl px-5 py-14 sm:px-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo tone="light" />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-paper/60">
              A Filipino kitchen in Tanza, Cavite. Rice bowls, grilled plates, and cold
              drinks. Cooked when you order, not before.
            </p>
            <div className="mt-6 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-paper/65">
              <span className="size-1.5 animate-pulse-dot rounded-full bg-moss" />
              Open daily · 10:00 — 22:00
            </div>
          </div>

          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-paper/60">Order</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/menu" className="text-paper/75 transition-colors hover:text-paper">
                  Full menu
                </Link>
              </li>
              <li>
                <Link to="/cart" className="text-paper/75 transition-colors hover:text-paper">
                  Your bag
                </Link>
              </li>
              <li>
                <Link to="/orders" className="text-paper/75 transition-colors hover:text-paper">
                  Track an order
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-paper/60">
              Account
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {user ? (
                <>
                  <li>
                    <Link
                      to={user.role === 'admin' ? '/admin' : '/orders'}
                      className="text-paper/75 transition-colors hover:text-paper"
                    >
                      {user.role === 'admin' ? 'Admin console' : 'My orders'}
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/account"
                      className="text-paper/75 transition-colors hover:text-paper"
                    >
                      Profile & address
                    </Link>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Link
                      to="/login"
                      className="text-paper/75 transition-colors hover:text-paper"
                    >
                      Sign in
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/register"
                      className="text-paper/75 transition-colors hover:text-paper"
                    >
                      Create an account
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>

          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-paper/60">
              Find us
            </p>
            <address className="mt-4 space-y-2.5 text-sm not-italic text-paper/75">
              <p>
                88 Bagtas Road
                <br />
                Tanza, Cavite 4108
              </p>
              <p>0917 000 0000</p>
              <p>hello@fos.ph</p>
            </address>
          </div>
        </div>
      </div>
    </footer>
  )
}
