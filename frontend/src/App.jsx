import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Landing from './pages/Landing'
import Register from './pages/Register'
import Login from './pages/Login'
import Profile from './pages/Profile'
import NotFound from './pages/NotFound'
import DonorDashboard from './pages/donor/DonorDashboard'
import MyDonations from './pages/donor/MyDonations'
import DonationForm from './pages/donor/DonationForm'
import ReceivedRequests from './pages/donor/ReceivedRequests'
import RecipientDashboard from './pages/recipient/RecipientDashboard'
import BrowseFood from './pages/recipient/BrowseFood'
import MyRequests from './pages/recipient/MyRequests'
import VolunteerDashboard from './pages/volunteer/VolunteerDashboard'
import Assignments from './pages/volunteer/Assignments'
import ProtectedRoute from './components/ProtectedRoute'
import AppLayout from './components/AppLayout'

function Area({ role }) {
  return (
    <ProtectedRoute role={role}>
      <AppLayout />
    </ProtectedRoute>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />

        <Route path="/donor" element={<Area role="DONOR" />}>
          <Route index element={<DonorDashboard />} />
          <Route path="donations" element={<MyDonations />} />
          <Route path="donations/new" element={<DonationForm />} />
          <Route path="donations/:id/edit" element={<DonationForm />} />
          <Route path="requests" element={<ReceivedRequests />} />
          <Route path="profile" element={<Profile />} />
        </Route>
        <Route path="/recipient" element={<Area role="RECIPIENT" />}>
          <Route index element={<RecipientDashboard />} />
          <Route path="food" element={<BrowseFood />} />
          <Route path="requests" element={<MyRequests />} />
          <Route path="profile" element={<Profile />} />
        </Route>
        <Route path="/volunteer" element={<Area role="VOLUNTEER" />}>
          <Route index element={<VolunteerDashboard />} />
          <Route path="assignments" element={<Assignments />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  )
}