export default defineEventHandler(async (event) =>
  updateGame(getRouterParam(event, 'id')!, parseInput(await readBody(event)))
)
