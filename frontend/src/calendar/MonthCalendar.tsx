import { useMemo, useState } from 'react'
import type { DragEvent } from 'react'
import {
  dateKey,
  normalizeDate,
  toDateOnly,
  WEEKDAY_LABELS,
} from './dateUtils'
import { getTaskTagPillStyle } from '../utils/tagColors'

type TaskStatus = 'todo' | 'in_progress' | 'review' | 'completed'

type MonthTask = {
  id: number
  title: string
  status: TaskStatus
  starts_at: string | null
  deadline: string | null
  assigned_user_logins: string[]
  tags: { id: number; name: string; color: string }[]
}

const DAY_MS = 24 * 60 * 60 * 1000
const MAX_VISIBLE_TASKS = 4

const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'К выполнению',
  in_progress: 'В работе',
  review: 'На проверке',
  completed: 'Выполнена',
}

function formatDateTime(value: string | null) {
  if (!value) return 'Не задано'
  return new Date(value).toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function taskTooltip(task: MonthTask) {
  const assignee = task.assigned_user_logins.join(', ') || 'Не назначен'
  const tagLine = task.tags.length > 0 ? task.tags.map((t) => t.name).join(', ') : 'Без тегов'
  return `${task.title}\n${STATUS_LABELS[task.status]}\nТеги: ${tagLine}\nДедлайн: ${formatDateTime(task.deadline)}\nИсполнитель: ${assignee}`
}

function shortTitle(title: string, max = 22) {
  const trimmed = title.trim()
  if (trimmed.length <= max) return trimmed
  return `${trimmed.slice(0, max - 1)}…`
}

function buildTasksByDate(tasks: MonthTask[], gridDates: Date[]) {
  const map = new Map<string, MonthTask[]>()
  if (gridDates.length === 0) return map

  const gridStart = normalizeDate(gridDates[0])
  const gridEnd = normalizeDate(gridDates[gridDates.length - 1])

  for (const task of tasks) {
    const start = toDateOnly(task.starts_at)
    const end = toDateOnly(task.deadline)
    if (!start || !end) continue

    let cursor = normalizeDate(start)
    const endDate = normalizeDate(end)
    if (endDate < gridStart || cursor > gridEnd) continue

    if (cursor < gridStart) cursor = gridStart
    const clipEnd = endDate > gridEnd ? gridEnd : endDate

    while (cursor <= clipEnd) {
      const key = dateKey(cursor)
      const list = map.get(key) ?? []
      list.push(task)
      map.set(key, list)
      cursor = new Date(cursor.getTime() + DAY_MS)
    }
  }

  for (const [key, list] of map) {
    list.sort((a, b) => {
      const aTime = toDateOnly(a.starts_at)?.getTime() ?? 0
      const bTime = toDateOnly(b.starts_at)?.getTime() ?? 0
      return aTime - bTime || a.id - b.id
    })
    map.set(key, list)
  }

  return map
}

function getRangePosition(task: MonthTask, day: Date) {
  const start = toDateOnly(task.starts_at)
  const end = toDateOnly(task.deadline)
  if (!start || !end) return 'single' as const

  const dayNorm = normalizeDate(day)
  const startNorm = normalizeDate(start)
  const endNorm = normalizeDate(end)
  const isStart = dateKey(dayNorm) === dateKey(startNorm)
  const isEnd = dateKey(dayNorm) === dateKey(endNorm)

  if (isStart && isEnd) return 'single' as const
  if (isStart) return 'start' as const
  if (isEnd) return 'end' as const
  return 'middle' as const
}

type MonthCalendarProps = {
  gridDates: Date[]
  viewMonth: Date
  tasks: MonthTask[]
  selectedTaskId: number | null
  isLoading: boolean
  onSelectTask: (id: number) => void
  onTaskDrop: (event: DragEvent<HTMLDivElement>, day: Date) => void
}

export function MonthCalendar({
  gridDates,
  viewMonth,
  tasks,
  selectedTaskId,
  isLoading,
  onSelectTask,
  onTaskDrop,
}: MonthCalendarProps) {
  const [expandedDays, setExpandedDays] = useState<Set<string>>(() => new Set())

  const tasksByDate = useMemo(() => buildTasksByDate(tasks, gridDates), [tasks, gridDates])

  const rowCount = Math.ceil(gridDates.length / 7)

  if (isLoading) {
    return (
      <div className="month-view-shell month-view-shell--loading" aria-busy="true">
        <div className="month-heading month-heading--sticky">
          {WEEKDAY_LABELS.map((weekday) => (
            <div className="month-weekday" key={weekday}>
              {weekday}
            </div>
          ))}
        </div>
        <div className="month-skeleton-grid">
          {Array.from({ length: 35 }).map((_, i) => (
            <div className="month-skeleton-cell" key={i} />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="month-view-shell">
      <div className="month-heading month-heading--sticky">
        {WEEKDAY_LABELS.map((weekday) => (
          <div className="month-weekday" key={weekday}>
            {weekday}
          </div>
        ))}
      </div>

      <div
        className="month-grid"
        style={{ gridTemplateRows: `repeat(${rowCount}, minmax(96px, auto))` }}
      >
        {gridDates.map((day) => {
          const key = dateKey(day)
          const dayTasks = tasksByDate.get(key) ?? []
          const isCurrentMonth = day.getMonth() === viewMonth.getMonth()
          const isToday = key === dateKey(new Date())
          const expanded = expandedDays.has(key)
          const visibleTasks = expanded ? dayTasks : dayTasks.slice(0, MAX_VISIBLE_TASKS)
          const hiddenCount = dayTasks.length - visibleTasks.length

          return (
            <div
              key={key}
              className={`month-day-cell ${isCurrentMonth ? '' : 'month-day-cell--muted'} ${isToday ? 'month-day-cell--today' : ''}`}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => onTaskDrop(e, day)}
            >
              <div className="month-day-cell__header">
                <span className="month-day-cell__date">{day.getDate()}</span>
              </div>
              <div className="month-day-cell__tasks">
                {visibleTasks.map((task) => {
                  const rangePos = getRangePosition(task, day)
                  const pillStyle = getTaskTagPillStyle(task.tags, task.title)
                  return (
                    <button
                      key={`${task.id}-${key}`}
                      type="button"
                      data-no-pan
                      title={taskTooltip(task)}
                      className={`month-task-pill month-task-pill--${rangePos} ${selectedTaskId === task.id ? 'month-task-pill--selected' : ''}`}
                      style={pillStyle}
                      draggable
                      onDragStart={(e) => e.dataTransfer.setData('text/plain', String(task.id))}
                      onClick={() => onSelectTask(task.id)}
                    >
                      <span className="month-task-pill__title">{shortTitle(task.title)}</span>
                    </button>
                  )
                })}
                {hiddenCount > 0 && (
                  <button
                    type="button"
                    data-no-pan
                    className="month-day-cell__overflow"
                    onClick={() => setExpandedDays((prev) => new Set(prev).add(key))}
                  >
                    +{hiddenCount} ещё
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {!isLoading && tasks.length === 0 && (
        <p className="month-empty-state">Нет задач в этом периоде.</p>
      )}
    </div>
  )
}
