import { useEffect, useState } from 'react'
import api from '../api'
import { getUser } from '../auth'
import { errorMessage } from '../utils'
import '../components/AppUi.css'
import '../components/RecipientUi.css'

export default function Profile() {
  const [form, setForm] = useState(null)
  const [account, setAccount] = useState({ email: '', role: '' })
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .get('/users/me')
      .then(({ data }) => {
        setAccount({ email: data.email, role: data.role })
        setForm({
          name: data.name,
          contactNumber: data.contactNumber,
          organisationName: data.organisationName || '',
          city: data.city || '',
          address: data.address || '',
        })
      })
      .catch((err) => setError(errorMessage(err)))
  }, [])

  const update = (e) => {
    setSaved(false)
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setSaved(false)

    if (!/^[0-9]{10}$/.test(form.contactNumber)) {
      setError('Contact number must contain exactly 10 digits.')
      return
    }

    setSaving(true)
    try {
      const { data } = await api.put('/users/me', form)
      // Keep the name in the sidebar and greetings up to date
      localStorage.setItem('user', JSON.stringify({ ...getUser(), name: data.name }))
      window.dispatchEvent(new Event('remeal:user'))
      setSaved(true)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  if (!form) {
    return error ? <p className="ui-error" role="alert">{error}</p> : <p className="page-sub">Loading…</p>
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">My profile</h1>
          <p className="page-sub">Keep your details up to date so pickups and deliveries go smoothly.</p>
        </div>
      </div>

      <form className="form-card" onSubmit={submit}>
        <div className="ui-grid">
          <label className="ui-field">
            <span>Email</span>
            <input value={account.email} disabled />
          </label>
          <label className="ui-field">
            <span>Role</span>
            <input value={account.role.charAt(0) + account.role.slice(1).toLowerCase()} disabled />
          </label>
          <label className="ui-field">
            <span>Full name</span>
            <input name="name" value={form.name} onChange={update} maxLength={100} required />
          </label>
          <label className="ui-field">
            <span>Contact number</span>
            <input name="contactNumber" value={form.contactNumber} onChange={update} placeholder="10 digits" required />
          </label>
          <label className="ui-field">
            <span>Organisation name (optional)</span>
            <input name="organisationName" value={form.organisationName} onChange={update} maxLength={150} />
          </label>
          <label className="ui-field">
            <span>City</span>
            <input name="city" value={form.city} onChange={update} maxLength={100} required />
          </label>
          <label className="ui-field full">
            <span>Address</span>
            <input name="address" value={form.address} onChange={update} maxLength={255} required />
          </label>
        </div>

        {saved && <p className="ui-success" role="status">Your profile has been updated.</p>}
        {error && <p className="ui-error" role="alert">{error}</p>}

        <div className="form-actions">
          <button type="submit" className="ui-btn ui-btn-green" disabled={saving}>
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </form>
    </div>
  )
}