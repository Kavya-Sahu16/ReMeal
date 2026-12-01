import { useEffect, useState } from 'react'
import api from '../../api'
import { requestProgress, requestStatusLabel } from '../../status'
import { errorMessage, formatDateTime } from '../../utils'
import '../../components/AppUi.css'
import '../../components/RecipientUi.css'
import '../../components/RequestsUi.css'

export default function ReceivedRequests() {
  const [requests, setRequests] = useState(null)
  const [volunteerIds, setVolunteerIds] = useState({})
  const [busyId, setBusyId] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .get('/requests/received')
      .then((res) => setRequests(res.data))
      .catch((err) => {
        setError(errorMessage(err))
        setRequests([])
      })
  }, [])

  // Approve, reject or assign: the server returns the updated request
  const act = async (r, path) => {
    setError('')
    setBusyId(r.id)
    try {
      const { data } = await api.put(path)
      setRequests((list) => list.map((x) => (x.id === r.id ? data : x)))
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusyId(null)
    }
  }

  const assign = (r) => {
    const volunteerId = volunteerIds[r.id]
    if (!volunteerId) {
      setError('Enter the volunteer’s ID first.')
      return
    }
    act(r, `/requests/${r.id}/assign/${volunteerId}`)
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">Requests received</h1>
          <p className="page-sub">
            Approve a request, then assign a volunteer using their ID (volunteers can find it on their dashboard).
          </p>
        </div>
      </div>

      {error && <p className="ui-error" role="alert">{error}</p>}

      {requests === null && <p className="page-sub">Loading…</p>}

      {requests && requests.length === 0 && !error && (
        <div className="empty">
          <p>No one has requested your food yet.</p>
        </div>
      )}

      {requests && requests.length > 0 && (
        <div className="rows">
          <div className="row row-don row-head">
            <span>Food</span>
            <span>Recipient</span>
            <span>Request</span>
            <span>Progress</span>
            <span />
          </div>
          {requests.map((r, i) => (
            <div className="row row-don" key={r.id} style={{ animationDelay: `${i * 60}ms` }}>
              <span>
                <strong>{r.foodName}</strong>
                <small>Requested {formatDateTime(r.requestedAt)}</small>
              </span>
              <span>
                {r.recipientName}
                {r.volunteerName && <small>Volunteer: {r.volunteerName}</small>}
              </span>
              <span>
                <span className={`chip chip-${r.requestStatus.toLowerCase()}`}>
                  {requestStatusLabel[r.requestStatus]}
                </span>
              </span>
              <span>{requestProgress(r)}</span>
              <span className="row-actions">
                {r.requestStatus === 'PENDING' && (
                  <>
                    <button type="button" className="ui-btn ui-btn-green ui-btn-small" disabled={busyId === r.id} onClick={() => act(r, `/requests/${r.id}/approve`)}>
                      Approve
                    </button>
                    <button type="button" className="ui-btn ui-btn-danger ui-btn-small" disabled={busyId === r.id} onClick={() => act(r, `/requests/${r.id}/reject`)}>
                      Reject
                    </button>
                  </>
                )}
                {r.requestStatus === 'APPROVED' && r.assignmentStatus === 'NOT_ASSIGNED' && (
                  <div className="assign">
                    <input
                      type="number"
                      min="1"
                      placeholder="Volunteer ID"
                      aria-label="Volunteer ID"
                      value={volunteerIds[r.id] || ''}
                      onChange={(e) => setVolunteerIds({ ...volunteerIds, [r.id]: e.target.value })}
                    />
                    <button type="button" className="ui-btn ui-btn-yellow ui-btn-small" disabled={busyId === r.id} onClick={() => assign(r)}>
                      Assign
                    </button>
                  </div>
                )}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}