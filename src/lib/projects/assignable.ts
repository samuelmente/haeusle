import { groupShoppingItems } from '@/lib/shopping/order'
import {
  shoppingRowView,
  type ShoppingRowContext,
  type ShoppingRowView,
  type ViewableShoppingItem,
} from '@/lib/shopping/rowView'
import { groupTodos } from '@/lib/todos/order'
import { todoRowView, type TodoRowContext, type ViewableTodo } from '@/lib/todos/rowView'

type AssignableEmphasis = 'urgent' | 'soon'

type AssignableDetail = {
  label: string
  emphasis: AssignableEmphasis | null
}

type AssignableEntry = {
  id: string
  title: string
  details: AssignableDetail[]
}

type FreeTodo = ViewableTodo & { id: string; recurring_task: string | null }

type FreeItem<I> = ViewableShoppingItem<I> & { id: string; project: string | null }

export function assignableTodos<P extends { id: string }>(
  todos: readonly FreeTodo[],
  context: TodoRowContext<P>,
): AssignableEntry[] {
  const free = groupTodos(
    todos.filter(
      (todo) => todo.completed_at === null && todo.project === null && todo.recurring_task === null,
    ),
    context.today,
  )
  return [...free.now, ...free.next, ...free.later].map((todo) => {
    const { title, due, place } = todoRowView(todo, context)
    return {
      id: todo.id,
      title,
      details: [
        ...detail(due?.label ?? null, due?.urgent ? 'urgent' : null),
        ...place.flatMap((part) => detail(part)),
      ],
    }
  })
}

export function assignableItems<P extends { id: string }, I extends string>(
  items: readonly FreeItem<I>[],
  context: ShoppingRowContext<P, I>,
): AssignableEntry[] {
  const free = groupShoppingItems(items.filter((item) => item.project === null))
  return [...free.toBuy, ...free.onTheWay, ...free.wishes].map((item) => ({
    id: item.id,
    title: item.title,
    details: itemDetails(shoppingRowView(item, context)),
  }))
}

function itemDetails(view: ShoppingRowView<unknown, unknown>): AssignableDetail[] {
  switch (view.status) {
    case 'to_buy':
      return [...detail(view.shop?.label ?? null), ...detail(view.room)]
    case 'ordered':
      return [
        ...detail('Unterwegs'),
        ...detail(view.delivery?.label ?? null, view.delivery?.soon ? 'soon' : null),
      ]
    case 'wish':
      return [...detail('Wunsch'), ...detail(view.room)]
    case 'arrived':
      return detail(view.room)
  }
}

function detail(
  label: string | null,
  emphasis: AssignableEmphasis | null = null,
): AssignableDetail[] {
  return label === null ? [] : [{ label, emphasis }]
}
