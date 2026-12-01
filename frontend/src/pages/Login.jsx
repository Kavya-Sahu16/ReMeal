import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import api from '../api'
import './Auth.css'

function Field({ label, ...props }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input {...props} />
    </label>
  )
}

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { data } = await api.post('/auth/login', form)
      localStorage.setItem('token', data.token)
      localStorage.setItem(
        'user',
        JSON.stringify({
          userId: data.userId,
          name: data.name,
          email: data.email,
          role: data.role,
        })
      )
      navigate(`/${data.role.toLowerCase()}`)
    } catch (err) {
      setError(
        err.response?.status === 401
          ? 'Invalid email or password.'
          : 'Something went wrong. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth">
      <aside className="auth-side">
        <Link to="/" className="logo">ReMeal</Link>
        <p className="auth-quote">
          “The leftovers on your plate could be someone’s only meal today.”
        </p>
      </aside>

      <main className="auth-main">
        <form className="auth-form" onSubmit={submit}>
          <h1>Welcome back</h1>
          <p className="auth-sub">Log in to share a meal or receive one.</p>

          {location.state?.registered && (
            <p className="auth-success">Account created. Please log in.</p>
          )}

          <Field label="Email" name="email" type="email" value={form.email} onChange={update} required />
          <Field label="Password" name="password" type="password" value={form.password} onChange={update} required />

          {error && <p className="auth-error" role="alert">{error}</p>}

          <button type="submit" className="auth-btn" disabled={loading}>
            {loading ? 'Logging in…' : 'Login'}
          </button>
          <p className="auth-switch">
            New here? <Link to="/register">Create an account</Link>
          </p>
        </form>
      </main>
    </div>
  )
}