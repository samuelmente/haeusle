import { StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import '@/styles/fonts.css'
import '@/styles/tokens.css'
import '@/styles/base.css'

import { QueryClientProvider } from '@tanstack/react-query'
import { createBrowserRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { watchForUpdate } from '@/data/appUpdate'
import { queryClient } from '@/data/queryClient'
import { startData } from '@/data/start'

import { AppLayout, type ShellHandle } from '@/pages/AppLayout/AppLayout'
import { AppStart } from '@/pages/AppStart/AppStart'

import { BinDetailPage } from '@/pages/BinDetailPage/BinDetailPage'
import { BinsImportPage } from '@/pages/BinsImportPage/BinsImportPage'
import { BinsPage } from '@/pages/BinsPage/BinsPage'
import { CategoriesPage } from '@/pages/CategoriesPage/CategoriesPage'
import { HomePage } from '@/pages/HomePage/HomePage'
import { LoginPage } from '@/pages/LoginPage/LoginPage'
import { MorePage } from '@/pages/MorePage/MorePage'
import { NotFoundPage } from '@/pages/NotFoundPage/NotFoundPage'
import { ProjectPage } from '@/pages/ProjectPage/ProjectPage'
import { ProjectsPage } from '@/pages/ProjectsPage/ProjectsPage'
import { RecurringPage } from '@/pages/RecurringPage/RecurringPage'
import { RecurringTaskPage } from '@/pages/RecurringTaskPage/RecurringTaskPage'
import { RoomDetailPage } from '@/pages/RoomDetailPage/RoomDetailPage'
import { PeoplePage } from '@/pages/PeoplePage/PeoplePage'
import { RoomsSettingsPage } from '@/pages/RoomsSettingsPage/RoomsSettingsPage'
import { FloorsEditor } from '@/pages/editors/FloorsEditor/FloorsEditor'
import { ShoppingDetailPage } from '@/pages/ShoppingDetailPage/ShoppingDetailPage'
import { PasswordPage } from '@/pages/PasswordPage/PasswordPage'
import { SettingsPage } from '@/pages/SettingsPage/SettingsPage'
import { ShoppingPage } from '@/pages/ShoppingPage/ShoppingPage'
import { TodosPage } from '@/pages/TodosPage/TodosPage'
import { TodoDetailPage } from '@/pages/TodoDetailPage/TodoDetailPage'
import { AppearancePage } from '@/pages/AppearancePage/AppearancePage'
import { DataPage } from '@/pages/DataPage/DataPage'
import { ModulesPage } from '@/pages/ModulesPage/ModulesPage'
import { NotificationsPage } from '@/pages/NotificationsPage/NotificationsPage'
import { ProfilePage } from '@/pages/ProfilePage/ProfilePage'
import { ShortcutsPage } from '@/pages/ShortcutsPage/ShortcutsPage'
import { CostPage } from '@/pages/CostPage/CostPage'
import { CostsPage } from '@/pages/CostsPage/CostsPage'
import { ErrorPage } from '@/pages/ErrorPage/ErrorPage'
import { FirstPersonPage } from '@/pages/FirstPersonPage/FirstPersonPage'
import { DeviceSetup, SetupLayout, SetupStep } from '@/pages/SetupPage/SetupPage'
import { SetupFloors, SetupRoom } from '@/pages/SetupPage/SetupSubpages'
import { ErrorTriggerPage } from '@/pages/dev/ErrorTriggerPage/ErrorTriggerPage'

const router = createBrowserRouter([
  {
    path: '/',
    Component: AppLayout,
    ErrorBoundary: ErrorPage,
    children: [
      {
        ErrorBoundary: ErrorPage,
        children: [
          { index: true, Component: HomePage },
          { path: 'todos', Component: TodosPage },
          { path: 'shopping', Component: ShoppingPage },
          {
            path: 'shopping/:id',
            Component: ShoppingDetailPage,
            handle: { title: 'Einkauf', back: '/shopping' } satisfies ShellHandle,
          },
          {
            path: 'todos/:id',
            Component: TodoDetailPage,
            handle: { title: 'Todo', back: '/todos' } satisfies ShellHandle,
          },
          { path: 'more', Component: MorePage },
          {
            path: 'bins',
            Component: BinsPage,
            handle: { back: '/more' } satisfies ShellHandle,
          },
          {
            path: 'recurring',
            Component: RecurringPage,
            handle: { back: '/more' } satisfies ShellHandle,
          },
          {
            path: 'projects',
            Component: ProjectsPage,
            handle: { back: '/more' } satisfies ShellHandle,
          },
          {
            path: 'costs',
            Component: CostsPage,
            handle: { back: '/more' } satisfies ShellHandle,
          },
          {
            path: 'projects/:id',
            Component: ProjectPage,
            handle: { title: 'Projekt', back: '/projects' } satisfies ShellHandle,
          },
          {
            path: 'costs/new',
            Component: CostPage,
            handle: { title: 'Fixkosten', back: '/costs' } satisfies ShellHandle,
          },
          {
            path: 'costs/:id',
            Component: CostPage,
            handle: { title: 'Fixkosten', back: '/costs' } satisfies ShellHandle,
          },
          {
            path: 'recurring/new',
            Component: RecurringTaskPage,
            handle: { title: 'Wiederkehrend', back: '/recurring' } satisfies ShellHandle,
          },
          {
            path: 'recurring/:id',
            Component: RecurringTaskPage,
            handle: { title: 'Wiederkehrend', back: '/recurring' } satisfies ShellHandle,
          },
          {
            path: 'bins/import',
            Component: BinsImportPage,
            handle: {
              title: 'Müllkalender',
              back: '/bins',
              leading: 'close',
            } satisfies ShellHandle,
          },
          {
            path: 'bins/:id',
            Component: BinDetailPage,
            handle: { title: 'Müll', back: '/bins' } satisfies ShellHandle,
          },
          {
            path: 'settings',
            Component: SettingsPage,
            handle: { back: '/' } satisfies ShellHandle,
          },
          {
            path: 'settings/profile',
            Component: ProfilePage,
            handle: { title: 'Einstellungen', back: '/settings' } satisfies ShellHandle,
          },
          {
            path: 'settings/appearance',
            Component: AppearancePage,
            handle: { title: 'Einstellungen', back: '/settings' } satisfies ShellHandle,
          },
          {
            path: 'settings/notifications',
            Component: NotificationsPage,
            handle: { title: 'Einstellungen', back: '/settings' } satisfies ShellHandle,
          },
          {
            path: 'settings/shortcuts',
            Component: ShortcutsPage,
            handle: { title: 'Einstellungen', back: '/settings' } satisfies ShellHandle,
          },
          {
            path: 'settings/modules',
            Component: ModulesPage,
            handle: { title: 'Einstellungen', back: '/settings' } satisfies ShellHandle,
          },
          {
            path: 'settings/data',
            Component: DataPage,
            handle: { title: 'Einstellungen', back: '/settings' } satisfies ShellHandle,
          },
          {
            path: 'settings/password',
            Component: PasswordPage,
            handle: { title: 'Einstellungen', back: '/settings' } satisfies ShellHandle,
          },
          {
            path: 'settings/people',
            Component: PeoplePage,
            handle: { title: 'Einstellungen', back: '/settings' } satisfies ShellHandle,
          },
          {
            path: 'settings/rooms',
            Component: RoomsSettingsPage,
            handle: { title: 'Einstellungen', back: '/settings' } satisfies ShellHandle,
          },
          {
            path: 'settings/rooms/floors',
            Component: FloorsEditor,
            handle: { title: 'Räume', back: '/settings/rooms' } satisfies ShellHandle,
          },
          {
            path: 'settings/rooms/:id',
            Component: RoomDetailPage,
            handle: { title: 'Räume', back: '/settings/rooms' } satisfies ShellHandle,
          },
          {
            path: 'settings/categories',
            Component: CategoriesPage,
            handle: { title: 'Einstellungen', back: '/settings' } satisfies ShellHandle,
          },
          {
            path: 'dev',
            children: [
              {
                path: 'components',
                lazy: async () => {
                  const { ComponentsPage } =
                    await import('@/pages/dev/ComponentsPage/ComponentsPage')
                  return { Component: ComponentsPage }
                },
              },
              { path: 'error', Component: ErrorTriggerPage },
            ],
          },
          { path: '*', Component: NotFoundPage },
        ],
      },
    ],
  },
  // Not lazy: a separate chunk would leave a blank gap after the loading screen
  { path: '/login', Component: LoginPage, ErrorBoundary: ErrorPage },
  { path: '/einrichtung', Component: FirstPersonPage, ErrorBoundary: ErrorPage },
  {
    path: '/setup',
    Component: SetupLayout,
    ErrorBoundary: ErrorPage,
    children: [
      { path: 'device', Component: DeviceSetup },
      { path: 'rooms/floors', Component: SetupFloors },
      { path: 'rooms/:id', Component: SetupRoom },
      { path: ':step?', Component: SetupStep },
    ],
  },
])

const rootElement = document.getElementById('root')
if (!rootElement) {
  throw new Error('Missing #root element in index.html')
}

const { cached, sessionCheck } = await startData()

createRoot(rootElement, {
  // Safari skips view transitions in the background. React only suppresses Chrome's version of the error
  onRecoverableError: (error) => {
    const skipped =
      error instanceof DOMException &&
      error.name === 'InvalidStateError' &&
      document.visibilityState === 'hidden'
    if (!skipped) reportError(error)
  },
}).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <Suspense fallback={null}>
        <AppStart cached={cached} sessionCheck={sessionCheck}>
          <RouterProvider router={router} />
        </AppStart>
      </Suspense>
    </QueryClientProvider>
  </StrictMode>,
)

// In development the worker would serve stale files instead of Vite's
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker
    .register('/sw.js', { type: 'module' })
    .then((registration) => {
      watchForUpdate(registration)
      navigator.serviceWorker.addEventListener(
        'message',
        (event: MessageEvent<{ open: string }>) => {
          void router.navigate(event.data.open)
        },
      )
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') void registration.update()
      })
    })
    .catch((error: unknown) => console.warn('Service worker not registered', error))
}
