export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const { password } = await readBody(event)

  if (password === config.appPassword) {
    setCookie(event, 'auth', 'true', { httpOnly: false, maxAge: 60 * 60 * 24 * 7 })
    return { ok: true }
  }

  throw createError({ statusCode: 401, statusMessage: 'Invalid password' })
})
