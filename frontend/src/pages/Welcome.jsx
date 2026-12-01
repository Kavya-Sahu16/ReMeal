import { getUser } from '../auth'

export default function Welcome() {
  const user = getUser()
  return (
    <>
      <h1 className="page-title">Welcome, {user.name}</h1>
      <p className="page-sub">Your {user.role.toLowerCase()} dashboard is coming up.</p>
    </>
  )
}