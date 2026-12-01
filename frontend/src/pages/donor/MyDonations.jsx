import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../api'
import { categoryLabel, errorMessage, formatDateTime } from '../../utils'
import '../../components/AppUi.css'

const statusLabel = { AVAILABLE: 'Available', CLAIMED: 'Claimed', COMPLETED: 'Completed' }

export default function MyDonations() {
  const [donations, setDonations] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .get('/donations/my')
      .then((res) => setDonations(res.data))
      .catch((err) => {
        setError(errorMessage(err))
        setDonations([])
      })
  }, [])

  const remove = async (donation) => {
    if (!window.confirm(`Delete “${donation.foodName}”?`)) return
    setError('')
    try {
      await api.delete(`/donations/${donation.id}`)
      setDonations(donations.filter((d) => d.id !== donation.id))
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">My donations</h1>
          <p className="page-sub">Only available donations can be edited or deleted.</p>
        </div>
        <Link to="/donor/donations/new" className="ui-btn ui-btn-yellow">Add donation</Link>
      </div>

      {error && <p className="ui-error" role="alert">{error}</p>}

      {donations === null && <p className="page-sub">Loading…</p>}

      {donations && donations.length === 0 && !error && (
        <div className="empty">
          <p>You haven’t shared any food yet.</p>
          <Link to="/donor/donations/new" className="ui-btn ui-btn-green">Add your first donation</Link>
        </div>
      )}

      {donations && donations.length > 0 && (
        <div className="rows">
          <div className="row row-head">
            <span>Food</span>
            <span>Quantity</span>
            <span>Expires</span>
            <span>Status</span>
            <span />
          </div>
          {donations.map((d, i) => (
            <div className="row" key={d.id} style={{ animationDelay: `${i * 60}ms` }}>
              <span>
                <strong>{d.foodName}</strong>
                <small>{categoryLabel(d.category)} · {d.city}</small>
              </span>
              <span>{Number(d.quantity)} {d.quantityUnit}</span>
              <span>{formatDateTime(d.expiryDateTime)}</span>
              <span>
                <span className={`chip chip-${d.status.toLowerCase()}`}>{statusLabel[d.status] || d.status}</span>
              </span>
              <span className="row-actions">
                {d.status === 'AVAILABLE' ? (
                  <>
                    <Link to={`/donor/donations/${d.id}/edit`} className="ui-btn ui-btn-ghost ui-btn-small">Edit</Link>
                    <button type="button" className="ui-btn ui-btn-danger ui-btn-small" onClick={() => remove(d)}>Delete</button>
                  </>
                ) : (
                  <small>Locked</small>
                )}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}