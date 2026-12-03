import { useEffect, useState } from 'react'
import api from '../../api'
import { errorMessage, formatDateTime } from '../../utils'
import '../../components/AppUi.css'
import '../../components/RecipientUi.css'
import '../../components/RequestsUi.css'

function stage(r) {
  if (r.deliveryStatus === 'CONFIRMED') {
    return { label: 'Completed', chip: 'completed' }
  }

  if (r.deliveryStatus === 'DELIVERED') {
    return { label: 'Delivered', chip: 'approved' }
  }

  if (r.deliveryStatus === 'PICKED_UP') {
    return { label: 'Picked up', chip: 'approved' }
  }

  if (r.assignmentStatus === 'ACCEPTED') {
    return { label: 'Accepted', chip: 'approved' }
  }

  return { label: 'New assignment', chip: 'pending' }
}

function nextStep(r) {
  if (
    r.deliveryStatus === 'CONFIRMED' ||
    r.deliveryStatus === 'DELIVERED'
  ) {
    return null
  }

  if (r.deliveryStatus === 'PICKED_UP') {
    return { label: 'Mark delivered', path: 'deliver' }
  }

  if (r.assignmentStatus === 'ACCEPTED') {
    return { label: 'Mark picked up', path: 'pickup' }
  }

  return null
}

export default function Assignments() {
  const [available, setAvailable] = useState(null)
  const [assignments, setAssignments] = useState(null)
  const [busyId, setBusyId] = useState(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadData = async () => {
    setError('')

    try {
      const [availableRes, assignmentsRes] = await Promise.all([
        api.get('/requests/available'),
        api.get('/requests/assignments'),
      ])

      setAvailable(availableRes.data)
      setAssignments(assignmentsRes.data)
    } catch (err) {
      setError(errorMessage(err))
      setAvailable((prev) => prev ?? [])
      setAssignments((prev) => prev ?? [])
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleAvailableAction = async (r, action) => {
    setError('')
    setMessage('')
    setBusyId(r.id)

    try {
      const { data } = await api.put(
        `/requests/${r.id}/${action}`
      )

      // Remove the opportunity from available deliveries.
      setAvailable((list) =>
        list.filter((item) => item.id !== r.id)
      )

      if (action === 'accept') {
        // Add accepted delivery to My Assignments.
        setAssignments((list) => {
          const current = list || []
          return [
            data,
            ...current.filter((item) => item.id !== r.id),
          ]
        })

        setMessage('Delivery accepted successfully.')
      } else {
        setMessage(
          'Delivery rejected. It remains available to other volunteers.'
        )
      }

      // Refresh both lists from the backend.
      await loadData()
    } catch (err) {
      const errorText = errorMessage(err)

      if (action === 'accept') {
        setMessage('Already accepted by another volunteer, or this delivery is no longer available.')
      } else {
        setError(errorText)
      }

      await loadData()
    } finally {
      setBusyId(null)
    }
  }

  const run = async (r, path) => {
    setError('')
    setMessage('')
    setBusyId(r.id)

    try {
      const { data } = await api.put(
        `/requests/${r.id}/${path}`
      )

      setAssignments((list) =>
        list.map((item) =>
          item.id === r.id ? data : item
        )
      )
    } catch (err) {
      setError(errorMessage(err))
      await loadData()
    } finally {
      setBusyId(null)
    }
  }

  const showValue = (value) => value || 'Not provided'

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">Deliveries</h1>
          <p className="page-sub">
            Explore available deliveries and manage your accepted assignments.
          </p>
        </div>

        <button
          type="button"
          className="ui-btn ui-btn-yellow"
          onClick={loadData}
        >
          Refresh
        </button>
      </div>

      {error && (
        <p className="ui-error" role="alert">{error}</p>
      )}

      {message && (
        <p className="ui-success" role="status">{message}</p>
      )}

      {/* AVAILABLE DELIVERIES */}

      <section style={{ marginBottom: '35px' }}>
        <h2>Available Deliveries</h2>

        <p className="page-sub">
          Accept a delivery opportunity to become its assigned volunteer.
        </p>

        {available === null && (
          <p className="page-sub">Loading available deliveries...</p>
        )}

        {available && available.length === 0 && (
          <div className="empty">
            <p>No available deliveries right now.</p>
          </div>
        )}

        {available && available.length > 0 && (
          <div className="rows">
            {available.map((r) => (
              <div className="row" key={r.id}>
                <div>
                  <strong>{r.foodName}</strong>

                  <small>
                    Quantity: {r.quantity != null
                      ? `${r.quantity} ${r.quantityUnit || ''}`
                      : 'Not provided'}
                  </small>
                </div>

                <div>
                  From: {showValue(r.donorName)}
                  <small>
                    To: {showValue(r.recipientName)}
                  </small>
                </div>

                <div>
                  <small>
                    Pickup: {showValue(r.pickupAddress)}
                  </small>

                  <small>
                    Expires: {r.expiryDateTime
                      ? formatDateTime(r.expiryDateTime)
                      : 'Not provided'}
                  </small>
                </div>

                <div className="row-actions">
                  <button
                    type="button"
                    className="ui-btn ui-btn-green ui-btn-small"
                    disabled={busyId === r.id}
                    onClick={() =>
                      handleAvailableAction(r, 'accept')
                    }
                  >
                    {busyId === r.id ? 'Please wait...' : 'Accept'}
                  </button>

                  <button
                    type="button"
                    className="ui-btn ui-btn-danger ui-btn-small"
                    disabled={busyId === r.id}
                    onClick={() =>
                      handleAvailableAction(r, 'reject-assignment')
                    }
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* MY ASSIGNMENTS */}

      <section>
        <h2>My Assignments</h2>

        {assignments === null && (
          <p className="page-sub">Loading assignments...</p>
        )}

        {assignments && assignments.length === 0 && (
          <div className="empty">
            <p>You have not accepted any deliveries yet.</p>
          </div>
        )}

        {assignments && assignments.length > 0 && (
          <div className="rows">
            <div className="row row-vol row-head">
              <span>Food</span>
              <span>From and to</span>
              <span>Status</span>
              <span>Actions</span>
            </div>

            {assignments.map((r, i) => {
              const s = stage(r)
              const next = nextStep(r)

              return (
                <div
                  className="row row-vol"
                  key={r.id}
                  style={{ animationDelay: `${i * 60}ms` }}
                >
                  <span>
                    <strong>{r.foodName}</strong>
                  </span>

                  <span>
                    From {r.donorName}
                    <small>To {r.recipientName}</small>
                  </span>

                  <span>
                    <span className={`chip chip-${s.chip}`}>
                      {s.label}
                    </span>
                  </span>

                  <span className="row-actions">
                    {next && (
                      <button
                        type="button"
                        className="ui-btn ui-btn-green ui-btn-small"
                        disabled={busyId === r.id}
                        onClick={() => run(r, next.path)}
                      >
                        {busyId === r.id
                          ? 'Please wait...'
                          : next.label}
                      </button>
                    )}

                    {r.deliveryStatus === 'DELIVERED' && (
                      <small>
                        Waiting for recipient confirmation
                      </small>
                    )}

                    {r.deliveryStatus === 'CONFIRMED' && (
                      <small>Delivery completed</small>
                    )}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}