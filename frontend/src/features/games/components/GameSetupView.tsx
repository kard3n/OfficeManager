import React, { useState } from 'react';
import { Button, Select, message } from 'antd';
import { ArrowLeft, Shuffle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useUsers } from '@/common/hooks/useUsers';
import { formatUserDisplayName } from '@/common/utils/userUtils';
import { createGame } from '@/features/games/api';
import type { NewRoundTsGameDto } from '@/features/games/types';
import shared from '@/features/games/components/GameFullscreen.module.css';
import styles from '@/features/games/components/GameSetup.module.css';

type PositionKey = 'redKeeper' | 'redStriker' | 'blueStriker' | 'blueKeeper';

interface SetupState {
  redKeeper: number | null;
  redStriker: number | null;
  blueStriker: number | null;
  blueKeeper: number | null;
  queue: number[];
}

interface Props {
  allPlayers: number[];
  onGameCreated: (game: NewRoundTsGameDto) => void;
  onBack: () => void;
}

const GameSetupView: React.FC<Props> = ({ allPlayers, onGameCreated, onBack }) => {
  const { t } = useTranslation();
  const { userMap } = useUsers();
  const [loading, setLoading] = useState(false);

  const [state, setState] = useState<SetupState>({
    redKeeper: null,
    redStriker: null,
    blueStriker: null,
    blueKeeper: null,
    queue: allPlayers,
  });

  const name = (id: number | null) => (id !== null ? formatUserDisplayName(userMap, id) : null);

  const initials = (id: number | null): string => {
    if (id === null) return '?';
    const n = formatUserDisplayName(userMap, id).trim().split(/\s+/);
    return n.length >= 2
      ? (n[0][0] + n[1][0]).toUpperCase()
      : formatUserDisplayName(userMap, id).slice(0, 2).toUpperCase();
  };

  const allOptions = allPlayers.map((id) => ({
    value: id,
    label: formatUserDisplayName(userMap, id),
  }));

  const handleAssign = (position: PositionKey, newUserId: number | null) => {
    setState((prev) => {
      const oldUserId = prev[position];
      if (newUserId === null) {
        return {
          ...prev,
          [position]: null,
          queue: oldUserId !== null ? [...prev.queue, oldUserId] : prev.queue,
        };
      }
      const posKeys: PositionKey[] = ['redKeeper', 'redStriker', 'blueStriker', 'blueKeeper'];
      const occupiedAt = posKeys.find((k) => prev[k] === newUserId);
      if (occupiedAt) {
        return { ...prev, [position]: newUserId, [occupiedAt]: oldUserId };
      }
      return {
        ...prev,
        [position]: newUserId,
        queue: [
          ...prev.queue.filter((id) => id !== newUserId),
          ...(oldUserId !== null ? [oldUserId] : []),
        ],
      };
    });
  };

  const handleStart = async () => {
    setLoading(true);
    const game = await createGame({
      players: state.queue,
      ...(state.redKeeper !== null && { redKeeperId: state.redKeeper }),
      ...(state.redStriker !== null && { redPlayerId: state.redStriker }),
      ...(state.blueStriker !== null && { bluePlayerId: state.blueStriker }),
      ...(state.blueKeeper !== null && { blueKeeperId: state.blueKeeper }),
    });
    setLoading(false);
    if (game) onGameCreated(game);
    else message.error(t('games.newGame.errorCreate'));
  };

  return (
    <div className={shared.overlay}>
      {/* Top bar */}
      <div className={shared.topBar}>
        <Button icon={<ArrowLeft size={16} />} onClick={onBack}>
          {t('common.back')}
        </Button>
        <span className={shared.topBarTitle}>{t('games.setup.title')}</span>
        <Button type="primary" loading={loading} onClick={handleStart}>
          {t('games.startGame')}
        </Button>
      </div>

      <div className={styles.content}>
        {/* Field section */}
        <div className={shared.fieldSection}>
          {/* Red team (left) */}
          <div className={shared.teamColumn}>
            <SetupCard
              team="red"
              label={t('games.setup.keeper')}
              circleInitials={initials(state.redKeeper)}
              playerName={name(state.redKeeper)}
              value={state.redKeeper}
              options={allOptions}
              placeholderEmpty={t('games.setup.select')}
              placeholderSet={t('games.setup.change')}
              randomHint={t('games.setup.randomHint')}
              onChange={(v) => handleAssign('redKeeper', v)}
            />
            <SetupCard
              team="red"
              label={t('games.setup.striker')}
              circleInitials={initials(state.redStriker)}
              playerName={name(state.redStriker)}
              value={state.redStriker}
              options={allOptions}
              placeholderEmpty={t('games.setup.select')}
              placeholderSet={t('games.setup.change')}
              randomHint={t('games.setup.randomHint')}
              onChange={(v) => handleAssign('redStriker', v)}
            />
          </div>

          {/* Field (decorative) */}
          <div className={shared.fieldWrap}>
            <div className={shared.tableWrapper}>
              <div className={`${shared.goal} ${shared.goalRed}`}>
                <span className={shared.goalLabel}>{t('games.setup.red')}</span>
              </div>
              <div className={styles.field}>
                <div className={shared.fieldRedZone} />
                <div className={shared.fieldBlueZone} />
                <div className={shared.centerLine} />
                <div className={shared.centerCircle} />
                <div className={shared.rod} style={{ left: '15%' }} />
                <div className={shared.rod} style={{ left: '36%' }} />
                <div className={shared.rod} style={{ left: '64%' }} />
                <div className={shared.rod} style={{ left: '85%' }} />
              </div>
              <div className={`${shared.goal} ${shared.goalBlue}`}>
                <span className={shared.goalLabel}>{t('games.setup.blue')}</span>
              </div>
            </div>
          </div>

          {/* Blue team (right) */}
          <div className={shared.teamColumn}>
            <SetupCard
              team="blue"
              label={t('games.setup.striker')}
              circleInitials={initials(state.blueStriker)}
              playerName={name(state.blueStriker)}
              value={state.blueStriker}
              options={allOptions}
              placeholderEmpty={t('games.setup.select')}
              placeholderSet={t('games.setup.change')}
              randomHint={t('games.setup.randomHint')}
              onChange={(v) => handleAssign('blueStriker', v)}
            />
            <SetupCard
              team="blue"
              label={t('games.setup.keeper')}
              circleInitials={initials(state.blueKeeper)}
              playerName={name(state.blueKeeper)}
              value={state.blueKeeper}
              options={allOptions}
              placeholderEmpty={t('games.setup.select')}
              placeholderSet={t('games.setup.change')}
              randomHint={t('games.setup.randomHint')}
              onChange={(v) => handleAssign('blueKeeper', v)}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

/* Player Card during the game setup process */
interface SetupCardProps {
  team: 'red' | 'blue';
  label: string;
  circleInitials: string;
  playerName: string | null;
  value: number | null;
  placeholderEmpty: string;
  placeholderSet: string;
  randomHint: string;
  options: { value: number; label: string }[];
  onChange: (v: number | null) => void;
}

const SetupCard: React.FC<SetupCardProps> = ({
  team,
  label,
  circleInitials,
  playerName,
  value,
  placeholderEmpty,
  placeholderSet,
  randomHint,
  options,
  onChange,
}) => {
  const [selectKey, setSelectKey] = useState(0);

  return (
    <div
      className={`${styles.setupCard} ${team === 'red' ? styles.setupCardRed : styles.setupCardBlue}`}
    >
      <div className={styles.setupCardTop}>
        <div
          className={`${styles.setupCircle} ${team === 'red' ? styles.circleRed : styles.circleBlue} ${value === null ? styles.circleEmpty : ''}`}
        >
          {value === null ? <Shuffle size={14} /> : circleInitials}
        </div>
        <div className={styles.setupCardInfo}>
          <span className={styles.setupCardLabel}>{label}</span>
          <span className={value === null ? styles.setupCardNameRandom : styles.setupCardName}>
            {playerName ?? randomHint}
          </span>
        </div>
      </div>
      <Select
        key={selectKey}
        style={{ width: '100%' }}
        allowClear
        size="small"
        placeholder={value === null ? placeholderEmpty : placeholderSet}
        onChange={(v) => {
          onChange(v ?? null);
          setSelectKey((k) => k + 1);
        }}
        options={options}
      />
    </div>
  );
};

export default GameSetupView;
