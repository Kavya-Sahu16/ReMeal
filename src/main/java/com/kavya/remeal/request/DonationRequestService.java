package com.kavya.remeal.request;

import com.kavya.remeal.donation.*;
import com.kavya.remeal.request.dto.CreateRequest;
import com.kavya.remeal.request.dto.RequestResponse;
import com.kavya.remeal.user.Role;
import com.kavya.remeal.user.User;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.dao.DataIntegrityViolationException;

import java.time.LocalDateTime;
import java.util.List;
import com.kavya.remeal.user.UserRepository;

@Service
@RequiredArgsConstructor
public class DonationRequestService {

    private final DonationRequestRepository requestRepository;
    private final DonationRepository donationRepository;
    private final VolunteerAssignmentRejectionRepository rejectionRepository;

    // RECIPIENT: REQUEST A DONATION
    @Transactional
    public RequestResponse createRequest(
            User user, CreateRequest request) {

        checkRecipient(user);

        Donation donation = donationRepository.findById(request.donationId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Donation not found"));

        if (donation.getDonor().getId().equals(user.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You cannot request your own donation");
        }

        if (donation.getStatus() != DonationStatus.AVAILABLE
                || !donation.getExpiryDateTime().isAfter(LocalDateTime.now())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Donation is no longer available");
        }

        boolean alreadyRequested =
                requestRepository
                        .existsByDonationIdAndRecipientIdAndRequestStatusIn(
                                donation.getId(),
                                user.getId(),
                                List.of(RequestStatus.PENDING,
                                        RequestStatus.APPROVED));

        if (alreadyRequested) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "You have already requested this donation");
        }

        DonationRequest donationRequest = new DonationRequest();
        donationRequest.setDonation(donation);
        donationRequest.setRecipient(user);
        donationRequest.setRequestStatus(RequestStatus.PENDING);

        return mapToResponse(requestRepository.save(donationRequest));
    }

    // RECIPIENT: VIEW SENT REQUESTS
    @Transactional(readOnly = true)
    public List<RequestResponse> getMyRequests(User user) {

        checkRecipient(user);

        return requestRepository
                .findAllByRecipientIdOrderByRequestedAtDesc(user.getId())
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // DONOR: VIEW RECEIVED REQUESTS
    @Transactional(readOnly = true)
    public List<RequestResponse> getReceivedRequests(User user) {

        checkDonor(user);

        return requestRepository
                .findAllByDonation_Donor_IdOrderByRequestedAtDesc(user.getId())
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // DONOR: APPROVE REQUEST
    @Transactional
    public RequestResponse approveRequest(Long requestId, User user) {

        checkDonor(user);

        DonationRequest request = findRequest(requestId);

        Donation donation = donationRepository
                .findByIdForUpdate(request.getDonation().getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Donation not found"));

        checkDonationOwner(donation, user);
        checkPending(request);

        if (donation.getStatus() != DonationStatus.AVAILABLE
                || !donation.getExpiryDateTime().isAfter(LocalDateTime.now())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Donation is no longer available");
        }

        request.setRequestStatus(RequestStatus.APPROVED);
        request.setApprovedAt(LocalDateTime.now());

        donation.setStatus(DonationStatus.CLAIMED);

        // Reject all other pending requests for this donation.
        List<DonationRequest> otherRequests =
                requestRepository.findAllByDonationIdAndRequestStatus(
                        donation.getId(), RequestStatus.PENDING);

        for (DonationRequest other : otherRequests) {
            if (!other.getId().equals(request.getId())) {
                other.setRequestStatus(RequestStatus.REJECTED);
            }
        }

        requestRepository.saveAll(otherRequests);

        return mapToResponse(requestRepository.save(request));
    }

    // DONOR: REJECT REQUEST
    @Transactional
    public RequestResponse rejectRequest(Long requestId, User user) {

        checkDonor(user);

        DonationRequest request = findRequest(requestId);

        Donation donation = donationRepository
                .findByIdForUpdate(request.getDonation().getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Donation not found"));

        checkDonationOwner(donation, user);
        checkPending(request);

        request.setRequestStatus(RequestStatus.REJECTED);

        return mapToResponse(requestRepository.save(request));
    }

    // VOLUNTEER: VIEW AVAILABLE DELIVERIES
    @Transactional(readOnly = true)
    public List<RequestResponse> getAvailableDeliveries(User volunteer) {

        checkVolunteer(volunteer);

        return requestRepository.findAvailableForVolunteer(
            volunteer.getId(),
            RequestStatus.APPROVED,
            AssignmentStatus.NOT_ASSIGNED
        ).stream()
                .filter(request -> request.getDonation()
                        .getExpiryDateTime().isAfter(LocalDateTime.now()))
                .map(this::mapToResponse)
                .toList();
    }

    
    // VOLUNTEER: REJECT DELIVERY OPPORTUNITY
    @Transactional
    public RequestResponse rejectAssignment(Long requestId, User volunteer) {

        checkVolunteer(volunteer);

        DonationRequest request = requestRepository.findByIdForUpdate(requestId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Request not found"));

        if (request.getRequestStatus() != RequestStatus.APPROVED
                || request.getAssignmentStatus() != AssignmentStatus.NOT_ASSIGNED
                || request.getVolunteer() != null) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This delivery is no longer available");
        }

        if (rejectionRepository.existsByRequestIdAndVolunteerId(
                requestId, volunteer.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "You have already rejected this delivery");
        }

        rejectionRepository.save(
                new VolunteerAssignmentRejection(request, volunteer));

        return mapToResponse(requestRepository.save(request));
    }


    // VOLUNTEER: VIEW ASSIGNMENTS
    @Transactional(readOnly = true)
    public List<RequestResponse> getMyAssignments(User volunteer) {

        checkVolunteer(volunteer);

        return requestRepository
                .findAllByVolunteerIdOrderByRequestedAtDesc(volunteer.getId())
                .stream()
                .map(this::mapToResponse)
                .toList();
    }


    // VOLUNTEER: ACCEPT AVAILABLE DELIVERY
    @Transactional
    public RequestResponse acceptAssignment(Long requestId, User volunteer) {

        checkVolunteer(volunteer);

        DonationRequest request = requestRepository.findByIdForUpdate(requestId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Request not found"));

        if (request.getRequestStatus() != RequestStatus.APPROVED
                || request.getAssignmentStatus() != AssignmentStatus.NOT_ASSIGNED
                || request.getVolunteer() != null) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This delivery has already been accepted by another volunteer");
        }

        if (!request.getDonation().getExpiryDateTime()
                .isAfter(LocalDateTime.now())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This donation has expired");
        }

        if (rejectionRepository.existsByRequestIdAndVolunteerId(
                requestId, volunteer.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "You have already rejected this delivery");
        }

        request.setVolunteer(volunteer);
        request.setAssignmentStatus(AssignmentStatus.ACCEPTED);

        return mapToResponse(requestRepository.save(request));
    }

    // VOLUNTEER: MARK FOOD AS PICKED UP
    @Transactional
    public RequestResponse markPickedUp(Long requestId, User volunteer) {

        checkVolunteer(volunteer);
    
    DonationRequest request = findRequest(requestId);

    checkAssignedVolunteer(request, volunteer);

        if (request.getAssignmentStatus() != AssignmentStatus.ACCEPTED) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "You must accept the assignment before pickup");
        }

        if (request.getDeliveryStatus() != DeliveryStatus.NOT_STARTED) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Pickup has already been processed");
        }

        request.setDeliveryStatus(DeliveryStatus.PICKED_UP);
        request.setPickedUpAt(LocalDateTime.now());

        return mapToResponse(requestRepository.save(request));
    }

    // VOLUNTEER: MARK FOOD AS DELIVERED
    @Transactional
    public RequestResponse markDelivered(Long requestId, User volunteer) {

        checkVolunteer(volunteer);

    DonationRequest request = findRequest(requestId);

        checkAssignedVolunteer(request, volunteer);

        if (request.getDeliveryStatus() != DeliveryStatus.PICKED_UP) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Food must be picked up before marking it delivered");
        }

        request.setDeliveryStatus(DeliveryStatus.DELIVERED);
        request.setDeliveredAt(LocalDateTime.now());

        return mapToResponse(requestRepository.save(request));
    }

