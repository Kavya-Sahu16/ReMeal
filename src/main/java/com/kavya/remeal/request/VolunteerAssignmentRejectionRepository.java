package com.kavya.remeal.request;

import org.springframework.data.jpa.repository.JpaRepository;

public interface VolunteerAssignmentRejectionRepository
        extends JpaRepository<VolunteerAssignmentRejection, Long> {

    boolean existsByRequestIdAndVolunteerId(
            Long requestId, Long volunteerId);
}