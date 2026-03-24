package com.carrental.repository;

import com.carrental.model.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findByIsReadFalseOrderByCreatedAtDesc();
    List<Notification> findByRelativeId(Long relativeId);
    List<Notification> findByTypeAndRelativeId(Notification.NotificationType type, Long relativeId);
    boolean existsByTypeAndRelativeId(Notification.NotificationType type, Long relativeId);
}
