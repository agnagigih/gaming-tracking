export default defineEventHandler(async (event) => {
  requireAuth(event)
  return updateGame(getRouterParam(event, 'id')!, parseInput(await readBody(event)))
})
