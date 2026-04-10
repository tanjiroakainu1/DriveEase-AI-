import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import { AiAssistantFab } from '../../components/AiAssistantFab'
import { BRAND_NAME } from '../../lib/branding'
import { sidebarNavClass, sidebarSignOut, ui } from '../../lib/ui'

const mobileLink = ({ isActive }: { isActive: boolean }) =>
  isActive ? 'text-sm font-semibold text-brand-600' : 'text-sm text-zinc-600 transition hover:text-zinc-900'

export function AdminLayout() {
  const { user, logout } = useAuth()

  return (
    <div className="relative min-h-[100dvh]">
      <div className="mx-auto flex max-w-7xl gap-0 lg:gap-10">
        <aside className="hidden w-56 shrink-0 border-r border-zinc-200/70 bg-white/85 px-4 py-8 shadow-sm shadow-zinc-900/[0.04] backdrop-blur-md lg:block">
          <div className="mb-8 flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-600 text-xs font-bold text-white shadow-sm shadow-brand-600/20">
              DE
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Admin</p>
              <p className="truncate font-semibold text-zinc-900">{BRAND_NAME}</p>
              <p className="mt-0.5 truncate text-xs text-zinc-600">{user?.email}</p>
            </div>
          </div>
          <nav className="space-y-1" aria-label="Main">
            <NavLink to="/admin" end className={({ isActive }) => sidebarNavClass(isActive)}>
              Dashboard
            </NavLink>
            <NavLink to="/admin/cars" className={({ isActive }) => sidebarNavClass(isActive)}>
              Cars management
            </NavLink>
            <NavLink
              to="/admin/user-management"
              className={({ isActive }) => sidebarNavClass(isActive)}
            >
              User management
            </NavLink>
            <NavLink to="/admin/bookings" className={({ isActive }) => sidebarNavClass(isActive)}>
              Bookings
            </NavLink>
            <NavLink to="/admin/profile" className={({ isActive }) => sidebarNavClass(isActive)}>
              Profile
            </NavLink>
          </nav>
          <div className="mt-4 h-px w-full bg-gradient-to-r from-transparent via-zinc-200 to-transparent" aria-hidden />
          <button type="button" onClick={() => logout()} className={sidebarSignOut}>
            Sign out
          </button>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-10 border-b border-zinc-200/70 bg-white/90 px-4 py-3 backdrop-blur-md lg:hidden">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-md bg-brand-600 text-[10px] font-bold text-white">
                  DE
                </span>
                <span className="font-semibold text-zinc-900">Admin</span>
              </div>
              <div className="flex flex-wrap items-center justify-end gap-2">
                <NavLink
                  to="/admin/profile"
                  className={({ isActive }) =>
                    [
                      ui.headerProfileBtn,
                      isActive ? 'border-brand-600 bg-brand-600 text-white hover:border-brand-600 hover:bg-brand-600' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')
                  }
                >
                  Profile
                </NavLink>
                <button type="button" onClick={() => logout()} className={ui.headerSignOutBtn}>
                  Sign out
                </button>
              </div>
            </div>
            <nav className="mx-auto mt-3 flex max-w-6xl flex-wrap gap-x-2 gap-y-1 text-sm">
              <NavLink to="/admin" end className={mobileLink}>
                Home
              </NavLink>
              <span className="text-zinc-300" aria-hidden>
                |
              </span>
              <NavLink to="/admin/cars" className={mobileLink}>
                Cars
              </NavLink>
              <span className="text-zinc-300" aria-hidden>
                |
              </span>
              <NavLink to="/admin/user-management" className={mobileLink}>
                Users
              </NavLink>
              <span className="text-zinc-300" aria-hidden>
                |
              </span>
              <NavLink to="/admin/bookings" className={mobileLink}>
                Bookings
              </NavLink>
              <span className="text-zinc-300" aria-hidden>
                |
              </span>
              <NavLink to="/admin/profile" className={mobileLink}>
                Profile
              </NavLink>
            </nav>
          </header>
          <main className="mx-auto w-full max-w-6xl p-4 pb-24 sm:p-8 sm:pb-28">
            <Outlet />
          </main>
        </div>
      </div>
      <AiAssistantFab />
    </div>
  )
}
