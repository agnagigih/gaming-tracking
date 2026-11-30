export default defineEventHandler(async (event) => {
  await deleteGame(getRouterParam(event, 'id')!)
  return { ok: true }
})
