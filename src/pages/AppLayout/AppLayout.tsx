import { useRef, ViewTransition } from 'react'
import { usePrefetchQuery } from '@tanstack/react-query'
import { Button } from '@/components/ui/Button/Button'
import { Icon } from '@/components/ui/Icon/Icon'
import { NoticeDot } from '@/components/ui/NoticeDot/NoticeDot'
import { ThemeSwitch } from '@/components/ui/ThemeSwitch/ThemeSwitch'
import { AppShell } from '@/components/blocks/AppShell/AppShell'
import { NewSheet, type NewSheetHandle } from '@/components/blocks/NewSheet/NewSheet'
import { OpenNewSheet, type NewSheetAction } from '@/components/shared/openNewSheet'
import { OfflineNotice } from '@/components/blocks/OfflineNotice/OfflineNotice'
import { Sidebar, type NavGroup } from '@/components/blocks/Sidebar/Sidebar'
import { TabBar, type NavItem } from '@/components/blocks/TabBar/TabBar'
import { useAuth } from '@/data/auth'
import { binsQuery, pickupsQuery } from '@/data/bins'
import { useServerReachable } from '@/data/connection'
import { peopleQuery, useCompanion, usePeople } from '@/data/people'
import { projectLimits, projectsQuery, useProjects } from '@/data/projects'
import { useRealtime } from '@/data/realtime'
import { useModules, useSetup, useUpdate } from '@/data/settings'
import { recurringCostsQuery, useRecurringCosts } from '@/data/recurringCosts'
import { recurringTasksQuery, useRecurringTasks } from '@/data/recurringTasks'
import { floorsQuery, roomsQuery } from '@/data/rooms'
import { useWaitingWrites } from '@/data/saveChange'
import { shoppingQuery, useShopping } from '@/data/shopping'
import { todoLimits, useTodos } from '@/data/todos'
import { useOnline } from '@/hooks/useOnline'
import { useCameFrom } from '@/hooks/useCameFrom'
import { useTheme } from '@/hooks/useTheme'
import { useThisDevice } from '@/hooks/useThisDevice'
import { useToday } from '@/hooks/useToday'
import { useWinter } from '@/hooks/useWinter'
import {
  Navigate,
  Outlet,
  ScrollRestoration,
  useLocation,
  useMatches,
  useNavigate,
} from 'react-router'
import { useBinsCard } from '@/hooks/useBinsCard'
import { backLabel, type BackTarget } from '@/lib/backLabel'
import { countOpenRows } from '@/lib/bins/cardRows'
import { isSoonCancellable } from '@/lib/costs/contract'
import { upcoming } from '@/lib/recurring/upcoming'
import { moduleAt, modules, type ModuleKey } from '@/lib/modules'
import { countToBuy } from '@/lib/shopping/order'
import { UPDATE_NOTICE } from '@/lib/update'
import { moduleGroups, moduleLooks } from '@/pages/moduleLooks'
import { SaveFailures } from '@/pages/SaveFailures/SaveFailures'
import { NewVersionNotice } from '@/pages/NewVersionNotice/NewVersionNotice'
import { ModuleOff } from './ModuleOff'
import { countOpen } from '@/lib/todos/order'

export type ShellHandle = {
  back: BackTarget
  title?: string
  leading?: 'back' | 'close'
}

function isShellHandle(handle: unknown): handle is ShellHandle {
  return typeof handle === 'object' && handle !== null && 'back' in handle
}

// A request without a session would cache an empty list
export function AppLayout() {
  const { signedIn } = useAuth()
  const location = useLocation()

  if (!signedIn) {
    const from = location.pathname + location.search + location.hash
    return <Navigate to="/login" replace state={{ from }} />
  }

  return <SetupDone />
}

function SetupDone() {
  const { completed } = useSetup()
  const device = useThisDevice()
  if (!completed) return <Navigate to="/setup/modules" replace />
  if (device.open) return <Navigate to="/setup/device" replace />
  return <AppFrame />
}

