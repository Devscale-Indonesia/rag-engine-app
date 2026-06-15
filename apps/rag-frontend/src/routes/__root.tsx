import { HeadContent, Link, Outlet, Scripts, createRootRoute } from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { TanStackDevtools } from '@tanstack/react-devtools'
import { BookOpen, FileStack, Library, Search } from 'lucide-react'

import appCss from '../styles.css?url'
import { UploadMenu } from '../components/UploadMenu'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        title: 'RAG Engine',
      },
    ],
    links: [
      {
        rel: 'stylesheet',
        href: appCss,
      },
    ],
  }),
  component: AppLayout,
  shellComponent: RootDocument,
})

const navItems = [
  { to: '/', label: 'Documents', icon: Library },
  { to: '/documents', label: 'Pages', icon: FileStack },
  { to: '/search', label: 'Search', icon: Search },
  { to: '/docs', label: 'Docs', icon: BookOpen },
] as const

function AppLayout() {
  return (
    <main className="min-h-screen bg-zinc-100 text-zinc-950">
      <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="text-base font-semibold tracking-normal text-zinc-950">
            RAG Engine
          </Link>

          <nav className="flex items-center gap-1 rounded-md bg-zinc-100 p-1">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: item.to === '/' }}
                activeProps={{
                  className: 'bg-white text-zinc-950 shadow-sm',
                }}
                inactiveProps={{
                  className: 'text-zinc-600 hover:text-zinc-950',
                }}
                className="inline-flex h-9 items-center gap-2 rounded px-3 text-sm font-medium transition"
              >
                <item.icon size={15} aria-hidden="true" />
                {item.label}
              </Link>
            ))}
          </nav>

          <UploadMenu />
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Outlet />
      </div>
    </main>
  )
}

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <TanStackDevtools
          config={{
            position: 'bottom-right',
          }}
          plugins={[
            {
              name: 'Tanstack Router',
              render: <TanStackRouterDevtoolsPanel />,
            },
          ]}
        />
        <Scripts />
      </body>
    </html>
  )
}
