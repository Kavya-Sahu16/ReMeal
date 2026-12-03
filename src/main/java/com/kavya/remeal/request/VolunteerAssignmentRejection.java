package com.kavya.remeal.request;

import com.kavya.remeal.user.User;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(
    name = "volunteer_assignment_rejections",
    uniqueConstraints = @UniqueConstraint(
        columnNames = {"request_id", "volunteer_id"}
    )
)
@Getter
@NoArgsConstructor
public class VolunteerAssignmentRejection {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "request_id", nullable = false)
    private DonationRequest request;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "volunteer_id", nullable = false)
    private User volunteer;

    @Column(nullable = false, updatable = false)
    private LocalDateTime rejectedAt = LocalDateTime.now();

    public VolunteerAssignmentRejection(
            DonationRequest request, User volunteer) {
        this.request = request;
        this.volunteer = volunteer;
    }
}