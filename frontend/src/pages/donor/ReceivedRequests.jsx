import { useEffect, useState } from 'react'
import api from '../../api'
import { requestProgress, requestStatusLabel } from '../../status'
import { errorMessage, formatDateTime } from '../../utils'
import '../../components/AppUi.css'
import '../../components/RecipientUi.css'
import '../../components/RequestsUi.css'

export default function ReceivedRequests() {
  const [requests, setRequests] = useState(null)
  const [busyId, setBusyId] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState({})

  useEffect(() => {
    api.get('/requests/received')
      .then((res) => setRequests(res.data))
      .catch((err) => {
        setError(errorMessage(err))
        setRequests([])
      })
  }, [])

  const act = async (r, action) => {
    setError('')
    setSuccess((prev) => ({ ...prev, [r.id]: '' }))
    setBusyId(r.id)

    try {
      const { data } = await api.put(
        `/requests/${r.id}/${action}`
      )

      setRequests((list) =>
        list.map((item) =>
          item.id === r.id ? data : item
        )
      )

      if (action === 'approve') {
        setSuccess((prev) => ({
          ...prev,
          [r.id]: 'Delivery opportunity is now available to volunteers.',
        }))
      }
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
          <h1 className="page-title">Requests received</h1>
          <p className="page-sub">
            Approve a request and volunteers can accept the delivery.
          </p>
        </div>
      </div>

      {error && (
        <p className="ui-error" role="alert">{error}</p>
      )}

      {requests === null && (
        <p className="page-sub">Loading...</p>
      )}

      {requests && requests.length === 0 && (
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
            <span>Actions</span>
          </div>

          {requests.map((r, i) => (
            <div
              className="row row-don"
              key={r.id}
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <span>
                <strong>{r.foodName}</strong>
                <small>
                  Requested {formatDateTime(r.requestedAt)}
                </small>
              </span>

              <span>
                {r.recipientName}
                {r.volunteerName && (
                  <small>Volunteer: {r.volunteerName}</small>
                )}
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
                    <button
                      type="button"
                      className="ui-btn ui-btn-green ui-btn-small"
                      disabled={busyId === r.id}
                      onClick={() => act(r, 'approve')}
                    >
                      Approve
                    </button>

                    <button
                      type="button"
                      className="ui-btn ui-btn-danger ui-btn-small"
                      disabled={busyId === r.id}
                      onClick={() => act(r, 'reject')}
                    >
                      Reject
                    </button>
                  </>
                )}

                {r.requestStatus === 'APPROVED' && (
                  <small>
                    {r.volunteerName
                      ? `Accepted by ${r.volunteerName}`
                      : 'Waiting for a volunteer'}
                  </small>
                )}

                {success[r.id] && (
                  <small style={{ color: 'green' }}>
                    {success[r.id]}
                  </small>
                )}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}