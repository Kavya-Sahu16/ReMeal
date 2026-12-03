import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../api'
import { getUser } from '../../auth'
import { errorMessage } from '../../utils'
import '../../components/AppUi.css'
import '../../components/RequestsUi.css'

const cards = [
  {
    key: 'totalAssignments',
    label: 'Total assignments',
    color: 'green',
  },
  {
    key: 'acceptedAssignments',
    label: 'Accepted',
    color: 'yellow',
  },
  {
    key: 'pickedUpDeliveries',
    label: 'Picked up',
    color: 'red',
  },
  {
    key: 'completedDeliveries',
    label: 'Completed',
    color: 'green',
  },
]

export default function VolunteerDashboard() {
  const user = getUser()

  const [stats, setStats] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/dashboard/volunteer')
      .then((res) => setStats(res.data))
      .catch((err) => setError(errorMessage(err)))
  }, [])

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">
            Welcome, {user?.name || 'Volunteer'}
          </h1>

          <p className="page-sub">
            Thank you for carrying food to those who need it.
          </p>
        </div>

        <Link
          to="/volunteer/assignments"
          className="ui-btn ui-btn-yellow"
        >
          Explore Available Deliveries
        </Link>
      </div>

      {error && (
        <p className="ui-error" role="alert">{error}</p>
      )}

      <div className="stats">
        {cards.map((c, i) => (
          <div
            key={c.key}
            className={`stat stat-${c.color}`}
            style={{ animationDelay: `${i * 100}ms` }}
          >
            <div className="stat-label">{c.label}</div>

            <div className="stat-value">
              {stats ? stats[c.key] : '-'}
            </div>
          </div>
        ))}
      </div>

      <div className="empty" style={{ marginTop: '25px' }}>
        <h2>Ready to help?</h2>

        <p>
          Explore available food deliveries and accept an opportunity
          to help someone in need.
        </p>

        <Link
          to="/volunteer/assignments"
          className="ui-btn ui-btn-green"
        >
          Explore Deliveries
        </Link>
      </div>
    </div>
  )
}