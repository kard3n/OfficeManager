package de.itestra.office_manager.dto.lunch

data class HasVotedResponseDto(
    val hasVoted: Boolean,
    val candidateId: Long?
)