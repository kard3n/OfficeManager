package de.itestra.office_manager.dto.games.roundst

data class AddPlayersRequestDto(
    val gameId: Long,
    val users: List<Long>
)
