export default defineEventHandler((event) => {
  const url = getRequestURL(event)
  const pathname = url.pathname

  // Allow login page, auth endpoints, and static assets
  if (pathname === '/login' || pathname.startsWith('/api/auth') || pathname.startsWith('/_') || pathname.includes('.')) {
    return
  }

  // Check auth cookie
  const auth = getCookie(event, 'auth')
  if (!auth) {
    // Redirect to login
    return sendRedirect(event, '/login', 302)
  }
})
