// CaptureMoments API client
// In dev, Vite proxies /api -> http://localhost:5000
// In production build, set VITE_API_URL to your Flask server URL
const API_BASE = import.meta.env.VITE_API_URL || '/api'

function getToken() {
  return localStorage.getItem('cm_token') || ''
}

async function request(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) }
  const token = getToken()
  if (token) headers['Authorization'] = `Bearer ${token}`
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`)
  }
  return data
}

export const api = {
  health: () => request('/health'),
  categories: () => request('/categories'),
  createCategory: (payload) => request('/categories', { method: 'POST', body: JSON.stringify(payload) }),
  deleteCategory: (id) => request(`/categories/${id}`, { method: 'DELETE' }),

  register: (payload) => request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => request('/auth/me'),
  updateUser: (id, payload) => request(`/users/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),

  photographers: (params = {}) => {
    const q = new URLSearchParams(params).toString()
    return request(`/photographers${q ? `?${q}` : ''}`)
  },
  photographer: (id) => request(`/photographers/${id}`),
  updatePhotographerProfile: (id, payload) => request(`/photographers/${id}/profile`, { method: 'PUT', body: JSON.stringify(payload) }),
  addPortfolioImage: (id, url) => request(`/photographers/${id}/portfolio`, { method: 'POST', body: JSON.stringify({ url }) }),
  deletePortfolioImage: (id, index) => request(`/photographers/${id}/portfolio/${index}`, { method: 'DELETE' }),
  addPackage: (id, payload) => request(`/photographers/${id}/packages`, { method: 'POST', body: JSON.stringify(payload) }),
  deletePackage: (id, pkgId) => request(`/photographers/${id}/packages/${pkgId}`, { method: 'DELETE' }),
  updateAvailability: (id, availability) => request(`/photographers/${id}/availability`, { method: 'PUT', body: JSON.stringify({ availability }) }),
  photographerStats: (id) => request(`/photographers/${id}/stats`),

  bookings: (params = {}) => {
    const q = new URLSearchParams(params).toString()
    return request(`/bookings${q ? `?${q}` : ''}`)
  },
  createBooking: (payload) => request('/bookings', { method: 'POST', body: JSON.stringify(payload) }),
  updateBookingStatus: (id, status) => request(`/bookings/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  cancelBooking: (id) => request(`/bookings/${id}`, { method: 'DELETE' }),

  notifications: () => request('/notifications'),
  markNotificationRead: (id) => request(`/notifications/${id}/read`, { method: 'PATCH' }),
  markAllRead: () => request('/notifications/read-all', { method: 'PATCH' }),

  adminStats: () => request('/admin/stats'),
  adminUsers: (role) => request(`/admin/users${role ? `?role=${role}` : ''}`),
  adminUpdatePhotographerStatus: (id, status) => request(`/admin/photographers/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  adminDeleteUser: (id) => request(`/admin/users/${id}`, { method: 'DELETE' }),
  adminBookings: (status) => request(`/admin/bookings${status ? `?status=${status}` : ''}`),
  adminActivities: () => request('/admin/activities'),
}

export function formatINR(n) {
  return '₹' + Number(n || 0).toLocaleString('en-IN')
}

export function formatDate(d) {
  if (!d) return ''
  try {
    return new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
  } catch {
    return d
  }
}
