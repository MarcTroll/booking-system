export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const result = await runTask('players:sync')
  return result
})
