export default defineEventHandler(async (event) => addGame(parseInput(await readBody(event))))
