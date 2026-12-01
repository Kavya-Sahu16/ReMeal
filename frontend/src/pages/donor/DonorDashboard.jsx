import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../api'
import { getUser } from '../../auth'
import { errorMessage } from '../../utils'
import '../../components/AppUi.css'

const cards = [
  { key: 'totalDonations', label: 'Total donations', color: 'green' },
  { key: 'availableDonations', label: 'Available now', color: 'yellow' },
  { key: 'pendingRequests', label: 'Pending requests', color: 'red' },
  { key: 'completedDeliveries', label: 'Completed deliveries', color: 'green' },
]

export default function DonorDashboard() {
  const user = getUser()
  const [stats, setStats] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .get('/dashboard/donor')
      .then((res) => setStats(res.data))
      .catch((err) => setError(errorMessage(err)))
  }, [])

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">Welcome back, {user.name}</h1>
          <p className="page-sub">How much food would you like to share today?</p>
        </div>
        <Link to="/donor/donations/new" className="ui-btn ui-btn-yellow">Add donation</Link>
      </div>

      {error && <p className="ui-error" role="alert">{error}</p>}

      <div className="stats">
        {cards.map((c, i) => (
          <div key={c.key} className={`stat stat-${c.color}`} style={{ animationDelay: `${i * 100}ms` }}>
            <div className="stat-label">{c.label}</div>
            <div className="stat-value">{stats ? stats[c.key] : '-'}</div>
          </div>
        ))}
      </div>
    </div>
  )
}