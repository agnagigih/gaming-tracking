export function requireAuth(event: any) {
  const auth = getCookie(event, 'auth')
  if (!auth) {
    throw createError({ statusCode: 401, statusMessage: 'Not authenticated' })
  }
}
