import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api'
import './Auth.css'

const roles = [
  { value: 'DONOR', label: 'Donor', color: 'green' },
  { value: 'RECIPIENT', label: 'Recipient', color: 'yellow' },
  { value: 'VOLUNTEER', label: 'Volunteer', color: 'red' },
]

function Field({ label, ...props }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input {...props} />
    </label>
  )
}

export default function Register() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    role: 'DONOR',
    name: '',
    contactNumber: '',
    email: '',
    password: '',
    organisationName: '',
    city: '',
    address: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setError('')

    if (!/^[0-9]{10}$/.test(form.contactNumber)) {
      setError('Contact number must contain exactly 10 digits.')
      return
    }
    if (form.password.length < 8) {
      setError('Password must contain at least 8 characters.')
      return
    }

    setLoading(true)
    try {
      await api.post('/auth/register', form)
      navigate('/login', { state: { registered: true } })
        } catch (err) {
      console.log(err.response)
      const status = err.response?.status
      setError(
        err.response?.data?.message ||
          (status
            ? `Request failed (status ${status}).`
            : 'Cannot reach the server. Is the backend running?')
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
          “Sharing food never leaves you with less. It simply fills someone else’s stomach.”
        </p>
      </aside>

      <main className="auth-main">
        <form className="auth-form" onSubmit={submit}>
          <h1>Create your account</h1>
          <p className="auth-sub">First, tell us how you’d like to take part.</p>

          <div className="roles">
            {roles.map((r) => (
              <button
                type="button"
                key={r.value}
                className={`role role-${r.color} ${form.role === r.value ? 'active' : ''}`}
                aria-pressed={form.role === r.value}
                onClick={() => setForm({ ...form, role: r.value })}
              >
                {r.label}
              </button>
            ))}
          </div>

          <div className="grid2">
            <Field label="Full name" name="name" value={form.name} onChange={update} required />
            <Field label="Contact number" name="contactNumber" value={form.contactNumber} onChange={update} placeholder="10 digits" required />
            <Field label="Email" name="email" type="email" value={form.email} onChange={update} required />
            <Field label="Password" name="password" type="password" value={form.password} onChange={update} placeholder="Minimum 8 characters" required />
            <Field label="Organisation name (optional)" name="organisationName" value={form.organisationName} onChange={update} />
            <Field label="City" name="city" value={form.city} onChange={update} required />
          </div>
          <Field label="Address" name="address" value={form.address} onChange={update} placeholder="Full address for pickup or delivery" required />

          {error && <p className="auth-error" role="alert">{error}</p>}

          <button type="submit" className="auth-btn" disabled={loading}>
            {loading ? 'Creating account…' : 'Create account'}
          </button>
          <p className="auth-switch">
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </form>
      </main>
    </div>
  )
}