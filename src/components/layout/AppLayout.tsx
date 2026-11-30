import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Menu,
  Settings2,
  LogOut,
  HeartPulse,
  UserRound,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useUiStore } from '@/stores/ui-store'
import { authClient } from '@/lib/auth-client'
import { cn } from '@/lib/cn'
import { queryClient } from '@/lib/query-client'
import { buildMenuTree, menuIcon, type MeMenuItem } from '@/lib/menu'
import { useMe } from '@/lib/permissions'
import { WorkspaceSelector } from './WorkspaceSelector'

const linkClass =
  (collapsed: boolean) =>
  ({ isActive }: { isActive: boolean }) =>
    cn(
      'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-white/70 transition hover:bg-white/8 hover:text-white',
      collapsed && 'md:justify-center md:px-0',
      isActive && 'bg-white/12 text-white',
    )

function SidebarLink({ item, nested }: { item: MeMenuItem; nested?: boolean }) {
  const Icon = menuIcon(item.icon)
  const collapsed = useUiStore((state) => state.sidebarHidden)
  return (
    <NavLink
      to={item.path ?? '/'}
      className={linkClass(collapsed)}
      title={item.label}
    >
      <Icon className={cn(nested ? 'size-4' : 'size-[18px]')} />
      <span className={cn(collapsed && 'md:hidden')}>{item.label}</span>
    </NavLink>
  )
}

const devLink = { path: '/dev/chips', label: 'Componentes' }

function SidebarGroup({
  group,
  items,
}: {
  group: MeMenuItem
  items: MeMenuItem[]
}) {
  const { pathname } = useLocation()
  const withDevLink = items.some((child) => child.path?.startsWith('/ajustes/'))
  const containsActive =
    items.some(
      (child) =>
        child.path !== null &&
        (pathname === child.path || pathname.startsWith(`${child.path}/`)),
    ) ||
    (withDevLink && pathname.startsWith(devLink.path))
  const [toggled, setToggled] = useState<boolean | null>(null)
  const open = toggled ?? containsActive
  const Icon = menuIcon(group.icon)
  const collapsed = useUiStore((state) => state.sidebarHidden)
  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setToggled(!open)}
        title={group.label}
        className={cn(
          'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-white/70 transition hover:bg-white/8 hover:text-white',
          collapsed && 'md:justify-center md:px-0',
        )}
      >
        <Icon className="size-[18px]" />
        <span className={cn('flex-1 text-left', collapsed && 'md:hidden')}>
          {group.label}
        </span>
        <ChevronDown
          className={cn(
            'size-4 transition',
            open && 'rotate-180',
            collapsed && 'md:hidden',
          )}
          aria-hidden="true"
        />
      </button>
      {open && (
        <div
          className={cn(
            'mt-1 ml-4 grid gap-1 border-l border-white/10 pl-2',
            collapsed && 'md:ml-0 md:border-l-0 md:pl-0',
          )}
        >
          {items.map((child) => (
            <SidebarLink key={child.id} item={child} nested />
          ))}
          {withDevLink && (
            <NavLink
              to={devLink.path}
              className={linkClass(collapsed)}
              title={devLink.label}
            >
              <Settings2 className="size-4" />
              <span className={cn(collapsed && 'md:hidden')}>
                {devLink.label}
              </span>
            </NavLink>
          )}
        </div>
      )}
    </div>
  )
}

/** Sidebar navigation built from the menu the API grants to the user's role. */
function SidebarNav() {
  const { data: me, isPending } = useMe()
  if (isPending) return null
  const tree = buildMenuTree(me?.menu ?? [])
  return (
    <nav className="grid gap-1" aria-label="Navegación principal">
      {tree.map((item) =>
        item.path === null ? (
          <SidebarGroup key={item.id} group={item} items={item.children} />
        ) : (
          <SidebarLink key={item.id} item={item} />
        ),
      )}
    </nav>
  )
}

