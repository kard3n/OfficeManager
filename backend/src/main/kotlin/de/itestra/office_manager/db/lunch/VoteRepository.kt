package de.itestra.office_manager.db.lunch

import de.itestra.office_manager.model.User
import de.itestra.office_manager.model.lunch.LunchEvent
import de.itestra.office_manager.model.lunch.RestaurantCandidate
import de.itestra.office_manager.model.lunch.Vote
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository

@Repository
interface VoteRepository : JpaRepository<Vote, Long> {
    fun findByEventAndUser(event: LunchEvent, user: User): Vote?
    fun findByCandidate(candidate: RestaurantCandidate): List<Vote>
    fun findVoteCountsByEvent(event: LunchEvent): List<Any>
}