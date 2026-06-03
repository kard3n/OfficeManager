// Round Table Soccer (Rundlauf Tischkicker) game DTOs aligned with backend API

export interface RoundTsGameDto {
  gameId: number;
  gameOwner: number;
  redKeeperId: number;
  blueKeeperId: number;
  redPlayerId: number;
  bluePlayerId: number;
  players: number[];
  eliminatedPlayers: number[];
  blueScore: number;
  redScore: number;
}

export interface NewRoundTsGameDto {
  gameId: number;
  redKeeperId: number;
  blueKeeperId: number;
  redPlayerId: number;
  bluePlayerId: number;
  players: number[];
  deadPlayers: number[];
  redScore: number;
  blueScore: number;
}

export interface NewRoundTsGameRequestDto {
  players: number[];
  redKeeperId?: number;
  blueKeeperId?: number;
  redPlayerId?: number;
  bluePlayerId?: number;
}

export interface GameIdRequestDto {
  gameId: number;
}

export interface PlayerActionRequestDto {
  gameId: number;
  userId: number;
}

export interface AddPlayersRequestDto {
  gameId: number;
  users: number[];
}

export interface RoundTSUserStatsDto {
  userId: number;
  wins: number;
  losses: number;
  totalGames: number;
  goalsScored: number;
  goalsConceded: number;
  savesMade: number;
  gamesWithGoals: number;
}

export interface RoundTSLeaderboardEntryDto {
  user: number;
  totalGames: number;
  wins: number;
  winRate: number;
  winRateScore: number;
  totalGoals: number;
  totalGoalsConceded: number;
}

export interface TopStatEntryDto {
  userId: number;
  value: number;
}

export interface TopWinRateEntryDto {
  userId: number;
  wins: number;
  winRate: number;
  winRateScore: number;
}

export interface AllTopStatisticsDto {
  bestScorer: TopStatEntryDto | null;
  bestConcededGoals: TopStatEntryDto | null;
  mostGamesPlayed: TopStatEntryDto | null;
  bestWinRate: TopWinRateEntryDto | null;
}
