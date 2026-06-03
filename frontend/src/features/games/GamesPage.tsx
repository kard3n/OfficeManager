import React, { useCallback, useEffect, useState } from 'react';
import { message } from 'antd';
import { useTranslation } from 'react-i18next';
import GamesHeader from '@/features/games/components/GamesHeader';
import StatsSection from '@/features/games/components/StatsSection';
import LeaderboardSection from '@/features/games/components/LeaderboardSection';
import NewGameModal from '@/features/games/components/NewGameModal';
import GameSetupView from '@/features/games/components/GameSetupView';
import ActiveGameView from '@/features/games/components/ActiveGameView';
import {
  getActiveGame,
  getUserStats,
  getLeaderboard,
  getAllTopStatistics,
} from '@/features/games/api';
import { useAuth } from '@/auth/useAuth';
import type {
  RoundTsGameDto,
  NewRoundTsGameDto,
  RoundTSUserStatsDto,
  RoundTSLeaderboardEntryDto,
  AllTopStatisticsDto,
} from '@/features/games/types';

/**
 * View state machine:
 *   'home'  → landing page (tiles + header button)
 *   'setup' → full-screen position assignment (before game creation)
 *   'game'  → full-screen active game (after game creation)
 *
 * view and activeGame are persisted in sessionStorage so that sidebar
 * toggling (which remounts this component) does not drop the current state.
 */
type GameView = 'home' | 'setup' | 'game';

const SESSION_VIEW_KEY = 'games_view';
const SESSION_GAME_KEY = 'games_activeGame';

function readView(): GameView {
  const saved = sessionStorage.getItem(SESSION_VIEW_KEY);
  if (saved === 'setup' || saved === 'game') return saved;
  return 'home';
}

function readActiveGame(): RoundTsGameDto | null {
  try {
    const saved = sessionStorage.getItem(SESSION_GAME_KEY);
    return saved ? (JSON.parse(saved) as RoundTsGameDto) : null;
  } catch {
    return null;
  }
}

const GamesPage: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const currentUserId = user?.id;

  const [view, setView] = useState<GameView>(readView);
  const [activeGame, setActiveGame] = useState<RoundTsGameDto | null>(readActiveGame);
  const [setupPlayers, setSetupPlayers] = useState<number[]>([]);
  const [newGameOpen, setNewGameOpen] = useState(false);

  const [stats, setStats] = useState<RoundTSUserStatsDto | null>(null);
  const [leaderboard, setLeaderboard] = useState<RoundTSLeaderboardEntryDto[] | null>(null);
  const [topStats, setTopStats] = useState<AllTopStatisticsDto | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);

  // Persist view changes
  useEffect(() => {
    sessionStorage.setItem(SESSION_VIEW_KEY, view);
  }, [view]);

  // Persist activeGame changes
  useEffect(() => {
    if (activeGame !== null) {
      sessionStorage.setItem(SESSION_GAME_KEY, JSON.stringify(activeGame));
    } else {
      sessionStorage.removeItem(SESSION_GAME_KEY);
    }
  }, [activeGame]);

  // Always verify active game with server on mount.
  // sessionStorage is only used as the initial render value to prevent flicker
  // when the sidebar re-mounts this component mid-session.
  useEffect(() => {
    let mounted = true;
    (async () => {
      const game = await getActiveGame();
      if (mounted) setActiveGame(game);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const refreshStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const [s, l, top] = await Promise.all([
        getUserStats(),
        getLeaderboard(),
        getAllTopStatistics(),
      ]);
      setStats(s);
      setLeaderboard(l);
      setTopStats(top);
      if (s === null || l === null) message.error(t('games.stats.loadError'));
    } catch {
      message.error(t('games.stats.loadError'));
    } finally {
      setStatsLoading(false);
    }
  }, [t]);

  // Fetch stats and leaderboard once on mount
  useEffect(() => {
    refreshStats();
  }, [refreshStats]);

  const handleHeaderAction = () => {
    if (activeGame !== null) {
      setView('game');
    } else {
      setNewGameOpen(true);
    }
  };

  const handleGameCreated = (game: NewRoundTsGameDto) => {
    setActiveGame({
      gameId: game.gameId,
      gameOwner: 0,
      redKeeperId: game.redKeeperId,
      blueKeeperId: game.blueKeeperId,
      redPlayerId: game.redPlayerId,
      bluePlayerId: game.bluePlayerId,
      players: game.players,
      eliminatedPlayers: game.deadPlayers,
      blueScore: game.blueScore,
      redScore: game.redScore,
    });
    setSetupPlayers([]);
    setView('game');
  };

  // ── Setup view (full-screen, pre-creation) ──────────────────────────────
  if (view === 'setup') {
    return (
      <GameSetupView
        allPlayers={setupPlayers}
        onGameCreated={handleGameCreated}
        onBack={() => {
          setView('home');
          setNewGameOpen(true);
        }}
      />
    );
  }

  // ── Active game view (full-screen, post-creation) ───────────────────────
  if (view === 'game' && activeGame !== null) {
    return (
      <ActiveGameView
        game={activeGame}
        onGameUpdated={(updated) => setActiveGame(updated)}
        onGameEnded={() => {
          setActiveGame(null);
          setView('home');
          refreshStats();
        }}
        onBack={() => setView('home')}
      />
    );
  }

  // ── Home (landing page) ─────────────────────────────────────────────────
  return (
    <div>
      <GamesHeader hasActiveGame={activeGame !== null} onAction={handleHeaderAction} />

      <div style={{ marginTop: 16 }}>
        <StatsSection stats={stats} loading={statsLoading} />
      </div>

      <div style={{ marginTop: 16 }}>
        <LeaderboardSection
          entries={leaderboard}
          loading={statsLoading}
          currentUserId={currentUserId}
          topStats={topStats}
        />
      </div>

      <NewGameModal
        open={newGameOpen}
        onClose={() => setNewGameOpen(false)}
        onConfirm={(players) => {
          setNewGameOpen(false);
          setSetupPlayers(players);
          setView('setup');
        }}
      />
    </div>
  );
};

export default GamesPage;
