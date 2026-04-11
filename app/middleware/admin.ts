export default defineNuxtRouteMiddleware(async () => {
  const { isAdmin, status } = useUserRole()

  if (status.value === 'pending') return

  if (!isAdmin.value) {
    return navigateTo('/')
  }
})
