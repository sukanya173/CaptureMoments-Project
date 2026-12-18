import { useEffect, useState } from 'react'
import { Routes, Route, Link, NavLink, Navigate, useNavigate, useParams, useLocation } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import { api, formatINR, formatDate } from './api'

function localDateKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/* ============================== Shared UI ============================== */

function Logo() {
  return (
    <Link to="/" className="logo">
      <span className="logo-icon">📸</span>
      <span>Capture<span className="text-gradient">Moments</span></span>
    </Link>
  )
}

function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [notifCount, setNotifCount] = useState(0)

  useEffect(() => {
    if (!user) return
    api.notifications().then((list) => setNotifCount(list.filter((n) => !n.read).length)).catch(() => {})
  }, [user])

  function dashboardPath() {
    if (!user) return '/login'
    if (user.role === 'admin') return '/admin/dashboard'
    if (user.role === 'photographer') return '/photographer/dashboard'
    return '/customer/dashboard'
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Logo />
        <nav className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/photographers">Photographers</Link>
          <Link to="/photographers">Categories</Link>
          <Link to="/photographers">How it works</Link>
        </nav>
        <div className="flex-center gap">
          {user ? (
            <>
              <Link to={dashboardPath()} className="btn btn-ghost btn-sm">Dashboard</Link>
              <Link to={dashboardPath().replace('/dashboard', '/notifications')} className="btn btn-ghost btn-sm" style={{ position: 'relative' }}>
                🔔 Notifications
                {notifCount > 0 && (
                  <span style={{ position: 'absolute', top: 2, right: 2, background: '#ef4444', color: '#fff', fontSize: '0.65rem', fontWeight: 800, borderRadius: 999, padding: '1px 6px' }}>{notifCount}</span>
                )}
              </Link>
              <img src={user.avatar} alt={user.name} className="avatar" />
              <button className="btn btn-dark btn-sm" onClick={() => { logout(); navigate('/') }}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Join Now</Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}

function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="grid-4">
          <div>
            <div className="logo" style={{ color: '#fff', marginBottom: 12 }}>
              <span className="logo-icon">📸</span>
              <span>Capture<span className="text-gradient">Moments</span></span>
            </div>
            <p className="small">Connecting you with professional photographers for every occasion — weddings, portraits, events and more.</p>
          </div>
          <div>
            <h4>Explore</h4>
            <Link to="/photographers">Browse Photographers</Link>
            <Link to="/photographers">Wedding Photography</Link>
            <Link to="/photographers">Portrait Sessions</Link>
            <Link to="/photographers">Event Coverage</Link>
          </div>
          <div>
            <h4>For Photographers</h4>
            <Link to="/register">Join as Photographer</Link>
            <Link to="/login">Photographer Login</Link>
            <Link to="/photographers">Pricing</Link>
          </div>
          <div>
            <h4>Support</h4>
            <Link to="/">Help Center</Link>
            <Link to="/">Contact Us</Link>
            <Link to="/">Terms & Privacy</Link>
          </div>
        </div>
        <p className="small center" style={{ marginTop: 36, borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: 20 }}>
          © {new Date().getFullYear()} CaptureMoments. All rights reserved. Made with ❤️ for photographers & customers.
        </p>
      </div>
    </footer>
  )
}

function PublicLayout({ children }) {
  return (
    <>
      <Navbar />
      <main>{children}</main>
      <Footer />
    </>
  )
}

function ProtectedRoute({ children, roles }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) {
    if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />
    if (user.role === 'photographer') return <Navigate to="/photographer/dashboard" replace />
    return <Navigate to="/customer/dashboard" replace />
  }
  return children
}

function DashboardLayout({ children }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [notifCount, setNotifCount] = useState(0)

  useEffect(() => {
    if (!user) return
    api.notifications().then((list) => setNotifCount(list.filter((n) => !n.read).length)).catch(() => {})
  }, [user, location.pathname])

  if (!user) return <Navigate to="/login" replace />

  const base = user.role === 'admin' ? '/admin' : user.role === 'photographer' ? '/photographer' : '/customer'
  const links = user.role === 'admin'
    ? [
        { to: `${base}/dashboard`, label: '📊 Overview', exact: true },
        { to: `${base}/users`, label: '👥 Users' },
        { to: `${base}/photographers`, label: '📸 Photographers' },
        { to: `${base}/bookings`, label: '📅 All Bookings' },
        { to: `${base}/categories`, label: '🏷️ Categories' },
        { to: `${base}/activities`, label: '📈 Activities' },
        { to: `${base}/notifications`, label: `🔔 Notifications${notifCount ? ` (${notifCount})` : ''}` },
        { to: `${base}/settings`, label: '⚙️ Settings' },
      ]
    : user.role === 'photographer'
    ? [
        { to: `${base}/dashboard`, label: '📊 Dashboard', exact: true },
        { to: `${base}/profile`, label: '👤 My Profile' },
        { to: `${base}/portfolio`, label: '🖼️ Portfolio' },
        { to: `${base}/packages`, label: '💎 Packages' },
        { to: `${base}/availability`, label: '📆 Availability' },
        { to: `${base}/bookings`, label: '📅 Bookings' },
        { to: `${base}/notifications`, label: `🔔 Notifications${notifCount ? ` (${notifCount})` : ''}` },
        { to: `${base}/settings`, label: '⚙️ Settings' },
      ]
    : [
        { to: `${base}/dashboard`, label: '📊 Dashboard', exact: true },
        { to: '/photographers', label: '🔍 Find Photographers' },
        { to: `${base}/bookings`, label: '📅 My Bookings' },
        { to: `${base}/notifications`, label: `🔔 Notifications${notifCount ? ` (${notifCount})` : ''}` },
        { to: `${base}/settings`, label: '⚙️ Settings' },
      ]

  return (
    <>
      <Navbar />
      <div className="dashboard">
        <aside className="sidebar">
          <div className="sidebar-user">
            <img src={user.avatar} alt={user.name} />
            <div>
              <strong style={{ color: '#fff', display: 'block' }}>{user.name}</strong>
              <span className="small" style={{ textTransform: 'capitalize' }}>{user.role} account</span>
              {user.role === 'photographer' && user.status && (
                <div style={{ marginTop: 6 }}>
                  <span className={`badge ${user.status === 'approved' ? 'badge-approved' : user.status === 'pending' ? 'badge-pending' : 'badge-rejected'}`}>
                    {user.status === 'approved' ? '✓ Approved' : user.status === 'pending' ? '⏳ Pending approval' : '✕ Rejected'}
                  </span>
                </div>
              )}
            </div>
          </div>
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.exact} className={({ isActive }) => (isActive ? 'active' : '')}>
              {l.label}
            </NavLink>
          ))}
          <button className="side-link" onClick={() => { logout(); navigate('/') }}>🚪 Logout</button>
        </aside>
        <main className="dashboard-main">{children}</main>
      </div>
    </>
  )
}

function StatCard({ icon, bg, value, label }) {
  return (
    <div className="stat-card">
      <div className="icon" style={{ background: bg }}>{icon}</div>
      <div className="value">{value}</div>
      <div className="label">{label}</div>
    </div>
  )
}

function StatusBadge({ status }) {
  const map = { Pending: 'badge-pending', Accepted: 'badge-accepted', Rejected: 'badge-rejected', Cancelled: 'badge-cancelled', Completed: 'badge-completed' }
  return <span className={`badge ${map[status] || 'badge-blue'}`}>{status}</span>
}

function EmptyState({ emoji, title, text, action }) {
  return (
    <div className="empty-state">
      <span className="emoji">{emoji}</span>
      <h3 style={{ color: 'var(--navy-800)' }}>{title}</h3>
      <p>{text}</p>
      {action && <div className="mt">{action}</div>}
    </div>
  )
}

/* ============================== Landing ============================== */

const HERO_IMAGES = [
  'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1493863641943-9b68992a8d07?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=900&q=80',
]

