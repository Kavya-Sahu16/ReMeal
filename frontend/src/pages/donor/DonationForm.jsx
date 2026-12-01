import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import api from '../../api'
import { categories, errorMessage } from '../../utils'
import '../../components/AppUi.css'

const empty = {
  foodName: '',
  category: 'COOKED_MEALS',
  description: '',
  quantity: '',
  quantityUnit: '',
  pickupAddress: '',
  city: '',
  preparationDateTime: '',
  expiryDateTime: '',
}

export default function DonationForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const [form, setForm] = useState(empty)
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  // When editing, load the existing donation into the form
  useEffect(() => {
    if (!isEdit) return
    api
      .get(`/donations/${id}`)
      .then(({ data }) =>
        setForm({
          foodName: data.foodName,
          category: data.category,
          description: data.description || '',
          quantity: data.quantity,
          quantityUnit: data.quantityUnit,
          pickupAddress: data.pickupAddress,
          city: data.city,
          preparationDateTime: data.preparationDateTime.slice(0, 16),
          expiryDateTime: data.expiryDateTime.slice(0, 16),
        })
      )
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false))
  }, [id, isEdit])

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setError('')

    if (Number(form.quantity) <= 0) {
      setError('Quantity must be greater than zero.')
      return
    }
    if (new Date(form.expiryDateTime) <= new Date(form.preparationDateTime)) {
      setError('Expiry time must be after the preparation time.')
      return
    }

    setSaving(true)
    try {
      const payload = { ...form, quantity: Number(form.quantity) }
      if (isEdit) await api.put(`/donations/${id}`, payload)
      else await api.post('/donations', payload)
      navigate('/donor/donations')
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <p className="page-sub">Loading…</p>

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">{isEdit ? 'Edit donation' : 'Add a donation'}</h1>
          <p className="page-sub">Tell us what you have, and when it needs to be picked up.</p>
        </div>
      </div>

      <form className="form-card" onSubmit={submit}>
        <div className="ui-grid">
          <label className="ui-field">
            <span>Food name</span>
            <input name="foodName" value={form.foodName} onChange={update} placeholder="e.g. Rice and lentils" maxLength={100} required />
          </label>
          <label className="ui-field">
            <span>Category</span>
            <select name="category" value={form.category} onChange={update}>
              {categories.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </label>
          <label className="ui-field">
            <span>Quantity</span>
            <input name="quantity" type="number" step="0.01" min="0.01" value={form.quantity} onChange={update} required />
          </label>
          <label className="ui-field">
            <span>Unit</span>
            <input name="quantityUnit" list="units" value={form.quantityUnit} onChange={update} placeholder="e.g. plates, kg" maxLength={30} required />
            <datalist id="units">
              <option value="plates" />
              <option value="packets" />
              <option value="kg" />
              <option value="litres" />
              <option value="pieces" />
            </datalist>
          </label>
          <label className="ui-field">
            <span>Prepared on</span>
            <input name="preparationDateTime" type="datetime-local" value={form.preparationDateTime} onChange={update} required />
          </label>
          <label className="ui-field">
            <span>Expires on</span>
            <input name="expiryDateTime" type="datetime-local" value={form.expiryDateTime} onChange={update} required />
          </label>
          <label className="ui-field">
            <span>City</span>
            <input name="city" value={form.city} onChange={update} maxLength={100} required />
          </label>
          <label className="ui-field">
            <span>Pickup address</span>
            <input name="pickupAddress" value={form.pickupAddress} onChange={update} maxLength={255} required />
          </label>
          <label className="ui-field full">
            <span>Description (optional)</span>
            <textarea name="description" value={form.description} onChange={update} maxLength={1000} placeholder="Anything the volunteer or recipient should know" />
          </label>
        </div>

        {error && <p className="ui-error" role="alert">{error}</p>}

        <div className="form-actions">
          <button type="submit" className="ui-btn ui-btn-green" disabled={saving}>
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Add donation'}
          </button>
          <Link to="/donor/donations" className="ui-btn ui-btn-ghost">Cancel</Link>
        </div>
      </form>
    </div>
  )
}