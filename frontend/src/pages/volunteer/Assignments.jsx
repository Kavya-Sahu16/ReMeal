import { useEffect, useState } from 'react'
import api from '../../api'
import { errorMessage } from '../../utils'
import '../../components/AppUi.css'
import '../../components/RecipientUi.css'
import '../../components/RequestsUi.css'

// Where the delivery is right now
function stage(r) {
  if (r.deliveryStatus === 'CONFIRMED') return { label: 'Completed', chip: 'completed' }
  if (r.deliveryStatus === 'DELIVERED') return { label: 'Delivered', chip: 'approved' }
  if (r.deliveryStatus === 'PICKED_UP') return { label: 'Picked up', chip: 'approved' }
  if (r.assignmentStatus === 'ACCEPTED') return { label: 'Accepted', chip: 'approved' }
  return { label: 'New assignment', chip: 'pending' }
}

// What the volunteer should do next
function nextStep(r) {
  if (r.deliveryStatus === 'CONFIRMED' || r.deliveryStatus === 'DELIVERED') return null
  if (r.deliveryStatus === 'PICKED_UP') return { label: 'Mark delivered', path: 'deliver' }
  if (r.assignmentStatus === 'ACCEPTED') return { label: 'Mark picked up', path: 'pickup' }
  return { label: 'Accept', path: 'accept' }
}

export default function Assignments() {
  const [assignments, setAssignments] = useState(null)
  const [busyId, setBusyId] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .get('/requests/assignments')
      .then((res) => setAssignments(res.data))
      .catch((err) => {
        setError(errorMessage(err))
        setAssignments([])
      })
  }, [])

  const run = async (r, path) => {
    setError('')
    setBusyId(r.id)
    try {
      const { data } = await api.put(`/requests/${r.id}/${path}`)
      setAssignments((list) => list.map((x) => (x.id === r.id ? data : x)))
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
          <h1 className="page-title">My assignments</h1>
          <p className="page-sub">Accept a delivery, pick the food up, then deliver it.</p>
        </div>
      </div>

      {error && <p className="ui-error" role="alert">{error}</p>}

      {assignments === null && <p className="page-sub">Loading…</p>}

      {assignments && assignments.length === 0 && !error && (
        <div className="empty">
          <p>No deliveries are assigned to you yet. Share your volunteer ID with donors.</p>
        </div>
      )}

      {assignments && assignments.length > 0 && (
        <div className="rows">
          <div className="row row-vol row-head">
            <span>Food</span>
            <span>From and to</span>
            <span>Status</span>
            <span />
          </div>
          {assignments.map((r, i) => {
            const s = stage(r)
            const next = nextStep(r)
            return (
              <div className="row row-vol" key={r.id} style={{ animationDelay: `${i * 60}ms` }}>
                <span>
                  <strong>{r.foodName}</strong>
                </span>
                <span>
                  From {r.donorName}
                  <small>To {r.recipientName}</small>
                </span>
                <span>
                  <span className={`chip chip-${s.chip}`}>{s.label}</span>
                </span>
                <span className="row-actions">
                  {next && (
                    <button
                      type="button"
                      className="ui-btn ui-btn-green ui-btn-small"
                      disabled={busyId === r.id}
                      onClick={() => run(r, next.path)}
                    >
                      {busyId === r.id ? 'Please wait…' : next.label}
                    </button>
                  )}
                  {r.deliveryStatus === 'DELIVERED' && <small>Waiting for the recipient to confirm</small>}
                </span>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}