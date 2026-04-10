export type CalendarView = 'week' | 'day'

export function useCalendar() {
  const currentDate = ref(new Date())
  const view = ref<CalendarView>('week')

  const weekStart = computed(() => {
    const d = new Date(currentDate.value)
    const day = d.getDay()
    const diff = day === 0 ? -6 : 1 - day // Monday start
    d.setDate(d.getDate() + diff)
    d.setHours(0, 0, 0, 0)
    return d
  })

  const weekEnd = computed(() => {
    const d = new Date(weekStart.value)
    d.setDate(d.getDate() + 6)
    return d
  })

  const dateRange = computed(() => ({
    from: formatDate(view.value === 'week' ? weekStart.value : currentDate.value),
    to: formatDate(view.value === 'week' ? weekEnd.value : currentDate.value),
  }))

  const weekDays = computed(() => {
    const days = []
    for (let i = 0; i < 7; i++) {
      const d = new Date(weekStart.value)
      d.setDate(d.getDate() + i)
      days.push(d)
    }
    return days
  })

  function goToday() {
    currentDate.value = new Date()
  }

  function goNext() {
    const d = new Date(currentDate.value)
    if (view.value === 'week') {
      d.setDate(d.getDate() + 7)
    } else {
      d.setDate(d.getDate() + 1)
    }
    currentDate.value = d
  }

  function goPrev() {
    const d = new Date(currentDate.value)
    if (view.value === 'week') {
      d.setDate(d.getDate() - 7)
    } else {
      d.setDate(d.getDate() - 1)
    }
    currentDate.value = d
  }

  function setDate(date: Date) {
    currentDate.value = date
  }

  return {
    currentDate: readonly(currentDate),
    view,
    weekStart,
    weekEnd,
    weekDays,
    dateRange,
    goToday,
    goNext,
    goPrev,
    setDate,
  }
}

function formatDate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
