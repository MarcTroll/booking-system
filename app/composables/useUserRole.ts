export function useUserRole() {
  const { data, status } = useFetch('/api/auth/me')

  const isAdmin = computed(() => data.value?.role === 'admin')
  const isAuthenticated = computed(() => status.value === 'success' && !!data.value)
  const user = computed(() => data.value)
  const profiles = computed(() => data.value?.profiles || [])

  return { user, isAdmin, isAuthenticated, profiles, status }
}
