import type { LunchEventRestaurantCandidate } from '@/features/lunch/types.ts';

/**
 * Calculates the percentage value for restaurant vote results.
 *
 * @param votes number of votes of a single restaurant candidate
 * @param totalVotes total number of votes for all restaurants
 * @returns the percentage value rounded to the nearest integer
 */
export function calculatePercentage(votes: number, totalVotes: number): number {
  if (totalVotes === 0) {
    return 0;
  }
  return Math.round((votes / totalVotes) * 100);
}

/**
 * Determine the currently leading position of the restaurant poll.
 *
 * @param candidates list of all restaurant candidates
 * @returns the candidateId of the leading restaurant (the restaurant with the highest voteCount)
 */
export function getLeadingPosition(candidates: LunchEventRestaurantCandidate[]): number | null {
  if (candidates.length == 0) return null;

  return candidates
    .sort((a, b) => a.id - b.id)
    .reduce((leader, current) => (current.voteCount > leader.voteCount ? current : leader)).id;
}
