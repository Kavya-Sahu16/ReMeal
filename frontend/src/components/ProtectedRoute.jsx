import { Navigate } from 'react-router-dom'
import { getUser, isLoggedIn } from '../auth'

// Only lets logged-in users with the right role see the page
export default function ProtectedRoute({ role, children }) {
  const user = getUser()
  if (!isLoggedIn() || !user) return <Navigate to="/login" replace />
  if (role && user.role !== role) {
    return <Navigate to={`/${user.role.toLowerCase()}`} replace />
  }
  return children
}