export function AppLayout() {
  const { sidebarOpen, toggleSidebar, sidebarHidden, toggleSidebarHidden } =
    useUiStore()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { data: me } = useMe()
  // Reload page data when the user switches branch. The first auto-pick
  // (null -> first branch) is skipped; it happens on load, not on a switch.
  useEffect(() => {
    return useUiStore.subscribe((state, previous) => {
      if (state.activeBranchId === previous.activeBranchId) return
      if (previous.activeBranchId === null) return
      void queryClient.invalidateQueries({
        predicate: (query) =>
          query.queryKey[0] !== 'me' &&
          query.queryKey[0] !== 'my-organizations',
      })
    })
  }, [])
  const signOut = async () => {
    await authClient.signOut()
    // Drop cached /me so the next user never sees this user's menu.
    queryClient.clear()
    navigate('/acceso', { replace: true })
  }
  return (
    <div className={cn('text-ink pd-shell h-screen overflow-hidden')}>
      <aside
        className={cn(
          'bg-petroleo fixed inset-y-0 left-0 z-30 flex w-64 -translate-x-full flex-col text-white transition-[transform,width] md:translate-x-0',
          sidebarHidden && 'md:w-[72px]',
          sidebarOpen && 'max-md:translate-x-0',
        )}
      >
        <div
          className={cn(
            'flex h-[76px] items-center gap-3 border-b border-white/10 px-6',
            sidebarHidden && 'md:justify-center md:px-0',
          )}
        >
          <span className="grid size-9 place-items-center rounded-xl bg-white/10">
            <HeartPulse className="text-cuidado size-5" />
          </span>
          <div className={cn(sidebarHidden && 'md:hidden')}>
            <div className="font-display text-lg font-bold tracking-tight">
              MAS CARE
            </div>
          </div>
        </div>
        <button
          type="button"
          aria-label={sidebarHidden ? 'Mostrar menú' : 'Ocultar menú'}
          title={sidebarHidden ? 'Mostrar menú' : 'Ocultar menú'}
          onClick={toggleSidebarHidden}
          className="text-petroleo border-border absolute top-6 -right-3.5 hidden size-7 place-items-center rounded-lg border bg-white shadow-sm transition hover:bg-slate-50 md:grid"
        >
          {sidebarHidden ? (
            <ChevronRight className="size-4" />
          ) : (
            <ChevronLeft className="size-4" />
          )}
        </button>
        <div
          className={cn(
            'px-4 pt-4',
            sidebarHidden && 'md:flex md:justify-center md:px-0',
          )}
        >
          <WorkspaceSelector variant="sidebar" collapsed={sidebarHidden} />
        </div>
        <div
          className={cn(
            'sidebar-scroll min-h-0 flex-1 overflow-y-auto px-4 pt-5',
            sidebarHidden && 'md:px-3',
          )}
        >
          <SidebarNav />
        </div>
        <div className={cn('mt-auto px-4 pb-5', sidebarHidden && 'md:px-3')}>
          <div className="grid gap-1 border-t border-white/10 pt-3">
            <NavLink
              to="/perfil"
              aria-label="Mi perfil"
              title="Mi perfil"
              className={cn(
                'flex h-10 w-full items-center gap-3 rounded-lg px-3 text-sm text-white/70 transition hover:bg-white/8 hover:text-white',
                sidebarHidden && 'md:justify-center md:px-0',
              )}
            >
              <UserRound className="size-[18px] shrink-0" />
              <span className={cn('truncate', sidebarHidden && 'md:hidden')}>
                {me?.user.name || 'Mi perfil'}
              </span>
            </NavLink>
            <button
              type="button"
              className={cn(
                'flex h-10 w-full items-center gap-3 rounded-lg px-3 text-sm text-white/70 transition hover:bg-white/8 hover:text-white',
                sidebarHidden && 'md:justify-center md:px-0',
              )}
              aria-label="Cerrar sesión"
              title="Cerrar sesión"
              onClick={signOut}
            >
              <LogOut className="size-[18px]" />
              <span className={cn(sidebarHidden && 'md:hidden')}>
                Cerrar Sesión
              </span>
            </button>
          </div>
        </div>
      </aside>
      <div
        className={cn(
          'flex h-screen flex-col',
          sidebarHidden ? 'md:pl-[72px]' : 'md:pl-64',
        )}
      >
        <header className="border-border z-20 flex h-[76px] shrink-0 items-center border-b bg-white/95 px-5 backdrop-blur md:hidden">
          <Button
            variant="ghost"
            className="-ml-2 size-10 px-0"
            aria-label="Abrir menú"
            onClick={toggleSidebar}
          >
            <Menu className="size-5" />
          </Button>
        </header>
        <main
          className={cn(
            'app-scroll mx-auto min-h-0 w-full flex-1 overflow-y-auto px-5 py-8 md:px-8 lg:px-10',
            pathname.startsWith('/tratamientos')
              ? 'max-w-[1800px]'
              : 'max-w-[1440px]',
          )}
        >
          <Outlet />
        </main>
      </div>
      {sidebarOpen && (
        <button
          aria-label="Cerrar menú"
          onClick={toggleSidebar}
          className="fixed inset-0 z-20 bg-black/30 md:hidden"
        />
      )}
    </div>
  )
}
