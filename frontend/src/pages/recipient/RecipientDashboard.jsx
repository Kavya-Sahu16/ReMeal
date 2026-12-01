import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../api'
import { getUser } from '../../auth'
import { errorMessage } from '../../utils'
import '../../components/AppUi.css'

const cards = [
  { key: 'totalRequests', label: 'Total requests', color: 'green' },
  { key: 'pendingRequests', label: 'Pending', color: 'yellow' },
  { key: 'approvedRequests', label: 'Approved', color: 'green' },
  { key: 'completedRequests', label: 'Completed', color: 'red' },
]

export default function RecipientDashboard() {
  const user = getUser()
  const [stats, setStats] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .get('/dashboard/recipient')
      .then((res) => setStats(res.data))
      .catch((err) => setError(errorMessage(err)))
  }, [])

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">Welcome, {user.name}</h1>
          <p className="page-sub">See what food is available near you.</p>
        </div>
        <Link to="/recipient/food" className="ui-btn ui-btn-yellow">Find food</Link>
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