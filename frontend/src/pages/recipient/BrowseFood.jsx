import { useEffect, useState } from 'react'
import api from '../../api'
import { categories, categoryLabel, errorMessage, formatDateTime } from '../../utils'
import '../../components/AppUi.css'
import '../../components/RecipientUi.css'

const emptyFilters = {
  foodName: '',
  city: '',
  category: '',
  minQuantity: '',
  maxQuantity: '',
  expiryFrom: '',
  expiryTo: '',
}

// Only sends the filters that were actually filled in
function buildParams(filters) {
  const params = {}
  Object.entries(filters).forEach(([key, value]) => {
    if (value === '') return
    params[key] = key.startsWith('expiry') ? `${value}:00` : value
  })
  return params
}

export default function BrowseFood() {
  const [filters, setFilters] = useState(emptyFilters)
  const [donations, setDonations] = useState(null)
  const [requested, setRequested] = useState([])
  const [busyId, setBusyId] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    api
      .get('/donations/available')
      .then((res) => setDonations(res.data))
      .catch((err) => {
        setError(errorMessage(err))
        setDonations([])
      })
  }, [])

  const update = (e) => setFilters({ ...filters, [e.target.name]: e.target.value })

  const search = async (f) => {
    setError('')
    setNotice('')
    try {
      const { data } = await api.get('/donations/available', { params: buildParams(f) })
      setDonations(data)
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  const apply = (e) => {
    e.preventDefault()
    search(filters)
  }

  const clear = () => {
    setFilters(emptyFilters)
    search(emptyFilters)
  }

  const request = async (donation) => {
    setError('')
    setNotice('')
    setBusyId(donation.id)
    try {
      await api.post('/requests', { donationId: donation.id })
      setRequested([...requested, donation.id])
      setNotice(`Request sent for “${donation.foodName}”. You can track it in My requests.`)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">Find food</h1>
          <p className="page-sub">Browse what donors have shared and request what you need.</p>
        </div>
      </div>

      <form className="filters" onSubmit={apply}>
        <label className="ui-field">
          <span>Food name</span>
          <input name="foodName" value={filters.foodName} onChange={update} placeholder="e.g. rice" />
        </label>
        <label className="ui-field">
          <span>City</span>
          <input name="city" value={filters.city} onChange={update} />
        </label>
        <label className="ui-field">
          <span>Category</span>
          <select name="category" value={filters.category} onChange={update}>
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </label>
        <label className="ui-field">
          <span>Min quantity</span>
          <input name="minQuantity" type="number" min="0" step="0.01" value={filters.minQuantity} onChange={update} />
        </label>
        <label className="ui-field">
          <span>Max quantity</span>
          <input name="maxQuantity" type="number" min="0" step="0.01" value={filters.maxQuantity} onChange={update} />
        </label>
        <label className="ui-field">
          <span>Expires after</span>
          <input name="expiryFrom" type="datetime-local" value={filters.expiryFrom} onChange={update} />
        </label>
        <label className="ui-field">
          <span>Expires before</span>
          <input name="expiryTo" type="datetime-local" value={filters.expiryTo} onChange={update} />
        </label>
        <div className="filter-actions">
          <button type="submit" className="ui-btn ui-btn-green">Apply filters</button>
          <button type="button" className="ui-btn ui-btn-ghost" onClick={clear}>Clear</button>
        </div>
      </form>

      {notice && <p className="ui-success" role="status">{notice}</p>}
      {error && <p className="ui-error" role="alert">{error}</p>}

      {donations === null && <p className="page-sub">Loading…</p>}

      {donations && donations.length === 0 && !error && (
        <div className="empty">
          <p>No food matches right now. Try clearing the filters, or check back soon.</p>
        </div>
      )}

      {donations && donations.length > 0 && (
        <div className="food-grid">
          {donations.map((d, i) => (
            <article className="food-card" key={d.id} style={{ animationDelay: `${i * 70}ms` }}>
              <span className="chip chip-available">{categoryLabel(d.category)}</span>
              <h3>{d.foodName}</h3>
              <p className="food-desc">{d.description || 'No extra details were added.'}</p>
              <ul className="food-meta">
                <li>{Number(d.quantity)} {d.quantityUnit}</li>
                <li>{d.city}</li>
                <li>Expires {formatDateTime(d.expiryDateTime)}</li>
              </ul>
              <button
                type="button"
                className="ui-btn ui-btn-green"
                disabled={requested.includes(d.id) || busyId === d.id}
                onClick={() => request(d)}
              >
                {requested.includes(d.id) ? 'Requested' : busyId === d.id ? 'Sending…' : 'Request this food'}
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}