    // RECIPIENT: CONFIRM FOOD RECEIPT
    @Transactional
    public RequestResponse confirmDelivery(Long requestId, User recipient) {

        checkRecipient(recipient);
    DonationRequest request = findRequest(requestId);

        if (!request.getRecipient().getId().equals(recipient.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You cannot confirm another recipient's delivery");
        }

        if (request.getDeliveryStatus() != DeliveryStatus.DELIVERED) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Delivery must be marked delivered before confirmation");
        }

        request.setDeliveryStatus(DeliveryStatus.CONFIRMED);
        request.setConfirmedAt(LocalDateTime.now());

        Donation donation = request.getDonation();
        donation.setStatus(DonationStatus.COMPLETED);
        donationRepository.save(donation);

        return mapToResponse(requestRepository.save(request));
    }

    // CHECK WHETHER THE VOLUNTEER OWNS THIS ASSIGNMENT
    private void checkAssignedVolunteer(DonationRequest request, User volunteer) {

        if (request.getVolunteer() == null || !request.getVolunteer().getId().equals(volunteer.getId())) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "This assignment does not belong to you");
        }
    }

    // COMMON ROLE CHECK
    private void checkVolunteer(User user) {

        if (user.getRole() != Role.VOLUNTEER) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only volunteers can access this resource");
        }
    
    }
    // COMMON METHODS
    private DonationRequest findRequest(Long id) {

        return requestRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Request not found"));
    }

    private void checkPending(DonationRequest request) {

        if (request.getRequestStatus() != RequestStatus.PENDING) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Only pending requests can be processed");
        }
    }

    private void checkDonationOwner(Donation donation, User user) {

        if (!donation.getDonor().getId().equals(user.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You cannot manage requests for another donor's donation");
        }
    }

    private void checkRecipient(User user) {

        if (user.getRole() != Role.RECIPIENT) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only recipients can request donations");
        }
    }

    private void checkDonor(User user) {

        if (user.getRole() != Role.DONOR) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only donors can manage received requests");
        }
    }

    private RequestResponse mapToResponse(DonationRequest request) {

        Donation donation = request.getDonation();

        return new RequestResponse(
                request.getId(),
                donation.getId(),
                donation.getFoodName(),
                request.getRecipient().getId(),
                request.getRecipient().getName(),
                donation.getDonor().getId(),
                donation.getDonor().getName(),
                request.getRequestStatus(),
                request.getRequestedAt(),
                request.getApprovedAt(),
                request.getVolunteer() != null ? request.getVolunteer().getId() : null,
                request.getVolunteer() != null ? request.getVolunteer().getName() : null,
                request.getAssignmentStatus(),
                request.getDeliveryStatus(),
                request.getPickedUpAt(),
                request.getDeliveredAt(),
                request.getConfirmedAt(),
                donation.getPickupAddress(),
                donation.getCity(),
                request.getRecipient().getAddress(),
                request.getRecipient().getContactNumber()
        );
    }
}