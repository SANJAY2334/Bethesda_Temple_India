import axios from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
})

let cachedCsrfToken = null
let csrfFetchPromise = null

async function getCsrfToken(baseURL) {
  if (cachedCsrfToken) return cachedCsrfToken
  if (!csrfFetchPromise) {
    csrfFetchPromise = axios
      .get('/csrf-token', { baseURL, withCredentials: true })
      .then((res) => {
        cachedCsrfToken = res.data?.csrfToken || null
        return cachedCsrfToken
      })
      .catch(() => null)
      .finally(() => {
        csrfFetchPromise = null
      })
  }
  return csrfFetchPromise
}

api.interceptors.request.use(async (config) => {
  const session = localStorage.getItem('grace_admin_session')
  if (session) {
    try {
      const { token } = JSON.parse(session)
      if (token) config.headers.Authorization = `Bearer ${token}`
    } catch {
      localStorage.removeItem('grace_admin_session')
    }
  }

  // Include CSRF token for mutations
  if (['post', 'put', 'patch', 'delete'].includes(config.method?.toLowerCase())) {
    try {
      const token = await getCsrfToken(config.baseURL || import.meta.env.VITE_API_URL || '/api')
      if (token) {
        config.headers['X-CSRF-Token'] = token
      }
    } catch {
      // Allow request to proceed
    }
  }

  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('grace_admin_session')
      if (
        typeof window !== 'undefined' &&
        window.location.pathname.startsWith('/admin') &&
        window.location.pathname !== '/admin/login'
      ) {
        window.location.href = '/admin/login?expired=true'
      }
    }
    return Promise.reject(error)
  },
)
