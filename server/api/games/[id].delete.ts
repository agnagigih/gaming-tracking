export default defineEventHandler(async (event) => {
  requireAuth(event)
  await deleteGame(getRouterParam(event, 'id')!)
  return { ok: true }
})
