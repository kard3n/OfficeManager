// Round Table Soccer (Rundlauf Tischkicker) API
import logger from '@/common/logger';
import { config } from '@/config';
import type {
  RoundTsGameDto,
  NewRoundTsGameDto,
  NewRoundTsGameRequestDto,
  GameIdRequestDto,
  PlayerActionRequestDto,
  AddPlayersRequestDto,
  RoundTSUserStatsDto,
  RoundTSLeaderboardEntryDto,
  AllTopStatisticsDto,
} from '@/features/games/types';

const BASE = config.backendUrl;

async function safeFetch(url: string, opts?: RequestInit): Promise<unknown> {
  try {
    const res = await fetch(url, { credentials: 'include', ...(opts || {}) });
    if (!res.ok) {
      const txt = await res.text().catch(() => '');
      logger.warn('games api non-ok', url, res.status, txt);
      return null;
    }
    return await res.json();
  } catch (err) {
    logger.error('games api fetch error', url, err);
    return null;
  }
}

function post(url: string, body: unknown) {
  return safeFetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

/** Returns the active game of the currently logged-in user. */
export async function getActiveGame(): Promise<RoundTsGameDto | null> {
  const json = await safeFetch(`${BASE}/games/roundts`);
  return (json as RoundTsGameDto) ?? null;
}

/** Creates a new game. Optionally assign players to positions; otherwise the backend randomises them. */
export async function createGame(
  request: NewRoundTsGameRequestDto,
): Promise<NewRoundTsGameDto | null> {
  const json = await post(`${BASE}/games/roundts/newgame`, request);
  return (json as NewRoundTsGameDto) ?? null;
}

/** Ends the game, saves it to the database and removes it from the active games. */
export async function endGame(gameId: number): Promise<RoundTsGameDto | null> {
  const body: GameIdRequestDto = { gameId };
  const json = await post(`${BASE}/games/roundts/endgame`, body);
  return (json as RoundTsGameDto) ?? null;
}

/** Registers a goal for the red team. The blue keeper is eliminated and replaced if players are in the queue. */
export async function redGoal(gameId: number): Promise<RoundTsGameDto | null> {
  const body: GameIdRequestDto = { gameId };
  const json = await post(`${BASE}/games/roundts/redgoal`, body);
  return (json as RoundTsGameDto) ?? null;
}

/** Registers a goal for the blue team. The red keeper is eliminated and replaced if players are in the queue. */
export async function blueGoal(gameId: number): Promise<RoundTsGameDto | null> {
  const body: GameIdRequestDto = { gameId };
  const json = await post(`${BASE}/games/roundts/bluegoal`, body);
  return (json as RoundTsGameDto) ?? null;
}

/** Skips an active player, moving them to the end of the queue. The next player takes their position. */
export async function skipPlayer(gameId: number, userId: number): Promise<RoundTsGameDto | null> {
  const body: PlayerActionRequestDto = { gameId, userId };
  const json = await post(`${BASE}/games/roundts/skipplayer`, body);
  return (json as RoundTsGameDto) ?? null;
}

/** Removes an active player from the game. The next player in the queue takes their position. */
export async function removePlayer(gameId: number, userId: number): Promise<RoundTsGameDto | null> {
  const body: PlayerActionRequestDto = { gameId, userId };
  const json = await post(`${BASE}/games/roundts/removeplayer`, body);
  return (json as RoundTsGameDto) ?? null;
}

/** Removes a player from the queue. */
export async function removePlayerFromQueue(
  gameId: number,
  userId: number,
): Promise<RoundTsGameDto | null> {
  const body: PlayerActionRequestDto = { gameId, userId };
  const json = await post(`${BASE}/games/roundts/removeplayerqueue`, body);
  return (json as RoundTsGameDto) ?? null;
}

/** Adds players to the queue of an active game. */
export async function addPlayers(gameId: number, users: number[]): Promise<RoundTsGameDto | null> {
  const body: AddPlayersRequestDto = { gameId, users };
  const json = await post(`${BASE}/games/roundts/addplayers`, body);
  return (json as RoundTsGameDto) ?? null;
}

/** Returns the statistics for the currently logged-in user. */
export async function getUserStats(): Promise<RoundTSUserStatsDto | null> {
  const json = await safeFetch(`${BASE}/games/roundts/statistics`);
  return (json as RoundTSUserStatsDto) ?? null;
}

/** Returns the statistics leaderboard for all players. */
export async function getLeaderboard(): Promise<RoundTSLeaderboardEntryDto[] | null> {
  const json = await safeFetch(`${BASE}/games/roundts/allstatistics`);
  return (json as RoundTSLeaderboardEntryDto[]) ?? null;
}

/** Returns the top player in each stat category. Each field may be null if there is no clear winner. */
export async function getAllTopStatistics(): Promise<AllTopStatisticsDto | null> {
  const json = await safeFetch(`${BASE}/games/roundts/alltopstatistics`);
  return (json as AllTopStatisticsDto) ?? null;
}