function Landing() {
  const [categories, setCategories] = useState([])
  const [photographers, setPhotographers] = useState([])
  const [heroIdx, setHeroIdx] = useState(0)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    api.categories().then(setCategories).catch(() => {})
    api.photographers().then((list) => setPhotographers(list.slice(0, 3))).catch(() => {})
    const t = setInterval(() => setHeroIdx((i) => (i + 1) % HERO_IMAGES.length), 4000)
    return () => clearInterval(t)
  }, [])

  function doSearch(e) {
    e.preventDefault()
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    if (category) params.set('category', category)
    navigate(`/photographers${params.toString() ? `?${params}` : ''}`)
  }

  return (
    <PublicLayout>
      <section className="hero">
        <div className="container hero-inner">
          <div>
            <span className="badge badge-violet" style={{ marginBottom: 18 }}>✨ India's trusted photography platform</span>
            <h1>Find the perfect photographer for <span className="text-gradient">every moment</span></h1>
            <p>From dreamy weddings to stunning portraits — book verified professional photographers in minutes. Transparent pricing, real reviews, instant booking.</p>
            <div className="flex gap wrap">
              <Link to="/photographers" className="btn btn-primary btn-lg">Browse Photographers →</Link>
              <Link to="/register" className="btn btn-outline btn-lg" style={{ background: 'transparent', color: '#fff', borderColor: 'rgba(255,255,255,0.4)' }}>Join as Photographer</Link>
            </div>
            <div className="hero-stats">
              <div><strong>500+</strong><span>Pro Photographers</span></div>
              <div><strong>12k+</strong><span>Bookings Done</span></div>
              <div><strong>4.8★</strong><span>Average Rating</span></div>
            </div>
          </div>
          <div>
            <img src={HERO_IMAGES[heroIdx]} alt="Photography" className="hero-img" style={{ transition: 'opacity 0.5s' }} />
            <div className="flex-center gap" style={{ justifyContent: 'center', marginTop: 14 }}>
              {HERO_IMAGES.map((_, i) => (
                <button key={i} onClick={() => setHeroIdx(i)} aria-label={`slide ${i + 1}`}
                  style={{ width: i === heroIdx ? 28 : 10, height: 10, borderRadius: 999, border: 'none', background: i === heroIdx ? '#fff' : 'rgba(255,255,255,0.4)', transition: 'all 0.3s' }} />
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="container">
        <form className="search-bar" onSubmit={doSearch}>
          <span style={{ alignSelf: 'center', paddingLeft: 8 }}>🔍</span>
          <input placeholder="Search by name or style..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All Categories</option>
            {categories.map((c) => <option key={c.id} value={c.name}>{c.icon} {c.name}</option>)}
          </select>
          <button className="btn btn-primary" type="submit">Search</button>
        </form>
      </div>

      <section className="section">
        <div className="container">
          <h2 className="section-title center">Photography Categories</h2>
          <p className="section-sub center" style={{ margin: '8px auto 36px' }}>Whatever the occasion, there's a specialist for it.</p>
          <div className="grid-4">
            {categories.map((c) => (
              <Link key={c.id} to={`/photographers?category=${encodeURIComponent(c.name)}`} className="card card-hover center" style={{ padding: '28px 18px' }}>
                <div style={{ fontSize: '2.2rem', marginBottom: 10 }}>{c.icon}</div>
                <h3 style={{ fontSize: '1.05rem' }}>{c.name}</h3>
                <p className="small muted">{c.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ background: '#fff', borderTop: '1px solid var(--slate-100)' }}>
        <div className="container">
          <div className="flex spread wrap gap" style={{ alignItems: 'flex-end', marginBottom: 28 }}>
            <div>
              <h2 className="section-title">Top Rated Photographers</h2>
              <p className="section-sub">Hand-picked professionals with proven track records.</p>
            </div>
            <Link to="/photographers" className="btn btn-outline">View All →</Link>
          </div>
          <div className="grid-3">
            {photographers.map((p) => <PhotographerCard key={p.id} p={p} />)}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2 className="section-title center">How CaptureMoments Works</h2>
          <p className="section-sub center" style={{ margin: '8px auto 36px' }}>Three simple steps to your perfect shoot.</p>
          <div className="grid-3">
            <div className="card center">
              <div style={{ fontSize: '2.4rem' }}>🔍</div>
              <h3 className="mt">1. Discover</h3>
              <p className="muted small mt">Browse portfolios, compare packages, check ratings and availability — all in one place.</p>
            </div>
            <div className="card center">
              <div style={{ fontSize: '2.4rem' }}>📅</div>
              <h3 className="mt">2. Book</h3>
              <p className="muted small mt">Pick your date, time and package. Get instant confirmation once the photographer accepts.</p>
            </div>
            <div className="card center">
              <div style={{ fontSize: '2.4rem' }}>📸</div>
              <h3 className="mt">3. Capture</h3>
              <p className="muted small mt">Relax and enjoy your shoot. Receive beautifully edited photos you'll treasure forever.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section" style={{ background: 'var(--gradient-dark)', color: '#fff' }}>
        <div className="container center">
          <h2 style={{ fontSize: '2rem', fontWeight: 800 }}>Ready to capture your moments?</h2>
          <p style={{ color: '#cbd5e1', margin: '12px auto 28px', maxWidth: 520 }}>Join thousands of happy customers — or grow your photography business with us.</p>
          <div className="flex-center gap wrap" style={{ justifyContent: 'center' }}>
            <Link to="/register" className="btn btn-primary btn-lg">Get Started Free</Link>
            <Link to="/photographers" className="btn btn-outline btn-lg" style={{ background: 'transparent', color: '#fff', borderColor: 'rgba(255,255,255,0.4)' }}>Explore Photographers</Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  )
}

/* ============================== Auth ============================== */

function AuthSide({ title, text }) {
  return (
    <div className="auth-side">
      <h2>{title}</h2>
      <p>{text}</p>
      <div className="flex gap mt" style={{ position: 'relative', flexWrap: 'wrap' }}>
        <span className="badge badge-violet">✓ Verified Photographers</span>
        <span className="badge badge-blue">✓ Secure Booking</span>
        <span className="badge badge-approved">✓ Real Reviews</span>
      </div>
    </div>
  )
}

function Login() {
  const { login, logout, user } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [selectedRole, setSelectedRole] = useState('customer')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (user) {
    if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />
    if (user.role === 'photographer') return <Navigate to="/photographer/dashboard" replace />
    return <Navigate to="/customer/dashboard" replace />
  }

  async function submit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const u = await login(email, password)
      if (u.role !== selectedRole) {
        logout()
        setError(`These credentials belong to a ${u.role} account. Please choose ${u.role} and try again.`)
        return
      }
      if (u.role === 'admin') navigate('/admin/dashboard')
      else if (u.role === 'photographer') navigate('/photographer/dashboard')
      else navigate('/customer/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  function fillDemo(role, email, password) { setSelectedRole(role); setEmail(email); setPassword(password) }

  return (
    <PublicLayout>
      <div className="auth-wrap">
        <AuthSide title="Welcome back to CaptureMoments" text="Login to manage your bookings, explore photographers and continue capturing beautiful moments." />
        <div className="auth-form">
          <div className="auth-box fade-up">
            <h2 style={{ fontSize: '1.7rem', fontWeight: 800 }}>Login to your account</h2>
            <p className="muted mb">Enter your credentials to continue.</p>
            {error && <div className="alert alert-error">{error}</div>}
            <div className="role-picker" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
              {[
                { id: 'customer', icon: '🙋', label: 'Customer' },
                { id: 'photographer', icon: '📸', label: 'Photographer' },
                { id: 'admin', icon: '🛡️', label: 'Admin' },
              ].map((option) => (
                <div key={option.id} className={`role-option ${selectedRole === option.id ? 'selected' : ''}`} onClick={() => setSelectedRole(option.id)}>
                  <span className="emoji">{option.icon}</span><strong style={{ fontSize: '0.85rem' }}>{option.label}</strong>
                </div>
              ))}
            </div>
            <form onSubmit={submit}>
              <div className="field">
                <label>Email address</label>
                <input className="input" type="email" required placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="field">
                <label>Password</label>
                <input className="input" type="password" required placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
              <button className="btn btn-primary btn-block btn-lg" disabled={loading}>{loading ? 'Logging in...' : 'Login →'}</button>
            </form>
            <p className="small center mt">New to CaptureMoments? <Link to="/register" style={{ color: 'var(--indigo)', fontWeight: 700 }}>Create an account</Link></p>
            <div className="demo-box">
              <strong>🧪 Demo accounts</strong> — click to autofill:
              <div className="mt" style={{ display: 'grid', gap: 6 }}>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => fillDemo('customer', 'customer@demo.com', 'customer123')}>Customer · customer@demo.com / customer123</button>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => fillDemo('photographer', 'photographer@demo.com', 'photo123')}>Photographer · photographer@demo.com / photo123</button>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => fillDemo('admin', 'admin@capturemoments.com', 'admin123')}>Admin · admin@capturemoments.com / admin123</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  )
}

function Register() {
  const { register, user } = useAuth()
  const navigate = useNavigate()
  const [role, setRole] = useState('customer')
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', location: '', experience: '', price_per_hour: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (user) return <Navigate to="/" replace />

  function set(k, v) { setForm((f) => ({ ...f, [k]: v })) }

  async function submit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const payload = { ...form, role, experience: form.experience ? Number(form.experience) : 0, price_per_hour: form.price_per_hour ? Number(form.price_per_hour) : 2500 }
      const u = await register(payload)
      if (u.role === 'photographer') navigate('/photographer/dashboard')
      else navigate('/customer/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <PublicLayout>
      <div className="auth-wrap">
        <AuthSide title="Join CaptureMoments today" text="Create your free account — whether you're booking a photographer or growing your photography business." />
        <div className="auth-form">
          <div className="auth-box fade-up">
            <h2 style={{ fontSize: '1.7rem', fontWeight: 800 }}>Create your account</h2>
            <p className="muted mb">Choose your role to get started.</p>
            {error && <div className="alert alert-error">{error}</div>}
            <div className="role-picker">
              <div className={`role-option ${role === 'customer' ? 'selected' : ''}`} onClick={() => setRole('customer')}>
                <span className="emoji">🙋</span><strong>Customer</strong>
                <div className="small muted">Book photographers</div>
              </div>
              <div className={`role-option ${role === 'photographer' ? 'selected' : ''}`} onClick={() => setRole('photographer')}>
                <span className="emoji">📸</span><strong>Photographer</strong>
                <div className="small muted">Get bookings</div>
              </div>
            </div>
            <form onSubmit={submit}>
              <div className="field">
                <label>Full name</label>
                <input className="input" required placeholder="Your full name" value={form.name} onChange={(e) => set('name', e.target.value)} />
              </div>
              <div className="field">
                <label>Email address</label>
                <input className="input" type="email" required placeholder="you@example.com" value={form.email} onChange={(e) => set('email', e.target.value)} />
              </div>
              <div className="field">
                <label>Password</label>
                <input className="input" type="password" required placeholder="Min. 6 characters" value={form.password} onChange={(e) => set('password', e.target.value)} />
              </div>
              <div className="form-row">
                <div className="field">
                  <label>Phone</label>
                  <input className="input" placeholder="+91 ..." value={form.phone} onChange={(e) => set('phone', e.target.value)} />
                </div>
                <div className="field">
                  <label>Location</label>
                  <input className="input" placeholder="City, State" value={form.location} onChange={(e) => set('location', e.target.value)} />
                </div>
              </div>
              {role === 'photographer' && (
                <div className="form-row">
                  <div className="field">
                    <label>Experience (years)</label>
                    <input className="input" type="number" min="0" placeholder="e.g. 5" value={form.experience} onChange={(e) => set('experience', e.target.value)} />
                  </div>
                  <div className="field">
                    <label>Price per hour (₹)</label>
                    <input className="input" type="number" min="0" placeholder="e.g. 3000" value={form.price_per_hour} onChange={(e) => set('price_per_hour', e.target.value)} />
                  </div>
                </div>
              )}
              <button className="btn btn-primary btn-block btn-lg" disabled={loading}>{loading ? 'Creating account...' : 'Create Account →'}</button>
            </form>
            <p className="small center mt">Already have an account? <Link to="/login" style={{ color: 'var(--indigo)', fontWeight: 700 }}>Login</Link></p>
            {role === 'photographer' && <div className="alert alert-info mt">📸 Photographer accounts need admin approval before appearing in search. You'll be notified once approved.</div>}
          </div>
        </div>
      </div>
    </PublicLayout>
  )
}

/* ============================== Photographers ============================== */

function PhotographerCard({ p }) {
  const cover = (p.portfolio && p.portfolio[0]) || 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80'
  return (
    <div className="photographer-card fade-up">
      <img src={cover} alt={p.name} className="cover" />
      <div className="body">
        <div className="avatar-row">
          <img src={p.avatar} alt={p.name} className="avatar-lg" />
          <div style={{ paddingTop: 34 }}>
            <h3 style={{ fontSize: '1.1rem' }}>{p.name}</h3>
            <div className="small muted">📍 {p.location || 'India'} · {p.experience || 0} yrs exp</div>
          </div>
        </div>
        <div className="flex-center gap wrap mt">
          <span className="rating-pill">★ {p.rating ? Number(p.rating).toFixed(1) : 'New'} ({p.reviews_count || 0})</span>
          {(p.categories || []).slice(0, 3).map((c) => <span key={c} className="tag">{c}</span>)}
        </div>
        <p className="small muted mt" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{p.bio}</p>
        <div className="flex spread mt" style={{ alignItems: 'center', marginTop: 'auto', paddingTop: 14 }}>
          <div className="price-tag">{formatINR(p.price_per_hour)}<span>/hour</span></div>
          <Link to={`/photographers/${p.id}`} className="btn btn-primary btn-sm">View Profile →</Link>
        </div>
      </div>
    </div>
  )
}

function PhotographersList() {
  const location = useLocation()
  const params = new URLSearchParams(location.search)
  const [categories, setCategories] = useState([])
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    search: params.get('search') || '',
    category: params.get('category') || '',
    location: params.get('location') || '',
    min_rating: params.get('min_rating') || '',
    max_price: params.get('max_price') || '',
  })

  function load(f) {
    setLoading(true)
    const q = {}
    if (f.search) q.search = f.search
    if (f.category) q.category = f.category
    if (f.location) q.location = f.location
    if (f.min_rating) q.min_rating = f.min_rating
    if (f.max_price) q.max_price = f.max_price
    api.photographers(q).then(setList).catch(() => setList([])).finally(() => setLoading(false))
  }

  useEffect(() => { api.categories().then(setCategories).catch(() => {}); load(filters) }, [])
  useEffect(() => { load(filters) }, [filters.category, filters.min_rating, filters.max_price])

  function set(k, v) { setFilters((f) => ({ ...f, [k]: v })) }

  return (
    <PublicLayout>
      <section className="section" style={{ paddingTop: 48 }}>
        <div className="container">
          <h1 className="section-title">Find Photographers</h1>
          <p className="section-sub mb">Browse verified professionals and book your perfect shoot.</p>

          <div className="filter-bar">
            <div className="grid-4" style={{ gap: 12 }}>
              <input className="input" placeholder="🔍 Search name or style..." value={filters.search} onChange={(e) => set('search', e.target.value)} onKeyDown={(e) => e.key === 'Enter' && load(filters)} />
              <select className="select" value={filters.category} onChange={(e) => set('category', e.target.value)}>
                <option value="">All Categories</option>
                {categories.map((c) => <option key={c.id} value={c.name}>{c.icon} {c.name}</option>)}
              </select>
              <input className="input" placeholder="📍 Location (e.g. Hyderabad)" value={filters.location} onChange={(e) => set('location', e.target.value)} onKeyDown={(e) => e.key === 'Enter' && load(filters)} />
              <div className="flex gap">
                <select className="select" value={filters.min_rating} onChange={(e) => set('min_rating', e.target.value)}>
                  <option value="">Any Rating</option>
                  <option value="4.5">4.5★ & above</option>
                  <option value="4.0">4.0★ & above</option>
                  <option value="3.0">3.0★ & above</option>
                </select>
                <button className="btn btn-primary" onClick={() => load(filters)}>Apply</button>
              </div>
            </div>
            <div className="flex gap wrap mt">
              <span className="small muted" style={{ alignSelf: 'center' }}>Max price:</span>
              {['', '3000', '4000', '5000'].map((v) => (
                <button key={v} className={`chip ${filters.max_price === v ? 'active' : ''}`} onClick={() => set('max_price', v)}>
                  {v === '' ? 'Any price' : `Under ₹${Number(v).toLocaleString('en-IN')}/hr`}
                </button>
              ))}
              <button className="btn btn-ghost btn-sm" onClick={() => { setFilters({ search: '', category: '', location: '', min_rating: '', max_price: '' }); load({ search: '', category: '', location: '', min_rating: '', max_price: '' }) }}>Clear all</button>
            </div>
          </div>

          {loading ? <div className="spinner" /> : list.length === 0 ? (
            <EmptyState emoji="🔍" title="No photographers found" text="Try adjusting your filters or search for a different category." />
          ) : (
            <>
              <p className="muted mb">{list.length} photographer{list.length !== 1 ? 's' : ''} found</p>
              <div className="grid-3">
                {list.map((p) => <PhotographerCard key={p.id} p={p} />)}
              </div>
            </>
          )}
        </div>
      </section>
    </PublicLayout>
  )
}

function PhotographerProfile() {
  const { id } = useParams()
  const { user } = useAuth()
  const [p, setP] = useState(null)
  const [loading, setLoading] = useState(true)
  const [lightbox, setLightbox] = useState(null)
  const [tab, setTab] = useState('portfolio')

  useEffect(() => { api.photographer(id).then(setP).catch(() => {}).finally(() => setLoading(false)) }, [id])

  if (loading) return <PublicLayout><div className="spinner" /></PublicLayout>
  if (!p) return <PublicLayout><div className="container section"><EmptyState emoji="😕" title="Photographer not found" text="This profile may have been removed." /></div></PublicLayout>

  const cover = (p.portfolio && p.portfolio[0]) || 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1200&q=80'

  return (
    <PublicLayout>
      <div style={{ height: 260, background: `url(${cover}) center/cover`, position: 'relative' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(15,23,42,0.25), rgba(15,23,42,0.75))' }} />
      </div>
      <div className="container">
        <div className="card" style={{ marginTop: -70, position: 'relative', padding: 28 }}>
          <div className="flex spread wrap gap" style={{ alignItems: 'flex-start' }}>
            <div className="flex gap" style={{ alignItems: 'center' }}>
              <img src={p.avatar} alt={p.name} style={{ width: 96, height: 96, borderRadius: '50%', objectFit: 'cover', border: '4px solid #fff', boxShadow: 'var(--shadow-md)' }} />
              <div>
                <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>{p.name} {p.status === 'approved' && <span className="badge badge-approved">✓ Verified</span>}</h1>
                <p className="muted">📍 {p.location || 'India'} · {p.experience || 0} years experience · 📞 {p.phone || '—'}</p>
                <div className="flex gap wrap mt">
                  <span className="rating-pill">★ {p.rating ? Number(p.rating).toFixed(1) : 'New'} · {p.reviews_count || 0} reviews</span>
                  {(p.categories || []).map((c) => <span key={c} className="tag">{c}</span>)}
                </div>
              </div>
            </div>
            <div className="center">
              <div className="price-tag" style={{ fontSize: '1.6rem' }}>{formatINR(p.price_per_hour)}<span>/hour</span></div>
              {user && user.role === 'customer' ? (
                <Link to={`/book/${p.id}`} className="btn btn-primary btn-lg mt">Book Now →</Link>
              ) : !user ? (
                <Link to="/login" className="btn btn-primary btn-lg mt">Login to Book →</Link>
              ) : (
                <p className="small muted mt">Only customers can book photographers.</p>
              )}
            </div>
          </div>
          <p className="mt" style={{ color: 'var(--navy-700)' }}>{p.bio}</p>
        </div>

        <div className="tabs mt">
          <button className={`tab ${tab === 'portfolio' ? 'active' : ''}`} onClick={() => setTab('portfolio')}>🖼️ Portfolio ({(p.portfolio || []).length})</button>
          <button className={`tab ${tab === 'packages' ? 'active' : ''}`} onClick={() => setTab('packages')}>💎 Packages ({(p.packages || []).length})</button>
          <button className={`tab ${tab === 'availability' ? 'active' : ''}`} onClick={() => setTab('availability')}>📆 Availability</button>
        </div>

        {tab === 'portfolio' && (
          (p.portfolio || []).length === 0 ? <EmptyState emoji="🖼️" title="No portfolio yet" text="This photographer hasn't added portfolio images." /> :
          <div className="portfolio-grid mb">
            {p.portfolio.map((img, i) => <img key={i} src={img} alt={`Portfolio ${i + 1}`} onClick={() => setLightbox(img)} style={{ cursor: 'zoom-in' }} />)}
          </div>
        )}

        {tab === 'packages' && (
          (p.packages || []).length === 0 ? <EmptyState emoji="💎" title="No packages yet" text="This photographer hasn't listed any packages." /> :
          <div className="grid-3 mb">
            {p.packages.map((pkg, i) => (
              <div key={pkg.id || i} className={`package-card ${i === 0 ? 'popular' : ''}`}>
                {i === 0 && <span className="badge badge-violet">⭐ Most Popular</span>}
                <h3 className="mt">{pkg.name}</h3>
                <div className="price-tag mt">{formatINR(pkg.price)}</div>
                <p className="small muted">⏱ {pkg.duration}</p>
                <ul className="small mt" style={{ paddingLeft: 18, color: 'var(--navy-700)' }}>
                  {(pkg.features || []).map((f, j) => <li key={j}>{f}</li>)}
                </ul>
                {user && user.role === 'customer' && <Link to={`/book/${p.id}?package=${encodeURIComponent(pkg.name)}&price=${pkg.price}`} className="btn btn-primary btn-block mt">Book This Package</Link>}
              </div>
            ))}
          </div>
        )}

        {tab === 'availability' && <AvailabilityCalendar availability={p.availability || {}} />}

        <div className="mb" />
      </div>
      {lightbox && (
        <div className="lightbox" onClick={() => setLightbox(null)}>
          <img src={lightbox} alt="Portfolio large" />
        </div>
      )}
    </PublicLayout>
  )
}

function AvailabilityCalendar({ availability, selected, onSelect }) {
  const today = new Date()
  const days = []
  for (let i = 0; i < 21; i++) {
    const d = new Date(today)
    d.setDate(today.getDate() + i)
    const key = localDateKey(d)
    days.push({ date: d, key, available: availability[key] !== false })
  }
  return (
    <div className="card mb">
      <h3 className="card-title">📆 Next 21 Days Availability</h3>
      <p className="small muted mb">Green = available · Red = unavailable{onSelect ? ' · Click a green day to select it' : ''}</p>
      <div className="calendar-grid">
        {days.map(({ date, key, available }) => (
          <div key={key}
            className={`calendar-day ${available ? 'available' : 'unavailable'} ${selected === key ? 'selected' : ''}`}
            onClick={() => available && onSelect && onSelect(key)}
            style={{ cursor: available && onSelect ? 'pointer' : 'default' }}>
            <div className="small">{date.toLocaleDateString('en-IN', { weekday: 'short' })}</div>
            <div>{date.getDate()}</div>
            <div className="small">{date.toLocaleDateString('en-IN', { month: 'short' })}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ============================== Booking ============================== */

function BookingPage() {
  const { photographerId } = useParams()
  const location = useLocation()
  const params = new URLSearchParams(location.search)
  const { user } = useAuth()
  const navigate = useNavigate()
  const [p, setP] = useState(null)
  const [step, setStep] = useState(1)
  const [form, setForm] = useState({
    event_type: params.get('category') || 'Wedding',
    date: '', time: '10:00 AM', location: '', package_name: params.get('package') || 'Custom Package',
    price: params.get('price') ? Number(params.get('price')) : 0, notes: '',
  })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(null)
  const [loading, setLoading] = useState(false)
  const [categories, setCategories] = useState([])

  useEffect(() => {
    api.photographer(photographerId).then((data) => {
      setP(data)
      setForm((f) => ({ ...f, price: f.price || data.price_per_hour, location: f.location || data.location || '' }))
    }).catch(() => {})
    api.categories().then(setCategories).catch(() => {})
  }, [photographerId])

  function set(k, v) { setForm((f) => ({ ...f, [k]: v })) }

  async function submit() {
    setError('')
    if (!form.date || !form.time || !form.event_type) { setError('Please select event type, date and time.'); return }
    setLoading(true)
    try {
      const booking = await api.createBooking({ photographer_id: photographerId, ...form })
      setSuccess(booking)
      setStep(3)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (!p) return <PublicLayout><div className="spinner" /></PublicLayout>

  return (
    <PublicLayout>
      <div className="container section" style={{ paddingTop: 40, maxWidth: 960 }}>
        <div className="breadcrumb"><Link to="/photographers">Photographers</Link> / <Link to={`/photographers/${p.id}`}>{p.name}</Link> / Booking</div>
        <h1 className="section-title">Book {p.name}</h1>
        <p className="section-sub mb">Complete your booking in 3 easy steps.</p>

        <div className="progress-steps">
          <div className={`step ${step >= 1 ? 'active' : ''} ${step > 1 ? 'done' : ''}`}><span className="num">{step > 1 ? '✓' : '1'}</span> Event Details</div>
          <div className="step-line" />
          <div className={`step ${step >= 2 ? 'active' : ''} ${step > 2 ? 'done' : ''}`}><span className="num">{step > 2 ? '✓' : '2'}</span> Review & Confirm</div>
          <div className="step-line" />
          <div className={`step ${step >= 3 ? 'active' : ''}`}><span className="num">3</span> Done</div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {step === 1 && (
          <div className="grid-2" style={{ alignItems: 'start' }}>
            <div className="card fade-up">
              <div className="field">
                <label>Event type</label>
                <select className="select" value={form.event_type} onChange={(e) => set('event_type', e.target.value)}>
                  {categories.map((c) => <option key={c.id} value={c.name}>{c.icon} {c.name}</option>)}
                  <option>Other</option>
                </select>
              </div>
              <div className="field">
                <label>Select date</label>
                <input className="input" type="date" value={form.date} onChange={(e) => set('date', e.target.value)} min={localDateKey(new Date())} />
              </div>
              <div className="field">
                <label>Select time</label>
                <select className="select" value={form.time} onChange={(e) => set('time', e.target.value)}>
                  {['08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM', '06:00 PM', '07:00 PM'].map((t) => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div className="field">
                <label>Event location</label>
                <input className="input" placeholder="Venue / address" value={form.location} onChange={(e) => set('location', e.target.value)} />
              </div>
              <div className="field">
                <label>Package</label>
                <select className="select" value={form.package_name} onChange={(e) => {
                  const pkg = (p.packages || []).find((x) => x.name === e.target.value)
                  set('package_name', e.target.value)
                  if (pkg) set('price', pkg.price)
                }}>
                  <option>Custom Package</option>
                  {(p.packages || []).map((pkg) => <option key={pkg.id} value={pkg.name}>{pkg.name} — {formatINR(pkg.price)}</option>)}
                </select>
              </div>
              <div className="field">
                <label>Notes for photographer (optional)</label>
                <textarea className="textarea" placeholder="Tell the photographer about your event..." value={form.notes} onChange={(e) => set('notes', e.target.value)} />
              </div>
              <button className="btn btn-primary btn-block btn-lg" onClick={() => { if (!form.date) { setError('Please select a date to continue.'); return } setError(''); setStep(2) }}>Continue to Review →</button>
            </div>
            <div>
              <div className="card">
                <div className="flex gap" style={{ alignItems: 'center' }}>
                  <img src={p.avatar} alt={p.name} style={{ width: 64, height: 64, borderRadius: '50%', objectFit: 'cover' }} />
                  <div>
                    <strong>{p.name}</strong>
                    <div className="small muted">★ {p.rating ? Number(p.rating).toFixed(1) : 'New'} · {p.location}</div>
                  </div>
                </div>
                <hr style={{ border: 'none', borderTop: '1px solid var(--slate-100)', margin: '16px 0' }} />
                <div className="flex spread small"><span className="muted">Hourly rate</span><strong>{formatINR(p.price_per_hour)}</strong></div>
                <div className="flex spread small mt"><span className="muted">Package</span><strong>{form.package_name}</strong></div>
                <div className="flex spread mt" style={{ borderTop: '1px dashed var(--slate-200)', paddingTop: 12 }}><span>Total</span><strong style={{ fontSize: '1.2rem' }}>{formatINR(form.price)}</strong></div>
              </div>
              <AvailabilityCalendar availability={p.availability || {}} selected={form.date} onSelect={(d) => set('date', d)} />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="card fade-up" style={{ maxWidth: 640, margin: '0 auto' }}>
            <h3 className="card-title">Review your booking</h3>
            <div className="table-wrap mt" style={{ boxShadow: 'none' }}>
              <table style={{ minWidth: 0 }}>
                <tbody>
                  <tr><td className="muted">Photographer</td><td><strong>{p.name}</strong></td></tr>
                  <tr><td className="muted">Event type</td><td>{form.event_type}</td></tr>
                  <tr><td className="muted">Date</td><td>{formatDate(form.date)}</td></tr>
                  <tr><td className="muted">Time</td><td>{form.time}</td></tr>
                  <tr><td className="muted">Location</td><td>{form.location || '—'}</td></tr>
                  <tr><td className="muted">Package</td><td>{form.package_name}</td></tr>
                  <tr><td className="muted">Notes</td><td>{form.notes || '—'}</td></tr>
                  <tr><td className="muted">Total amount</td><td><strong style={{ fontSize: '1.15rem' }}>{formatINR(form.price)}</strong></td></tr>
                </tbody>
              </table>
            </div>
            <div className="flex gap mt">
              <button className="btn btn-outline" onClick={() => setStep(1)}>← Back</button>
              <button className="btn btn-primary" style={{ flex: 1 }} disabled={loading} onClick={submit}>{loading ? 'Confirming...' : '✓ Confirm Booking'}</button>
            </div>
            <p className="small muted center mt">Payment is collected after the photographer accepts your request.</p>
          </div>
        )}

        {step === 3 && success && (
          <div className="card center fade-up" style={{ maxWidth: 560, margin: '0 auto', padding: 40 }}>
            <div style={{ fontSize: '3.5rem' }}>🎉</div>
            <h2 style={{ fontWeight: 800 }}>Booking request sent!</h2>
            <p className="muted mt">{p.name} will review your {success.event_type} request for {formatDate(success.date)} at {success.time}. You'll be notified once they respond.</p>
            <div className="mt"><StatusBadge status={success.status} /></div>
            <div className="flex gap mt" style={{ justifyContent: 'center', marginTop: 24 }}>
              <Link to="/customer/bookings" className="btn btn-primary">View My Bookings</Link>
              <Link to="/photographers" className="btn btn-outline">Browse More</Link>
            </div>
          </div>
        )}
      </div>
    </PublicLayout>
  )
}

/* ============================== Notifications ============================== */

function NotificationsPage() {
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)

  function load() { api.notifications().then(setList).catch(() => {}).finally(() => setLoading(false)) }
  useEffect(() => { load() }, [])

  async function markRead(id) { await api.markNotificationRead(id).catch(() => {}); load() }
  async function markAll() { await api.markAllRead().catch(() => {}); load() }

  return (
    <DashboardLayout>
      <div className="flex spread wrap gap" style={{ alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h1 className="section-title">Notifications</h1>
          <p className="section-sub">Stay updated on your bookings and account activity.</p>
        </div>
        <button className="btn btn-outline btn-sm" onClick={markAll}>✓ Mark all as read</button>
      </div>
      {loading ? <div className="spinner" /> : list.length === 0 ? (
        <div className="card"><EmptyState emoji="🔔" title="No notifications" text="You're all caught up! New updates will appear here." /></div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          {list.map((n) => (
            <div key={n.id} className={`notification-item ${n.read ? '' : 'unread'}`}>
              {!n.read && <span className="notification-dot" />}
              <div style={{ flex: 1, marginLeft: n.read ? 24 : 0 }}>
                <strong>{n.title}</strong>
                <p className="small muted">{n.message}</p>
                <span className="small muted">{new Date(n.created_at).toLocaleString('en-IN')}</span>
              </div>
              {!n.read && <button className="btn btn-ghost btn-sm" onClick={() => markRead(n.id)}>Mark read</button>}
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  )
}

/* ============================== Settings ============================== */

function SettingsPage() {
  const { user, refreshUser } = useAuth()
  const [form, setForm] = useState({ name: '', phone: '', location: '', avatar: '', bio: '', password: '' })
  const [msg, setMsg] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (user) setForm({ name: user.name || '', phone: user.phone || '', location: user.location || '', avatar: user.avatar || '', bio: user.bio || '', password: '' })
  }, [user])

  function set(k, v) { setForm((f) => ({ ...f, [k]: v })) }

  async function submit(e) {
    e.preventDefault()
    setMsg(''); setError('')
    try {
      const payload = { name: form.name, phone: form.phone, location: form.location, avatar: form.avatar, bio: form.bio }
      if (form.password) payload.password = form.password
      const updated = await api.updateUser(user.id, payload)
      refreshUser(updated)
      setMsg('Profile updated successfully!')
    } catch (err) { setError(err.message) }
  }

  if (!user) return null

  return (
    <DashboardLayout>
      <h1 className="section-title">Profile & Settings</h1>
      <p className="section-sub mb">Manage your personal information.</p>
      {msg && <div className="alert alert-success">{msg}</div>}
      {error && <div className="alert alert-error">{error}</div>}
      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card center">
          <img src={form.avatar || user.avatar} alt="avatar" style={{ width: 110, height: 110, borderRadius: '50%', objectFit: 'cover', margin: '0 auto 12px' }} />
          <h3>{user.name}</h3>
          <p className="small muted">{user.email} · {user.role}</p>
          <span className="badge badge-blue mt">{user.role === 'photographer' ? `⭐ ${user.rating ? Number(user.rating).toFixed(1) : 'New'} rating` : 'Member'}</span>
        </div>
        <form className="card" onSubmit={submit}>
          <div className="field"><label>Full name</label><input className="input" value={form.name} onChange={(e) => set('name', e.target.value)} /></div>
          <div className="form-row">
            <div className="field"><label>Phone</label><input className="input" value={form.phone} onChange={(e) => set('phone', e.target.value)} /></div>
            <div className="field"><label>Location</label><input className="input" value={form.location} onChange={(e) => set('location', e.target.value)} /></div>
          </div>
          <div className="field"><label>Avatar image URL</label><input className="input" value={form.avatar} onChange={(e) => set('avatar', e.target.value)} placeholder="https://..." /></div>
          <div className="field"><label>Bio</label><textarea className="textarea" value={form.bio} onChange={(e) => set('bio', e.target.value)} /></div>
          <div className="field"><label>New password (leave blank to keep current)</label><input className="input" type="password" value={form.password} onChange={(e) => set('password', e.target.value)} placeholder="••••••••" /></div>
          <button className="btn btn-primary btn-block">Save Changes</button>
        </form>
      </div>
    </DashboardLayout>
  )
}

/* ============================== Bookings (shared) ============================== */

function BookingsTable({ bookings, role, onRefresh }) {
  const [error, setError] = useState('')
  async function changeStatus(id, status) {
    setError('')
    try { await api.updateBookingStatus(id, status); onRefresh() } catch (err) { setError(err.message) }
  }
  async function cancel(id) {
    if (!window.confirm('Cancel this booking?')) return
    setError('')
    try { await api.cancelBooking(id); onRefresh() } catch (err) { setError(err.message) }
  }

  if (bookings.length === 0) return <EmptyState emoji="📅" title="No bookings yet" text="Your bookings will appear here." />

  return (
    <>
      {error && <div className="alert alert-error">{error}</div>}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>{role === 'photographer' ? 'Customer' : 'Photographer'}</th>
              <th>Event</th><th>Date & Time</th><th>Location</th><th>Amount</th><th>Status</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b.id}>
                <td>
                  <div className="flex-center gap">
                    {role === 'customer' && b.photographer_avatar && <img src={b.photographer_avatar} alt="" style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover' }} />}
                    <div>
                      <strong>{role === 'photographer' ? b.customer_name : b.photographer_name}</strong>
                      {role === 'photographer' && <div className="small muted">{b.customer_email} · {b.customer_phone}</div>}
                      <div className="small muted">{b.package_name}</div>
                    </div>
                  </div>
                </td>
                <td>{b.event_type}</td>
                <td>{formatDate(b.date)}<br /><span className="small muted">{b.time}</span></td>
                <td>{b.location || '—'}</td>
                <td><strong>{formatINR(b.price)}</strong></td>
                <td><StatusBadge status={b.status} /></td>
                <td>
                  <div className="flex gap wrap">
                    {role === 'photographer' && b.status === 'Pending' && (
                      <>
                        <button className="btn btn-success btn-sm" onClick={() => changeStatus(b.id, 'Accepted')}>✓ Accept</button>
                        <button className="btn btn-danger btn-sm" onClick={() => changeStatus(b.id, 'Rejected')}>✕ Reject</button>
                      </>
                    )}
                    {role === 'photographer' && b.status === 'Accepted' && (
                      <button className="btn btn-primary btn-sm" onClick={() => changeStatus(b.id, 'Completed')}>✓ Complete</button>
                    )}
                    {role === 'customer' && ['Pending', 'Accepted'].includes(b.status) && (
                      <button className="btn btn-danger btn-sm" onClick={() => cancel(b.id)}>Cancel</button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}

function MyBookingsPage() {
  const { user } = useAuth()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('All')

  function load() { api.bookings().then(setBookings).catch(() => {}).finally(() => setLoading(false)) }
  useEffect(() => { load() }, [])

  const filtered = filter === 'All' ? bookings : bookings.filter((b) => b.status === filter)
  const counts = { All: bookings.length }
  ;['Pending', 'Accepted', 'Completed', 'Cancelled', 'Rejected'].forEach((s) => { counts[s] = bookings.filter((b) => b.status === s).length })

  return (
    <DashboardLayout>
      <h1 className="section-title">{user.role === 'photographer' ? 'My Bookings' : 'My Bookings'}</h1>
      <p className="section-sub mb">Track and manage all your booking requests.</p>
      <div className="chip-row mb">
        {Object.keys(counts).map((s) => (
          <button key={s} className={`chip ${filter === s ? 'active' : ''}`} onClick={() => setFilter(s)}>{s} ({counts[s]})</button>
        ))}
      </div>
      {loading ? <div className="spinner" /> : <BookingsTable bookings={filtered} role={user.role} onRefresh={load} />}
    </DashboardLayout>
  )
}

/* ============================== Customer Dashboard ============================== */

function CustomerDashboard() {
  const { user } = useAuth()
  const [bookings, setBookings] = useState([])
  const [photographers, setPhotographers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([api.bookings().catch(() => []), api.photographers().catch(() => [])])
      .then(([b, p]) => { setBookings(b); setPhotographers(p.slice(0, 3)) })
      .finally(() => setLoading(false))
  }, [])

  const upcoming = bookings.filter((b) => ['Pending', 'Accepted'].includes(b.status)).length
  const completed = bookings.filter((b) => b.status === 'Completed').length
  const spent = bookings.filter((b) => ['Accepted', 'Completed'].includes(b.status)).reduce((s, b) => s + b.price, 0)

  return (
    <DashboardLayout>
      <h1 className="section-title">Welcome back, {user.name.split(' ')[0]} 👋</h1>
      <p className="section-sub mb">Here's what's happening with your bookings.</p>
      <div className="grid-4 mb">
        <StatCard icon="📅" bg="#eef2ff" value={bookings.length} label="Total Bookings" />
        <StatCard icon="⏳" bg="#fef3c7" value={upcoming} label="Upcoming" />
        <StatCard icon="✅" bg="#ecfdf5" value={completed} label="Completed" />
        <StatCard icon="💰" bg="#dbeafe" value={formatINR(spent)} label="Total Spent" />
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card">
          <div className="flex spread" style={{ alignItems: 'center' }}>
            <h3 className="card-title">Recent Bookings</h3>
            <Link to="/customer/bookings" className="btn btn-ghost btn-sm">View all →</Link>
          </div>
          {bookings.length === 0 ? <EmptyState emoji="📅" title="No bookings yet" text="Find a photographer and book your first shoot!" action={<Link to="/photographers" className="btn btn-primary">Browse Photographers</Link>} /> :
            bookings.slice(0, 4).map((b) => (
              <div key={b.id} className="flex spread gap wrap" style={{ padding: '12px 0', borderBottom: '1px solid var(--slate-100)', alignItems: 'center' }}>
                <div>
                  <strong>{b.photographer_name}</strong> · {b.event_type}
                  <div className="small muted">{formatDate(b.date)} at {b.time} · {b.location}</div>
                </div>
                <StatusBadge status={b.status} />
              </div>
            ))}
        </div>
        <div className="card">
          <div className="flex spread" style={{ alignItems: 'center' }}>
            <h3 className="card-title">Recommended Photographers</h3>
            <Link to="/photographers" className="btn btn-ghost btn-sm">View all →</Link>
          </div>
          {photographers.map((p) => (
            <div key={p.id} className="flex spread gap wrap" style={{ padding: '12px 0', borderBottom: '1px solid var(--slate-100)', alignItems: 'center' }}>
              <div className="flex-center gap">
                <img src={p.avatar} alt={p.name} style={{ width: 44, height: 44, borderRadius: '50%', objectFit: 'cover' }} />
                <div>
                  <strong>{p.name}</strong>
                  <div className="small muted">★ {p.rating ? Number(p.rating).toFixed(1) : 'New'} · {formatINR(p.price_per_hour)}/hr</div>
                </div>
              </div>
              <Link to={`/photographers/${p.id}`} className="btn btn-outline btn-sm">View</Link>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  )
}

/* ============================== Photographer Dashboard ============================== */

function PhotographerDashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)

  function load() {
    Promise.all([api.photographerStats(user.id).catch(() => null), api.bookings().catch(() => [])])
      .then(([s, b]) => { setStats(s); setBookings(b) })
      .finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])

  if (loading) return <DashboardLayout><div className="spinner" /></DashboardLayout>

  const pending = bookings.filter((b) => b.status === 'Pending')

  return (
    <DashboardLayout>
      <h1 className="section-title">Photographer Dashboard</h1>
      <p className="section-sub mb">Manage your business, bookings and earnings.</p>

      {user.status === 'pending' && <div className="alert alert-info">⏳ Your profile is awaiting admin approval. You can still set up your profile, portfolio and packages — you'll appear in search once approved.</div>}
      {user.status === 'rejected' && <div className="alert alert-error">✕ Your photographer application was rejected. Please update your profile and contact support.</div>}

      <div className="grid-4 mb">
        <StatCard icon="📅" bg="#eef2ff" value={stats?.total_bookings ?? 0} label="Total Bookings" />
        <StatCard icon="⏳" bg="#fef3c7" value={stats?.pending ?? 0} label="Pending Requests" />
        <StatCard icon="💰" bg="#ecfdf5" value={formatINR(stats?.earnings ?? 0)} label="Earnings" />
        <StatCard icon="⭐" bg="#dbeafe" value={stats?.rating ? Number(stats.rating).toFixed(1) : 'New'} label={`Rating (${stats?.reviews ?? 0} reviews)`} />
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card">
          <div className="flex spread" style={{ alignItems: 'center' }}>
            <h3 className="card-title">Pending Requests ({pending.length})</h3>
            <Link to="/photographer/bookings" className="btn btn-ghost btn-sm">View all →</Link>
          </div>
          {pending.length === 0 ? <EmptyState emoji="🎉" title="No pending requests" text="New booking requests will appear here." /> :
            pending.slice(0, 4).map((b) => (
              <div key={b.id} className="flex spread gap wrap" style={{ padding: '12px 0', borderBottom: '1px solid var(--slate-100)', alignItems: 'center' }}>
                <div>
                  <strong>{b.customer_name}</strong> · {b.event_type}
                  <div className="small muted">{formatDate(b.date)} at {b.time} · {b.location}</div>
                </div>
                <div className="flex gap">
                  <button className="btn btn-success btn-sm" onClick={async () => { await api.updateBookingStatus(b.id, 'Accepted'); load() }}>✓ Accept</button>
                  <button className="btn btn-danger btn-sm" onClick={async () => { await api.updateBookingStatus(b.id, 'Rejected'); load() }}>✕ Reject</button>
                </div>
              </div>
            ))}
        </div>
        <div className="card">
          <h3 className="card-title">Quick Actions</h3>
          <div className="grid-2 mt">
            <Link to="/photographer/profile" className="btn btn-outline">👤 Edit Profile</Link>
            <Link to="/photographer/portfolio" className="btn btn-outline">🖼️ Add Portfolio</Link>
            <Link to="/photographer/packages" className="btn btn-outline">💎 Manage Packages</Link>
            <Link to="/photographer/availability" className="btn btn-outline">📆 Set Availability</Link>
          </div>
          <hr style={{ border: 'none', borderTop: '1px solid var(--slate-100)', margin: '20px 0' }} />
          <div className="flex spread small"><span className="muted">Portfolio images</span><strong>{stats?.portfolio_count ?? 0}</strong></div>
          <div className="flex spread small mt"><span className="muted">Packages</span><strong>{stats?.packages_count ?? 0}</strong></div>
          <div className="flex spread small mt"><span className="muted">Completed shoots</span><strong>{stats?.completed ?? 0}</strong></div>
        </div>
      </div>
    </DashboardLayout>
  )
}

function PhotographerProfilePage() {
  const { user, refreshUser } = useAuth()
  const [form, setForm] = useState({ name: '', phone: '', location: '', avatar: '', bio: '', experience: '', price_per_hour: '', categories: [] })
  const [categories, setCategories] = useState([])
  const [msg, setMsg] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    api.categories().then(setCategories).catch(() => {})
    api.photographer(user.id).then((p) => setForm({
      name: p.name || '', phone: p.phone || '', location: p.location || '', avatar: p.avatar || '',
      bio: p.bio || '', experience: p.experience ?? '', price_per_hour: p.price_per_hour ?? '', categories: p.categories || [],
    })).catch(() => {})
  }, [user.id])

  function set(k, v) { setForm((f) => ({ ...f, [k]: v })) }
  function toggleCategory(c) {
    setForm((f) => ({ ...f, categories: f.categories.includes(c) ? f.categories.filter((x) => x !== c) : [...f.categories, c] }))
  }

  async function submit(e) {
    e.preventDefault()
    setMsg(''); setError('')
    try {
      const updated = await api.updatePhotographerProfile(user.id, {
        ...form, experience: Number(form.experience) || 0, price_per_hour: Number(form.price_per_hour) || 0,
      })
      refreshUser(updated)
      setMsg('Profile saved successfully!')
    } catch (err) { setError(err.message) }
  }

  return (
    <DashboardLayout>
      <h1 className="section-title">My Professional Profile</h1>
      <p className="section-sub mb">This is how customers see you.</p>
      {msg && <div className="alert alert-success">{msg}</div>}
      {error && <div className="alert alert-error">{error}</div>}
      <form className="card" style={{ maxWidth: 720 }} onSubmit={submit}>
        <div className="form-row">
          <div className="field"><label>Full name</label><input className="input" value={form.name} onChange={(e) => set('name', e.target.value)} /></div>
          <div className="field"><label>Phone</label><input className="input" value={form.phone} onChange={(e) => set('phone', e.target.value)} /></div>
        </div>
        <div className="form-row">
          <div className="field"><label>Location</label><input className="input" value={form.location} onChange={(e) => set('location', e.target.value)} /></div>
          <div className="field"><label>Avatar URL</label><input className="input" value={form.avatar} onChange={(e) => set('avatar', e.target.value)} /></div>
        </div>
        <div className="field"><label>Bio</label><textarea className="textarea" value={form.bio} onChange={(e) => set('bio', e.target.value)} placeholder="Tell customers about your style and experience..." /></div>
        <div className="form-row">
          <div className="field"><label>Experience (years)</label><input className="input" type="number" min="0" value={form.experience} onChange={(e) => set('experience', e.target.value)} /></div>
          <div className="field"><label>Price per hour (₹)</label><input className="input" type="number" min="0" value={form.price_per_hour} onChange={(e) => set('price_per_hour', e.target.value)} /></div>
        </div>
        <div className="field">
          <label>Photography categories</label>
          <div className="chip-row">
            {categories.map((c) => (
              <button type="button" key={c.id} className={`chip ${form.categories.includes(c.name) ? 'active' : ''}`} onClick={() => toggleCategory(c.name)}>{c.icon} {c.name}</button>
            ))}
          </div>
        </div>
        <button className="btn btn-primary btn-lg">Save Profile</button>
        <Link to={`/photographers/${user.id}`} className="btn btn-ghost" style={{ marginLeft: 8 }}>View public profile →</Link>
      </form>
    </DashboardLayout>
  )
}

function PhotographerPortfolioPage() {
  const { user, refreshUser } = useAuth()
  const [p, setP] = useState(null)
  const [url, setUrl] = useState('')
  const [error, setError] = useState('')
  const [msg, setMsg] = useState('')

  function load() { api.photographer(user.id).then(setP).catch(() => {}) }
  useEffect(() => { load() }, [])

  async function add(e) {
    e.preventDefault()
    setError(''); setMsg('')
    try {
      const updated = await api.addPortfolioImage(user.id, url)
      refreshUser(updated); setP(updated); setUrl(''); setMsg('Image added to portfolio!')
    } catch (err) { setError(err.message) }
  }

  async function remove(idx) {
    if (!window.confirm('Remove this image?')) return
    try {
      const updated = await api.deletePortfolioImage(user.id, idx)
      refreshUser(updated); setP(updated)
    } catch (err) { setError(err.message) }
  }

  if (!p) return <DashboardLayout><div className="spinner" /></DashboardLayout>

  return (
    <DashboardLayout>
      <h1 className="section-title">Portfolio Management</h1>
      <p className="section-sub mb">Showcase your best work. Add image URLs (Unsplash, your site, etc.).</p>
      {msg && <div className="alert alert-success">{msg}</div>}
      {error && <div className="alert alert-error">{error}</div>}
      <form className="card mb" onSubmit={add} style={{ maxWidth: 720 }}>
        <div className="flex gap">
          <input className="input" placeholder="Paste image URL (https://...)" value={url} onChange={(e) => setUrl(e.target.value)} required />
          <button className="btn btn-primary">+ Add Image</button>
        </div>
        <p className="small muted mt">Tip: use free images from Unsplash (images.unsplash.com) for demo purposes.</p>
      </form>
      {(p.portfolio || []).length === 0 ? (
        <div className="card"><EmptyState emoji="🖼️" title="Portfolio is empty" text="Add your first portfolio image above." /></div>
      ) : (
        <div className="portfolio-grid">
          {p.portfolio.map((img, i) => (
            <div key={i} className="portfolio-item">
              <img src={img} alt={`Portfolio ${i + 1}`} />
              <button className="remove-btn" onClick={() => remove(i)} title="Remove">✕</button>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  )
}

function PhotographerPackagesPage() {
  const { user, refreshUser } = useAuth()
  const [p, setP] = useState(null)
  const [form, setForm] = useState({ name: '', price: '', duration: '', features: '' })
  const [error, setError] = useState('')
  const [msg, setMsg] = useState('')

  function load() { api.photographer(user.id).then(setP).catch(() => {}) }
  useEffect(() => { load() }, [])

  function set(k, v) { setForm((f) => ({ ...f, [k]: v })) }

  async function add(e) {
    e.preventDefault()
    setError(''); setMsg('')
    try {
      const updated = await api.addPackage(user.id, {
        name: form.name, price: Number(form.price), duration: form.duration,
        features: form.features.split(',').map((s) => s.trim()).filter(Boolean),
      })
      refreshUser(updated); setP(updated)
      setForm({ name: '', price: '', duration: '', features: '' })
      setMsg('Package added!')
    } catch (err) { setError(err.message) }
  }

  async function remove(pkgId) {
    if (!window.confirm('Delete this package?')) return
    try {
      const updated = await api.deletePackage(user.id, pkgId)
      refreshUser(updated); setP(updated)
    } catch (err) { setError(err.message) }
  }

  if (!p) return <DashboardLayout><div className="spinner" /></DashboardLayout>

  return (
    <DashboardLayout>
      <h1 className="section-title">Packages & Pricing</h1>
      <p className="section-sub mb">Create packages customers can choose from when booking.</p>
      {msg && <div className="alert alert-success">{msg}</div>}
      {error && <div className="alert alert-error">{error}</div>}
      <div className="grid-2" style={{ alignItems: 'start' }}>
        <form className="card" onSubmit={add}>
          <h3 className="card-title">Add New Package</h3>
          <div className="field"><label>Package name</label><input className="input" required placeholder="e.g. Gold Wedding" value={form.name} onChange={(e) => set('name', e.target.value)} /></div>
          <div className="form-row">
            <div className="field"><label>Price (₹)</label><input className="input" type="number" min="0" required placeholder="e.g. 24999" value={form.price} onChange={(e) => set('price', e.target.value)} /></div>
            <div className="field"><label>Duration</label><input className="input" placeholder="e.g. Full day" value={form.duration} onChange={(e) => set('duration', e.target.value)} /></div>
          </div>
          <div className="field"><label>Features (comma separated)</label><textarea className="textarea" placeholder="300+ edited photos, 2 photographers, Online gallery" value={form.features} onChange={(e) => set('features', e.target.value)} /></div>
          <button className="btn btn-primary btn-block">+ Add Package</button>
        </form>
        <div>
          {(p.packages || []).length === 0 ? <div className="card"><EmptyState emoji="💎" title="No packages yet" text="Create your first package to start receiving bookings." /></div> :
            (p.packages || []).map((pkg) => (
              <div key={pkg.id} className="package-card mb">
                <div className="flex spread" style={{ alignItems: 'flex-start' }}>
                  <div>
                    <h3>{pkg.name}</h3>
                    <div className="price-tag">{formatINR(pkg.price)}</div>
                    <p className="small muted">⏱ {pkg.duration}</p>
                  </div>
                  <button className="btn btn-danger btn-sm" onClick={() => remove(pkg.id)}>Delete</button>
                </div>
                <ul className="small mt" style={{ paddingLeft: 18 }}>
                  {(pkg.features || []).map((f, i) => <li key={i}>{f}</li>)}
                </ul>
              </div>
            ))}
        </div>
      </div>
    </DashboardLayout>
  )
}

function PhotographerAvailabilityPage() {
  const { user, refreshUser } = useAuth()
  const [availability, setAvailability] = useState({})
  const [msg, setMsg] = useState('')
  const [error, setError] = useState('')

  useEffect(() => { api.photographer(user.id).then((p) => setAvailability(p.availability || {})).catch(() => {}) }, [user.id])

  function toggle(key) {
    setAvailability((a) => ({ ...a, [key]: !(a[key] !== false) }))
  }

  async function save() {
    setMsg(''); setError('')
    try {
      const updated = await api.updateAvailability(user.id, availability)
      refreshUser(updated)
      setMsg('Availability saved!')
    } catch (err) { setError(err.message) }
  }

  const today = new Date()
  const days = []
  for (let i = 0; i < 21; i++) {
    const d = new Date(today); d.setDate(today.getDate() + i)
    const key = localDateKey(d)
    days.push({ date: d, key, available: availability[key] !== false })
  }

  return (
    <DashboardLayout>
      <h1 className="section-title">Availability Calendar</h1>
      <p className="section-sub mb">Click days to toggle availability. Unavailable days cannot be booked by customers.</p>
      {msg && <div className="alert alert-success">{msg}</div>}
      {error && <div className="alert alert-error">{error}</div>}
      <div className="card" style={{ maxWidth: 860 }}>
        <div className="calendar-grid">
          {days.map(({ date, key, available }) => (
            <div key={key} className={`calendar-day ${available ? 'available' : 'unavailable'}`} onClick={() => toggle(key)} style={{ cursor: 'pointer' }} title="Click to toggle">
              <div className="small">{date.toLocaleDateString('en-IN', { weekday: 'short' })}</div>
              <div>{date.getDate()}</div>
              <div className="small">{date.toLocaleDateString('en-IN', { month: 'short' })}</div>
              <div className="small">{available ? '✓' : '✕'}</div>
            </div>
          ))}
        </div>
        <button className="btn btn-primary btn-lg mt" onClick={save}>Save Availability</button>
      </div>
    </DashboardLayout>
  )
}

/* ============================== Admin Dashboard ============================== */

function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => { api.adminStats().then(setStats).catch(() => {}).finally(() => setLoading(false)) }, [])

  if (loading) return <DashboardLayout><div className="spinner" /></DashboardLayout>
  if (!stats) return <DashboardLayout><div className="alert alert-error">Failed to load admin data.</div></DashboardLayout>

  const maxStatus = Math.max(1, ...Object.values(stats.bookings_by_status || {}))
  const maxEvent = Math.max(1, ...Object.values(stats.bookings_by_event || {}))

  return (
    <DashboardLayout>
      <h1 className="section-title">Admin Overview</h1>
      <p className="section-sub mb">Platform analytics and management at a glance.</p>

      <div className="grid-4 mb">
        <StatCard icon="👥" bg="#eef2ff" value={stats.total_customers} label="Total Customers" />
        <StatCard icon="📸" bg="#ede9fe" value={stats.total_photographers} label="Photographers" />
        <StatCard icon="📅" bg="#dbeafe" value={stats.total_bookings} label="Total Bookings" />
        <StatCard icon="💰" bg="#ecfdf5" value={formatINR(stats.revenue)} label="Platform Revenue" />
      </div>

      {stats.pending_photographers > 0 && (
        <div className="alert alert-info">⏳ {stats.pending_photographers} photographer registration(s) awaiting approval. <Link to="/admin/photographers" style={{ fontWeight: 700 }}>Review now →</Link></div>
      )}

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card">
          <h3 className="card-title">Bookings by Status</h3>
          {Object.entries(stats.bookings_by_status || {}).map(([s, n]) => (
            <div key={s} className="bar-row">
              <span style={{ width: 100 }} className="small"><strong>{s}</strong></span>
              <div className="bar-track"><div className="bar-fill" style={{ width: `${(n / maxStatus) * 100}%` }} /></div>
              <span className="small muted">{n}</span>
            </div>
          ))}
        </div>
        <div className="card">
          <h3 className="card-title">Bookings by Event Type</h3>
          {Object.keys(stats.bookings_by_event || {}).length === 0 ? <p className="muted small">No bookings yet.</p> :
            Object.entries(stats.bookings_by_event).map(([s, n]) => (
              <div key={s} className="bar-row">
                <span style={{ width: 100 }} className="small"><strong>{s}</strong></span>
                <div className="bar-track"><div className="bar-fill" style={{ width: `${(n / maxEvent) * 100}%` }} /></div>
                <span className="small muted">{n}</span>
              </div>
            ))}
        </div>
      </div>

      <div className="grid-3 mt">
        <div className="card center"><div style={{ fontSize: '2rem' }}>✅</div><strong>{stats.approved_photographers}</strong><p className="small muted">Approved Photographers</p></div>
        <div className="card center"><div style={{ fontSize: '2rem' }}>⏳</div><strong>{stats.pending_photographers}</strong><p className="small muted">Pending Approvals</p></div>
        <div className="card center"><div style={{ fontSize: '2rem' }}>🏷️</div><strong>{stats.total_categories}</strong><p className="small muted">Categories</p></div>
      </div>
    </DashboardLayout>
  )
}

function AdminUsersPage() {
  const [users, setUsers] = useState([])
  const [roleFilter, setRoleFilter] = useState('')
  const [loading, setLoading] = useState(true)

  function load() { api.adminUsers(roleFilter || undefined).then(setUsers).catch(() => {}).finally(() => setLoading(false)) }
  useEffect(() => { load() }, [roleFilter])

  async function remove(id, name) {
    if (!window.confirm(`Delete user ${name}? This also removes their bookings.`)) return
    try { await api.adminDeleteUser(id); load() } catch (err) { alert(err.message) }
  }

  return (
    <DashboardLayout>
      <div className="flex spread wrap gap" style={{ alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h1 className="section-title">Manage Users</h1>
          <p className="section-sub">Customers, photographers and admins on the platform.</p>
        </div>
        <select className="select" style={{ width: 200 }} value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
          <option value="">All Roles</option>
          <option value="customer">Customers</option>
          <option value="photographer">Photographers</option>
          <option value="admin">Admins</option>
        </select>
      </div>
      {loading ? <div className="spinner" /> : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>User</th><th>Role</th><th>Location</th><th>Status</th><th>Joined</th><th>Actions</th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>
                    <div className="flex-center gap">
                      <img src={u.avatar} alt="" style={{ width: 38, height: 38, borderRadius: '50%', objectFit: 'cover' }} />
                      <div><strong>{u.name}</strong><div className="small muted">{u.email}</div></div>
                    </div>
                  </td>
                  <td><span className="badge badge-blue" style={{ textTransform: 'capitalize' }}>{u.role}</span></td>
                  <td>{u.location || '—'}</td>
                  <td>{u.role === 'photographer' ? <span className={`badge ${u.status === 'approved' ? 'badge-approved' : u.status === 'pending' ? 'badge-pending' : 'badge-rejected'}`}>{u.status}</span> : <span className="muted small">Active</span>}</td>
                  <td className="small muted">{new Date(u.created_at).toLocaleDateString('en-IN')}</td>
                  <td>{u.role !== 'admin' && <button className="btn btn-danger btn-sm" onClick={() => remove(u.id, u.name)}>Delete</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardLayout>
  )
}

function AdminPhotographersPage() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)

  function load() { api.adminUsers('photographer').then(setUsers).catch(() => {}).finally(() => setLoading(false)) }
  useEffect(() => { load() }, [])

  async function setStatus(id, status) {
    try { await api.adminUpdatePhotographerStatus(id, status); load() } catch (err) { alert(err.message) }
  }

  const pending = users.filter((u) => u.status === 'pending')
  const others = users.filter((u) => u.status !== 'pending')

  function Row({ u }) {
    return (
      <tr>
        <td>
          <div className="flex-center gap">
            <img src={u.avatar} alt="" style={{ width: 38, height: 38, borderRadius: '50%', objectFit: 'cover' }} />
            <div><strong>{u.name}</strong><div className="small muted">{u.email} · {u.location}</div></div>
          </div>
        </td>
        <td>{u.experience || 0} yrs · {formatINR(u.price_per_hour)}/hr</td>
        <td>{(u.categories || []).join(', ') || '—'}</td>
        <td><span className={`badge ${u.status === 'approved' ? 'badge-approved' : u.status === 'pending' ? 'badge-pending' : 'badge-rejected'}`}>{u.status}</span></td>
        <td>
          <div className="flex gap wrap">
            {u.status !== 'approved' && <button className="btn btn-success btn-sm" onClick={() => setStatus(u.id, 'approved')}>✓ Approve</button>}
            {u.status !== 'rejected' && <button className="btn btn-danger btn-sm" onClick={() => setStatus(u.id, 'rejected')}>✕ Reject</button>}
            {u.status === 'approved' && <button className="btn btn-outline btn-sm" onClick={() => setStatus(u.id, 'pending')}>Suspend</button>}
          </div>
        </td>
      </tr>
    )
  }

  return (
    <DashboardLayout>
      <h1 className="section-title">Photographer Approvals</h1>
      <p className="section-sub mb">Approve or reject new photographer registrations.</p>
      {loading ? <div className="spinner" /> : (
        <>
          <h3 className="mb">⏳ Pending Approval ({pending.length})</h3>
          {pending.length === 0 ? <div className="card mb"><EmptyState emoji="🎉" title="No pending applications" text="New photographer registrations will appear here." /></div> : (
            <div className="table-wrap mb">
              <table><thead><tr><th>Photographer</th><th>Experience</th><th>Categories</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>{pending.map((u) => <Row key={u.id} u={u} />)}</tbody></table>
            </div>
          )}
          <h3 className="mb">All Photographers ({others.length})</h3>
          <div className="table-wrap">
            <table><thead><tr><th>Photographer</th><th>Experience</th><th>Categories</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>{others.map((u) => <Row key={u.id} u={u} />)}</tbody></table>
          </div>
        </>
      )}
    </DashboardLayout>
  )
}

function AdminCategoriesPage() {
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState({ name: '', icon: '📸', description: '' })
  const [error, setError] = useState('')
  const [msg, setMsg] = useState('')

  function load() { api.categories().then(setCategories).catch(() => {}) }
  useEffect(() => { load() }, [])

  function set(k, v) { setForm((f) => ({ ...f, [k]: v })) }

  async function add(e) {
    e.preventDefault()
    setError(''); setMsg('')
    try { await api.createCategory(form); setForm({ name: '', icon: '📸', description: '' }); setMsg('Category created!'); load() }
    catch (err) { setError(err.message) }
  }

  async function remove(id, name) {
    if (!window.confirm(`Delete category ${name}?`)) return
    try { await api.deleteCategory(id); load() } catch (err) { setError(err.message) }
  }

  return (
    <DashboardLayout>
      <h1 className="section-title">Manage Categories</h1>
      <p className="section-sub mb">Add or remove photography categories.</p>
      {msg && <div className="alert alert-success">{msg}</div>}
      {error && <div className="alert alert-error">{error}</div>}
      <div className="grid-2" style={{ alignItems: 'start' }}>
        <form className="card" onSubmit={add}>
          <h3 className="card-title">Add Category</h3>
          <div className="form-row">
            <div className="field"><label>Name</label><input className="input" required placeholder="e.g. Wedding" value={form.name} onChange={(e) => set('name', e.target.value)} /></div>
            <div className="field"><label>Icon (emoji)</label><input className="input" placeholder="📸" value={form.icon} onChange={(e) => set('icon', e.target.value)} /></div>
          </div>
          <div className="field"><label>Description</label><input className="input" placeholder="Short description" value={form.description} onChange={(e) => set('description', e.target.value)} /></div>
          <button className="btn btn-primary btn-block">+ Add Category</button>
        </form>
        <div className="grid-2">
          {categories.map((c) => (
            <div key={c.id} className="card center" style={{ padding: 20 }}>
              <div style={{ fontSize: '2rem' }}>{c.icon}</div>
              <strong>{c.name}</strong>
              <p className="small muted">{c.description}</p>
              <button className="btn btn-danger btn-sm mt" onClick={() => remove(c.id, c.name)}>Delete</button>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  )
}

function AdminBookingsPage() {
  const [bookings, setBookings] = useState([])
  const [filter, setFilter] = useState('All')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  function load() { api.adminBookings().then(setBookings).catch(() => {}).finally(() => setLoading(false)) }
  async function changeStatus(id, status) {
    setError('')
    try { await api.updateBookingStatus(id, status); load() }
    catch (err) { setError(err.message) }
  }
  useEffect(() => { load() }, [])

  const filtered = filter === 'All' ? bookings : bookings.filter((b) => b.status === filter)
  const counts = { All: bookings.length }
  ;['Pending', 'Accepted', 'Completed', 'Cancelled', 'Rejected'].forEach((s) => { counts[s] = bookings.filter((b) => b.status === s).length })

  return (
    <DashboardLayout>
      <h1 className="section-title">All Bookings</h1>
      <p className="section-sub mb">Monitor and manage every booking on the platform.</p>
      {error && <div className="alert alert-error">{error}</div>}
      <div className="chip-row mb">
        {Object.keys(counts).map((s) => (
          <button key={s} className={`chip ${filter === s ? 'active' : ''}`} onClick={() => setFilter(s)}>{s} ({counts[s]})</button>
        ))}
      </div>
      {loading ? <div className="spinner" /> : filtered.length === 0 ? (
        <div className="card"><EmptyState emoji="📅" title="No bookings" text="No bookings match this filter." /></div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Customer</th><th>Photographer</th><th>Event</th><th>Date</th><th>Amount</th><th>Status</th><th>Manage</th></tr></thead>
            <tbody>
              {filtered.map((b) => (
                <tr key={b.id}>
                  <td><strong>{b.customer_name}</strong><div className="small muted">{b.customer_email}</div></td>
                  <td>{b.photographer_name}</td>
                  <td>{b.event_type}<div className="small muted">{b.package_name}</div></td>
                  <td>{formatDate(b.date)}<br /><span className="small muted">{b.time}</span></td>
                  <td><strong>{formatINR(b.price)}</strong></td>
                  <td><StatusBadge status={b.status} /></td>
                  <td>
                    <select className="select" style={{ minWidth: 132, padding: '8px 10px', fontSize: '0.84rem' }} value={b.status} onChange={(e) => changeStatus(b.id, e.target.value)} aria-label={`Manage booking ${b.id}`}>
                      {['Pending', 'Accepted', 'Rejected', 'Cancelled', 'Completed'].map((status) => <option key={status} value={status}>{status}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardLayout>
  )
}

function AdminActivitiesPage() {
  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { api.adminActivities().then(setActivities).catch(() => {}).finally(() => setLoading(false)) }, [])

  return (
    <DashboardLayout>
      <h1 className="section-title">Platform Activities</h1>
      <p className="section-sub mb">Real-time log of important platform events.</p>
      {loading ? <div className="spinner" /> : activities.length === 0 ? (
        <div className="card"><EmptyState emoji="📈" title="No activities yet" text="Platform activity will be logged here." /></div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          {activities.map((a) => (
            <div key={a.id} className="notification-item">
              <span style={{ fontSize: '1.3rem' }}>📌</span>
              <div style={{ flex: 1 }}>
                <strong>{a.action}</strong>
                <p className="small muted">{a.details}</p>
                <span className="small muted">{new Date(a.created_at).toLocaleString('en-IN')}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  )
}

/* ============================== App Routes ============================== */

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/photographers" element={<PhotographersList />} />
      <Route path="/photographers/:id" element={<PhotographerProfile />} />
      <Route path="/book/:photographerId" element={<ProtectedRoute roles={['customer']}><BookingPage /></ProtectedRoute>} />

      {/* Customer */}
      <Route path="/customer/dashboard" element={<ProtectedRoute roles={['customer']}><CustomerDashboard /></ProtectedRoute>} />
      <Route path="/customer/bookings" element={<ProtectedRoute roles={['customer']}><MyBookingsPage /></ProtectedRoute>} />
      <Route path="/customer/notifications" element={<ProtectedRoute roles={['customer']}><NotificationsPage /></ProtectedRoute>} />
      <Route path="/customer/settings" element={<ProtectedRoute roles={['customer']}><SettingsPage /></ProtectedRoute>} />

      {/* Photographer */}
      <Route path="/photographer/dashboard" element={<ProtectedRoute roles={['photographer']}><PhotographerDashboard /></ProtectedRoute>} />
      <Route path="/photographer/profile" element={<ProtectedRoute roles={['photographer']}><PhotographerProfilePage /></ProtectedRoute>} />
      <Route path="/photographer/portfolio" element={<ProtectedRoute roles={['photographer']}><PhotographerPortfolioPage /></ProtectedRoute>} />
      <Route path="/photographer/packages" element={<ProtectedRoute roles={['photographer']}><PhotographerPackagesPage /></ProtectedRoute>} />
      <Route path="/photographer/availability" element={<ProtectedRoute roles={['photographer']}><PhotographerAvailabilityPage /></ProtectedRoute>} />
      <Route path="/photographer/bookings" element={<ProtectedRoute roles={['photographer']}><MyBookingsPage /></ProtectedRoute>} />
      <Route path="/photographer/notifications" element={<ProtectedRoute roles={['photographer']}><NotificationsPage /></ProtectedRoute>} />
      <Route path="/photographer/settings" element={<ProtectedRoute roles={['photographer']}><SettingsPage /></ProtectedRoute>} />

      {/* Admin */}
      <Route path="/admin/dashboard" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute roles={['admin']}><AdminUsersPage /></ProtectedRoute>} />
      <Route path="/admin/photographers" element={<ProtectedRoute roles={['admin']}><AdminPhotographersPage /></ProtectedRoute>} />
      <Route path="/admin/bookings" element={<ProtectedRoute roles={['admin']}><AdminBookingsPage /></ProtectedRoute>} />
      <Route path="/admin/categories" element={<ProtectedRoute roles={['admin']}><AdminCategoriesPage /></ProtectedRoute>} />
      <Route path="/admin/activities" element={<ProtectedRoute roles={['admin']}><AdminActivitiesPage /></ProtectedRoute>} />
      <Route path="/admin/notifications" element={<ProtectedRoute roles={['admin']}><NotificationsPage /></ProtectedRoute>} />
      <Route path="/admin/settings" element={<ProtectedRoute roles={['admin']}><SettingsPage /></ProtectedRoute>} />

      <Route path="*" element={<PublicLayout><div className="container section"><EmptyState emoji="🧭" title="Page not found" text="The page you're looking for doesn't exist." action={<Link to="/" className="btn btn-primary">Go Home</Link>} /></div></PublicLayout>} />
    </Routes>
  )
}
