export default defineEventHandler(async (event) => {
  requireAuth(event)
  return addGame(parseInput(await readBody(event)))
})
