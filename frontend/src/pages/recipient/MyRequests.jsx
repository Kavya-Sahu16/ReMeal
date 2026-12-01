import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../api'
import { requestProgress, requestStatusLabel } from '../../status'
import { errorMessage, formatDateTime } from '../../utils'
import '../../components/AppUi.css'
import '../../components/RecipientUi.css'

export default function MyRequests() {
  const [requests, setRequests] = useState(null)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)

  useEffect(() => {
    api
      .get('/requests/my')
      .then((res) => setRequests(res.data))
      .catch((err) => {
        setError(errorMessage(err))
        setRequests([])
      })
  }, [])

  const confirmDelivery = async (r) => {
    setError('')
    setBusyId(r.id)
    try {
      const { data } = await api.put(`/requests/${r.id}/confirm`)
      setRequests(requests.map((x) => (x.id === r.id ? data : x)))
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
          <h1 className="page-title">My requests</h1>
          <p className="page-sub">Track every request, from approval to delivery.</p>
        </div>
        <Link to="/recipient/food" className="ui-btn ui-btn-yellow">Find food</Link>
      </div>

      {error && <p className="ui-error" role="alert">{error}</p>}

      {requests === null && <p className="page-sub">Loading…</p>}

      {requests && requests.length === 0 && !error && (
        <div className="empty">
          <p>You haven’t requested any food yet.</p>
          <Link to="/recipient/food" className="ui-btn ui-btn-green">Find food</Link>
        </div>
      )}

      {requests && requests.length > 0 && (
        <div className="rows">
          <div className="row row-req row-head">
            <span>Food</span>
            <span>Donor</span>
            <span>Request</span>
            <span>Progress</span>
            <span />
          </div>
          {requests.map((r, i) => (
            <div className="row row-req" key={r.id} style={{ animationDelay: `${i * 60}ms` }}>
              <span>
                <strong>{r.foodName}</strong>
                <small>Requested {formatDateTime(r.requestedAt)}</small>
              </span>
              <span>
                {r.donorName}
                {r.volunteerName && <small>Volunteer: {r.volunteerName}</small>}
              </span>
              <span>
                <span className={`chip chip-${r.requestStatus.toLowerCase()}`}>
                  {requestStatusLabel[r.requestStatus]}
                </span>
              </span>
              <span>{requestProgress(r)}</span>
              <span className="row-actions">
                {r.deliveryStatus === 'DELIVERED' && (
                  <button
                    type="button"
                    className="ui-btn ui-btn-green ui-btn-small"
                    disabled={busyId === r.id}
                    onClick={() => confirmDelivery(r)}
                  >
                    {busyId === r.id ? 'Confirming…' : 'Confirm delivery'}
                  </button>
                )}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}