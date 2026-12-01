export const requestStatusLabel = {
  PENDING: 'Pending',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
}

// One plain-English line describing where a request currently is
export function requestProgress(r) {
  if (r.requestStatus === 'REJECTED') return 'Rejected by the donor'
  if (r.requestStatus === 'PENDING') return 'Waiting for the donor'
  if (r.deliveryStatus === 'CONFIRMED') return 'Completed'
  if (r.deliveryStatus === 'DELIVERED') return 'Delivered, please confirm'
  if (r.deliveryStatus === 'PICKED_UP') return 'Picked up, on the way'
  if (r.assignmentStatus === 'ACCEPTED') return 'Volunteer will pick it up soon'
  if (r.assignmentStatus === 'ASSIGNED') return 'Volunteer assigned'
  return 'Approved, finding a volunteer'
}