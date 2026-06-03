import React, { useState } from 'react';
import { Button, Dropdown, message, Tooltip } from 'antd';
import { ArrowLeft, X, SkipForward, UserMinus, UserPlus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useUsers } from '@/common/hooks/useUsers';
import { formatUserDisplayName } from '@/common/utils/userUtils';
import {
  redGoal,
  blueGoal,
  removePlayerFromQueue,
  removePlayer,
  skipPlayer,
  endGame,
  addPlayers,
} from '@/features/games/api';
import type { RoundTsGameDto } from '@/features/games/types';
import shared from '@/features/games/components/GameFullscreen.module.css';
import styles from '@/features/games/components/ActiveGame.module.css';

interface Props {
  game: RoundTsGameDto;
  onGameUpdated: (game: RoundTsGameDto) => void;
  onGameEnded: () => void;
  onBack: () => void;
}

const ActiveGameView: React.FC<Props> = ({ game, onGameUpdated, onGameEnded, onBack }) => {
  const { t } = useTranslation();
  const { users, userMap } = useUsers();
  const [loadingRed, setLoadingRed] = useState(false);
  const [loadingBlue, setLoadingBlue] = useState(false);
  const [loadingEnd, setLoadingEnd] = useState(false);

  const name = (id: number) => formatUserDisplayName(userMap, id);
  const initials = (id: number) => {
    const parts = name(id).trim().split(/\s+/);
    return parts.length >= 2
      ? (parts[0][0] + parts[1][0]).toUpperCase()
      : name(id).slice(0, 2).toUpperCase();
  };

  const handleRedGoal = async () => {
    setLoadingRed(true);
    const updated = await redGoal(game.gameId);
    setLoadingRed(false);
    if (updated) onGameUpdated(updated);
    else message.error(t('games.game.goalError'));
  };

  const handleBlueGoal = async () => {
    setLoadingBlue(true);
    const updated = await blueGoal(game.gameId);
    setLoadingBlue(false);
    if (updated) onGameUpdated(updated);
    else message.error(t('games.game.goalError'));
  };

  const handleRemoveFromQueue = async (userId: number) => {
    const updated = await removePlayerFromQueue(game.gameId, userId);
    if (updated) onGameUpdated(updated);
    else message.error(t('games.game.removeError'));
  };

  const handleEndGame = async () => {
    setLoadingEnd(true);
    const result = await endGame(game.gameId);
    setLoadingEnd(false);
    if (result) onGameEnded();
    else message.error(t('games.game.endError'));
  };

  const handleAddPlayer = async (userId: number) => {
    const updated = await addPlayers(game.gameId, [userId]);
    if (updated) onGameUpdated(updated);
    else message.error(t('games.game.addError'));
  };

  const activeIds = new Set([
    game.redKeeperId,
    game.blueKeeperId,
    game.redPlayerId,
    game.bluePlayerId,
    ...game.players,
    ...game.eliminatedPlayers,
  ]);
  const availableUsers = users.filter((u) => u.id !== undefined && !activeIds.has(u.id!));

  const hasQueue = game.players.length > 0;
  const canEnd = !hasQueue;

  const handleSkipPlayer = async (userId: number) => {
    const updated = await skipPlayer(game.gameId, userId);
    if (updated) onGameUpdated(updated);
    else message.error(t('games.game.skipError'));
  };

  const handleRemovePlayer = async (userId: number) => {
    const updated = await removePlayer(game.gameId, userId);
    if (updated) onGameUpdated(updated);
    else message.error(t('games.game.removeError'));
  };

  return (
    <div className={shared.overlay}>
      {/* Top bar */}
      <div className={shared.topBar}>
        <Button icon={<ArrowLeft size={16} />} onClick={onBack}>
          {t('common.back')}
        </Button>
        <span className={shared.topBarTitle}>{t('games.game.title')}</span>
        <Tooltip title={!canEnd ? t('games.game.endQueueTooltip') : undefined}>
          <Button danger disabled={!canEnd} loading={loadingEnd} onClick={handleEndGame}>
            {t('games.game.end')}
          </Button>
        </Tooltip>
      </div>

      <div className={styles.content}>
        {/* Score */}
        <div className={styles.scoreRow}>
          <span className={styles.scoreRed}>{game.redScore}</span>
          <span className={styles.scoreSeparator}>:</span>
          <span className={styles.scoreBlue}>{game.blueScore}</span>
        </div>

        {/* Field section: red players | goals+field | blue players */}
        <div className={shared.fieldSection}>
          {/* Red players (left) */}
          <div className={shared.teamColumn}>
            <PlayerCard
              initials={initials(game.redKeeperId)}
              name={name(game.redKeeperId)}
              label={t('games.setup.keeper')}
              team="red"
              showActions={hasQueue}
              onSkip={() => handleSkipPlayer(game.redKeeperId)}
              onRemove={() => handleRemovePlayer(game.redKeeperId)}
            />
            <PlayerCard
              initials={initials(game.redPlayerId)}
              name={name(game.redPlayerId)}
              label={t('games.setup.striker')}
              team="red"
              showActions={hasQueue}
              onSkip={() => handleSkipPlayer(game.redPlayerId)}
              onRemove={() => handleRemovePlayer(game.redPlayerId)}
            />
          </div>

          {/* Field */}
          <div className={shared.fieldWrap}>
            <div className={shared.tableWrapper}>
              <div className={`${shared.goal} ${shared.goalRed}`}>
                <span className={shared.goalLabel}>{t('games.setup.red')}</span>
              </div>
              <div className={styles.field}>
                {/* Tap areas */}
                <button
                  className={`${styles.tapHalf} ${styles.tapHalfRed}`}
                  onClick={handleRedGoal}
                  disabled={loadingRed || loadingBlue}
                  aria-label={t('games.game.redGoalLabel')}
                />
                <button
                  className={`${styles.tapHalf} ${styles.tapHalfBlue}`}
                  onClick={handleBlueGoal}
                  disabled={loadingRed || loadingBlue}
                  aria-label={t('games.game.blueGoalLabel')}
                />
                {/* Decorations */}
                <div className={shared.fieldRedZone} />
                <div className={shared.fieldBlueZone} />
                <div className={shared.centerLine} />
                <div className={shared.centerCircle} />
                <div className={shared.rod} style={{ left: '15%' }} />
                <div className={shared.rod} style={{ left: '36%' }} />
                <div className={shared.rod} style={{ left: '64%' }} />
                <div className={shared.rod} style={{ left: '85%' }} />
                {/* Tap hints */}
                <span className={styles.tapHintLeft}>{t('games.game.tapToScore')}</span>
                <span className={styles.tapHintRight}>{t('games.game.tapToScore')}</span>
              </div>
              <div className={`${shared.goal} ${shared.goalBlue}`}>
                <span className={shared.goalLabel}>{t('games.setup.blue')}</span>
              </div>
            </div>
          </div>

          {/* Blue players (right) */}
          <div className={shared.teamColumn}>
            <PlayerCard
              initials={initials(game.bluePlayerId)}
              name={name(game.bluePlayerId)}
              label={t('games.setup.striker')}
              team="blue"
              showActions={hasQueue}
              onSkip={() => handleSkipPlayer(game.bluePlayerId)}
              onRemove={() => handleRemovePlayer(game.bluePlayerId)}
            />
            <PlayerCard
              initials={initials(game.blueKeeperId)}
              name={name(game.blueKeeperId)}
              label={t('games.setup.keeper')}
              team="blue"
              showActions={hasQueue}
              onSkip={() => handleSkipPlayer(game.blueKeeperId)}
              onRemove={() => handleRemovePlayer(game.blueKeeperId)}
            />
          </div>
        </div>

        {/* Queue + Eliminated */}
        <div className={styles.bottomSection}>
          <div className={styles.bottomColumn}>
            <div className={styles.columnHeader}>
              {t('games.setup.queueTitle')}
              <Dropdown
                menu={{
                  items: availableUsers.map((u) => ({
                    key: u.id!,
                    label: formatUserDisplayName(userMap, u.id!),
                    onClick: () => handleAddPlayer(u.id!),
                  })),
                }}
                disabled={availableUsers.length === 0}
              >
                <Button
                  size="small"
                  type="text"
                  icon={<UserPlus size={13} />}
                  className={styles.addPlayerBtn}
                />
              </Dropdown>
            </div>
            {game.players.length === 0 ? (
              <span className={styles.emptyHint}>{t('games.game.queueEmpty')}</span>
            ) : (
              game.players.map((userId, i) => (
                <div key={userId} className={shared.playerRow}>
                  <span className={shared.playerRowIndex}>{i + 1}.</span>
                  <span className={shared.playerRowName}>{name(userId)}</span>
                  <Button
                    type="text"
                    size="small"
                    icon={<X size={14} />}
                    onClick={() => handleRemoveFromQueue(userId)}
                  />
                </div>
              ))
            )}
          </div>
          <div className={styles.bottomColumn}>
            <div className={styles.columnHeader}>{t('games.game.eliminated')}</div>
            {game.eliminatedPlayers.length === 0 ? (
              <span className={styles.emptyHint}>–</span>
            ) : (
              game.eliminatedPlayers.map((userId, i) => (
                <div key={userId} className={`${shared.playerRow} ${styles.playerRowEliminated}`}>
                  <span className={shared.playerRowIndex}>{i + 1}.</span>
                  <span className={shared.playerRowName}>{name(userId)}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ── Small helper component for team player cards ── */
interface PlayerCardProps {
  initials: string;
  name: string;
  label: string;
  team: 'red' | 'blue';
  showActions?: boolean;
  onSkip?: () => void;
  onRemove?: () => void;
}

const PlayerCard: React.FC<PlayerCardProps> = ({
  initials,
  name,
  label,
  team,
  showActions,
  onSkip,
  onRemove,
}) => (
  <div
    className={`${styles.playerCard} ${team === 'red' ? styles.playerCardRed : styles.playerCardBlue}`}
  >
    <div className={styles.playerCardTop}>
      <div
        className={`${styles.playerCardCircle} ${team === 'red' ? styles.circleRed : styles.circleBlue}`}
      >
        {initials}
      </div>
      <div className={styles.playerCardInfo}>
        <span className={styles.playerCardLabel}>{label}</span>
        <span className={styles.playerCardName}>{name}</span>
      </div>
    </div>
    {showActions && (
      <div className={styles.playerCardActions}>
        <Button size="small" type="text" icon={<SkipForward size={13} />} onClick={onSkip} />
        <Button size="small" type="text" danger icon={<UserMinus size={13} />} onClick={onRemove} />
      </div>
    )}
  </div>
);

export default ActiveGameView;