function AppFrame() {
  usePrefetchQuery(shoppingQuery)
  usePrefetchQuery(peopleQuery)
  usePrefetchQuery(roomsQuery)
  usePrefetchQuery(floorsQuery)
  usePrefetchQuery(binsQuery)
  usePrefetchQuery(pickupsQuery)
  usePrefetchQuery(recurringTasksQuery)
  usePrefetchQuery(projectsQuery)
  usePrefetchQuery(recurringCostsQuery)
  useRealtime()
  const reachable = useServerReachable()
  const online = useOnline()
  const waiting = useWaitingWrites()
  const { theme, toggleTheme } = useTheme()
  useWinter()
  const handle = useMatches()
    .map((match) => match.handle)
    .findLast(isShellHandle)
  const location = useLocation()
  const cameFrom = useCameFrom()
  const navigate = useNavigate()
  const { todos, addTodo } = useTodos()
  const { items: shoppingItems, addItem } = useShopping()
  const { addProject } = useProjects()
  const newSheet = useRef<NewSheetHandle>(null)
  const openNewSheet = (action: NewSheetAction | null) => newSheet.current?.open(action)

  const openTodos = countOpen(todos)
  const toBuy = countToBuy(shoppingItems)

  const openBinRows = countOpenRows(useBinsCard().rows)
  const { tasks } = useRecurringTasks()
  const today = useToday()
  const upcomingTasks = upcoming(tasks, todos, today).length
  const { costs } = useRecurringCosts()
  const soonCancellable = costs.filter((cost) => isSoonCancellable(cost, today)).length
  const { people, signedInPerson } = usePeople()
  const companion = useCompanion()

  const { isOn } = useModules()
  const counts: Record<ModuleKey, number | undefined> = {
    shopping: toBuy,
    recurring: upcomingTasks,
    bins: openBinRows,
    projects: undefined,
    costs: soonCancellable,
  }
  const moduleItem = (key: ModuleKey): NavItem => ({
    to: `/${key}`,
    label: moduleLooks[key].label,
    icon: moduleLooks[key].icon,
    count: counts[key],
  })
  const offModule = moduleAt(modules, location.pathname)
  const newActions: NewSheetAction[] = [
    'todo',
    ...(isOn('shopping') ? (['shopping'] as const) : []),
    ...(isOn('projects') ? (['project'] as const) : []),
  ]

  const updateNotice = useUpdate() === null ? undefined : UPDATE_NOTICE
  const overview: NavItem = { to: '/', label: 'Übersicht', icon: 'house' }
  const todosItem: NavItem = {
    to: '/todos',
    label: 'Todos',
    icon: 'check-square',
    count: openTodos,
  }
  const devItems: NavItem[] = import.meta.env.DEV
    ? [{ to: '/dev/components', label: 'Komponenten', icon: 'puzzle-piece' }]
    : []
  const tabItems: NavItem[] = [
    overview,
    todosItem,
    ...(isOn('shopping') ? [moduleItem('shopping')] : []),
    {
      to: '/more',
      label: 'Mehr',
      icon: 'squares-four',
      notice: updateNotice,
      activeOn: [
        ...modules.filter(({ key }) => key !== 'shopping').map(({ key }) => `/${key}`),
        '/settings',
      ],
    },
    ...devItems,
  ]
  const allGroups: NavGroup[] = [
    ...moduleGroups.map((group) => ({
      title: group.title,
      items: [
        ...(group.title === 'Alltag' ? [overview, todosItem] : []),
        ...group.modules.filter(isOn).map(moduleItem),
      ],
    })),
    {
      items: [
        ...devItems,
        { to: '/settings', label: 'Einstellungen', icon: 'gear', notice: updateNotice },
      ],
    },
  ]
  const sidebarGroups = allGroups.filter((group) => group.items.length > 0)

  const back = handle?.back && (cameFrom ?? handle.back)
  const closes = handle?.leading === 'close'
  const leading = back && (
    <Button to={back} size="icon" aria-label={closes ? 'Schließen' : backLabel(back)}>
      <Icon name={closes ? 'x' : 'caret-left'} />
    </Button>
  )

  const actions = (
    <>
      {location.pathname === '/' && (
        <Button
          to="/settings"
          size="icon"
          aria-label={updateNotice ? `Einstellungen, ${updateNotice}` : 'Einstellungen'}
        >
          <Icon name="gear" />
          {updateNotice && <NoticeDot label={updateNotice} size="m" placement="corner" />}
        </Button>
      )}
      <ThemeSwitch theme={theme} onToggleTheme={toggleTheme} />
    </>
  )

  return (
    <>
      {/* Scrolls in the same commit so the view transition captures the new page at the top */}
      <ScrollRestoration />
      <AppShell
        tabBar={
          <TabBar
            items={tabItems}
            action={
              <Button
                variant="primary"
                size="main"
                aria-label="Neu anlegen"
                onClick={() => openNewSheet(null)}
              >
                <Icon name="plus" size="l" />
              </Button>
            }
          />
        }
        sidebar={
          <Sidebar
            groups={sidebarGroups}
            footer={<ThemeSwitch theme={theme} onToggleTheme={toggleTheme} variant="labelled" />}
            person={signedInPerson}
            householdSize={people.length}
          />
        }
        actions={actions}
        leading={leading}
        title={handle?.title}
        notice={
          !reachable && <OfflineNotice online={online} waiting={waiting} companion={companion} />
        }
        page={location.pathname}
        companion={companion}
      >
        <ViewTransition key={location.pathname} update="none">
          <OpenNewSheet value={openNewSheet}>
            {offModule !== null && !isOn(offModule) ? <ModuleOff module={offModule} /> : <Outlet />}
          </OpenNewSheet>
        </ViewTransition>
      </AppShell>
      {/* Outside the tab bar, which the desktop hides */}
      <NewSheet
        ref={newSheet}
        actions={newActions}
        todoMaxLength={todoLimits.title}
        projectMaxLength={projectLimits.title}
        onAddTodo={(title) => void navigate(`/todos/${addTodo(title)}`)}
        onAddShopping={(entry) => void navigate(`/shopping/${addItem(entry)}`)}
        onAddProject={(title) => void navigate(`/projects/${addProject(title)}`)}
      />
      <SaveFailures />
      <NewVersionNotice />
    </>
  )
}
