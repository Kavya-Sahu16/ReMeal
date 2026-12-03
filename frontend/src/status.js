export const requestStatusLabel = {
  PENDING: 'Pending',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
}

export function requestProgress(r) {
  if (r.requestStatus === 'REJECTED') {
    return 'Rejected by the donor'
  }

  if (r.requestStatus === 'PENDING') {
    return 'Waiting for the donor'
  }

  if (r.deliveryStatus === 'CONFIRMED') {
    return 'Completed'
  }

  if (r.deliveryStatus === 'DELIVERED') {
    return 'Waiting for recipient confirmation'
  }

  if (r.deliveryStatus === 'PICKED_UP') {
    return 'Food picked up'
  }

  if (r.assignmentStatus === 'ACCEPTED') {
    return 'Volunteer has accepted the delivery'
  }

  return 'Approved, finding a volunteer'
}