import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Avatar, Skeleton, Table } from 'antd';
import type { ColumnsType, SortOrder } from 'antd/es/table/interface';
import { Trophy, Goal, ShieldOff, Repeat } from 'lucide-react';
import LabeledCard from '@/common/components/LabeledCard';
import { useUsers } from '@/common/hooks/useUsers';
import { formatUserDisplayName } from '@/common/utils/userUtils';
import type { RoundTSLeaderboardEntryDto, AllTopStatisticsDto } from '@/features/games/types';
import styles from '@/features/games/Games.module.css';

interface Props {
  entries: RoundTSLeaderboardEntryDto[] | null;
  loading: boolean;
  currentUserId?: number;
  topStats?: AllTopStatisticsDto | null;
}

interface LeaderboardRow {
  key: string;
  rank: number;
  userId: number;
  name: string;
  picture?: string;
  totalGames: number;
  wins: number;
  losses: number;
  winRate: number;
  winRateScore: number;
  goalsScored: number;
  goalsConceded: number;
  isOwn: boolean;
  isSeparated: boolean;
}

type SortField =
  | 'winRateScore'
  | 'winRate'
  | 'totalGames'
  | 'wins'
  | 'losses'
  | 'goalsScored'
  | 'goalsConceded';

// ── Podium
interface PodiumItemProps {
  entry: LeaderboardRow;
  place: 1 | 2 | 3;
}

const PodiumItem: React.FC<PodiumItemProps> = ({ entry, place }) => {
  const avatarRingClass =
    place === 1
      ? styles.podiumAvatarFirst
      : place === 2
        ? styles.podiumAvatarSecond
        : styles.podiumAvatarThird;
  const pedestalClass =
    place === 1
      ? styles.podiumPedestalFirst
      : place === 2
        ? styles.podiumPedestalSecond
        : styles.podiumPedestalThird;
  const avatarSize = place === 1 ? 64 : 52;

  const { t } = useTranslation();

  return (
    <div className={styles.podiumItem}>
      <div className={`${styles.podiumAvatarWrapper} ${avatarRingClass}`}>
        <Avatar
          src={entry.picture}
          size={avatarSize}
          style={{ background: 'var(--ant-color-primary, #2563eb)', fontSize: avatarSize * 0.38 }}
        >
          {entry.name[0]?.toUpperCase()}
        </Avatar>
      </div>
      <span className={styles.podiumName}>{entry.name}</span>
      <span className={styles.podiumWinRateScore}>
        {t('games.leaderboard.winRateScorePoints', {
          points: Math.round(entry.winRateScore * 10) / 10,
        })}
      </span>
      <div className={`${styles.podiumPedestal} ${pedestalClass}`}>
        <span className={styles.podiumPedestalNumber}>{place}</span>
      </div>
    </div>
  );
};

// ── Win rate score badge
const WinRateScoreBadge: React.FC<{ rate: number }> = ({ rate }) => {
  const colorClass =
    rate >= 70
      ? styles.winRateScoreHigh
      : rate >= 45
        ? styles.winRateScoreMid
        : styles.winRateScoreLow;
  return (
    <span className={`${styles.winRateScoreBadge} ${colorClass}`}>
      {Math.round(rate * 10) / 10}
    </span>
  );
};

// ── Win rate badge
const WinRateBadge: React.FC<{ rate: number }> = ({ rate }) => {
  const colorClass =
    rate >= 0.6 ? styles.winRateHigh : rate >= 0.5 ? styles.winRateMid : styles.winRateLow;
  return <span className={colorClass}> {Math.round(rate * 1000) / 10}% </span>;
};

// ── Award cards
interface AwardCardProps {
  icon: React.ReactNode;
  iconBg: string;
  label: string;
  userId: number;
  value: string;
  userMap: ReturnType<typeof useUsers>['userMap'];
}
const AwardCard: React.FC<AwardCardProps> = ({ icon, iconBg, label, userId, value, userMap }) => {
  const name = formatUserDisplayName(userMap, userId);
  const picture = userMap[userId]?.picture;
  return (
    <div className={styles.awardCard}>
      <div className={styles.awardIcon} style={{ background: iconBg }}>
        {icon}
      </div>
      <span className={styles.awardLabel}>{label}</span>
      <Avatar
        src={picture}
        size={36}
        style={{ background: 'var(--ant-color-primary, #2563eb)', fontSize: 14 }}
      >
        {name[0]?.toUpperCase()}
      </Avatar>
      <span className={styles.awardName}>{name}</span>
      <span className={styles.awardValue}>{value}</span>
    </div>
  );
};

// ── Main component ─────────────────────────────────────────────────
const LeaderboardSection: React.FC<Props> = ({ entries, loading, currentUserId, topStats }) => {
  const { t } = useTranslation();
  const { userMap } = useUsers();

  const [sortField, setSortField] = useState<SortField>('winRateScore');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Enrich entries with win rate and profile picture
  const allRows = useMemo((): LeaderboardRow[] => {
    if (!entries) return [];
    return entries.map((e) => ({
      key: String(e.user),
      rank: 0,
      userId: e.user,
      name: formatUserDisplayName(userMap, e.user),
      picture: userMap[e.user]?.picture,
      totalGames: e.totalGames,
      wins: e.wins,
      winRateScore: e.winRateScore,
      losses: e.totalGames - e.wins,
      winRate: e.winRate,
      goalsScored: e.totalGoals,
      goalsConceded: e.totalGoalsConceded,
      isOwn: e.user === currentUserId,
      isSeparated: false,
    }));
  }, [entries, userMap, currentUserId]);

  // Sort, assign rank
  const tableRows = useMemo((): LeaderboardRow[] => {
    const sorted = [...allRows]
      .sort((a, b) => {
        const mul = sortOrder === 'desc' ? -1 : 1;
        const av = a[sortField] as number;
        const bv = b[sortField] as number;
        if (av !== bv) return mul * (av - bv);
        // Tiebreak: win rate desc, then totalGames desc for a stable order
        if (b.winRate !== a.winRate) return b.winRate - a.winRate;
        return b.totalGames - a.totalGames;
      })
      .map((row, i) => ({ ...row, rank: i + 1 }));

    const ownInTable = sorted.some((r) => r.isOwn);

    if (!ownInTable && currentUserId !== undefined) {
      const ownRow = sorted.find((r) => r.isOwn);
      if (ownRow) {
        sorted.push({ ...ownRow, isSeparated: true });
      }
    }

    return sorted;
  }, [allRows, sortField, sortOrder, currentUserId]);

  // Top 3 by win rate (always fixed, independent of current table sort)
  const podiumEntries = useMemo((): [
    LeaderboardRow | undefined,
    LeaderboardRow | undefined,
    LeaderboardRow | undefined,
  ] => {
    const byWinRate = [...allRows].sort((a, b) => {
      if (b.winRateScore !== a.winRateScore) return b.winRateScore - a.winRateScore;
      if (b.winRate !== a.winRate) return b.winRate - a.winRate;
      return b.totalGames - a.totalGames;
    });
    return [byWinRate[0], byWinRate[1], byWinRate[2]];
  }, [allRows]);

  const [first, second, third] = podiumEntries;

  // Build award cards from top statistics
  interface AwardItem {
    key: string;
    icon: React.ReactNode;
    iconBg: string;
    label: string;
    userId: number;
    value: string;
  }

  const awardItems = useMemo((): AwardItem[] => {
    if (!topStats) return [];
    const items: AwardItem[] = [];
    if (topStats.bestScorer) {
      items.push({
        key: 'bestScorer',
        icon: <Goal size={16} color="#fff" />,
        iconBg: 'rgba(224,123,26,0.85)',
        label: t('games.leaderboard.awards.bestScorer'),
        userId: topStats.bestScorer.userId,
        value: `${topStats.bestScorer.value} ${t('games.leaderboard.awards.goals')}`,
      });
    }
    if (topStats.bestConcededGoals) {
      items.push({
        key: 'bestConcededGoals',
        icon: <ShieldOff size={16} color="#fff" />,
        iconBg: 'rgba(37,99,235,0.85)',
        label: t('games.leaderboard.awards.mostConceded'),
        userId: topStats.bestConcededGoals.userId,
        value: `${topStats.bestConcededGoals.value} ${t('games.leaderboard.awards.conceded')}`,
      });
    }
    if (topStats.mostGamesPlayed) {
      items.push({
        key: 'mostGamesPlayed',
        icon: <Repeat size={16} color="#fff" />,
        iconBg: 'rgba(124,58,237,0.85)',
        label: t('games.leaderboard.awards.mostActive'),
        userId: topStats.mostGamesPlayed.userId,
        value: `${topStats.mostGamesPlayed.value} ${t('games.leaderboard.awards.games')}`,
      });
    }
    return items;
  }, [topStats, t]);

  // Column sort order indicator for Ant Design Table header arrows
  const colSortOrder = (field: SortField): SortOrder | null =>
    sortField === field ? (sortOrder === 'desc' ? 'descend' : 'ascend') : null;

  const columns: ColumnsType<LeaderboardRow> = [
    {
      key: 'rank',
      dataIndex: 'rank',
      title: t('games.leaderboard.rank'),
      width: 40,
      align: 'center' as const,
      render: (rank: number) => (
        <span
          style={{
            fontWeight: 600,
            color: 'var(--ant-color-text-secondary, rgba(0,0,0,0.45))',
            fontSize: 12,
          }}
        >
          {rank}
        </span>
      ),
    },
    {
      key: 'player',
      title: t('games.leaderboard.player'),
      render: (_: unknown, record: LeaderboardRow) => (
        <div className={styles.playerCell}>
          <Avatar
            src={record.picture}
            size={28}
            style={{ background: 'var(--ant-color-primary, #2563eb)', fontSize: 11, flexShrink: 0 }}
          >
            {record.name[0]?.toUpperCase()}
          </Avatar>
          <span className={styles.playerName}>{record.name}</span>
          {record.isOwn && (
            <span className={styles.youBadge}>{t('games.leaderboard.youLabel')}</span>
          )}
        </div>
      ),
    },
    {
      key: 'totalGames',
      dataIndex: 'totalGames',
      title: t('games.leaderboard.games'),
      width: 52,
      align: 'center' as const,
      sorter: true,
      sortOrder: colSortOrder('totalGames'),
      sortDirections: ['descend', 'ascend'] as SortOrder[],
    },
    {
      key: 'wins',
      dataIndex: 'wins',
      title: t('games.leaderboard.wins'),
      width: 44,
      align: 'center' as const,
      sorter: true,
      sortOrder: colSortOrder('wins'),
      sortDirections: ['descend', 'ascend'] as SortOrder[],
      render: (v: number) => (
        <span style={{ color: 'var(--ant-success-color, #16a34a)', fontWeight: 600 }}>{v}</span>
      ),
    },
    {
      key: 'losses',
      dataIndex: 'losses',
      title: t('games.leaderboard.losses'),
      width: 44,
      align: 'center' as const,
      sorter: true,
      sortOrder: colSortOrder('losses'),
      sortDirections: ['descend', 'ascend'] as SortOrder[],
      render: (v: number) => <span style={{ color: 'var(--ant-error-color, #ff4d4f)' }}>{v}</span>,
    },
    {
      key: 'winRateScore',
      dataIndex: 'winRateScore',
      title: t('games.leaderboard.winRateScore'),
      width: 70,
      align: 'center' as const,
      sorter: true,
      sortOrder: colSortOrder('winRateScore'),
      sortDirections: ['descend', 'ascend'] as SortOrder[],
      render: (v: number) => <WinRateScoreBadge rate={v} />,
    },
    {
      key: 'winRate',
      dataIndex: 'winRate',
      title: t('games.leaderboard.winRate'),
      width: 70,
      align: 'center' as const,
      sorter: true,
      sortOrder: colSortOrder('winRate'),
      sortDirections: ['descend', 'ascend'] as SortOrder[],
      render: (v: number) => <WinRateBadge rate={v} />,
    },
    {
      key: 'goalsScored',
      dataIndex: 'goalsScored',
      title: t('games.leaderboard.goals'),
      width: 56,
      align: 'center' as const,
      sorter: true,
      sortOrder: colSortOrder('goalsScored'),
      sortDirections: ['descend', 'ascend'] as SortOrder[],
    },
    {
      key: 'goalsConceded',
      dataIndex: 'goalsConceded',
      title: t('games.leaderboard.conceded'),
      width: 56,
      align: 'center' as const,
      sorter: true,
      sortOrder: colSortOrder('goalsConceded'),
      sortDirections: ['descend', 'ascend'] as SortOrder[],
      responsive: ['sm'],
    },
  ];

  if (loading) {
    return (
      <LabeledCard
        title={t('games.leaderboard.title')}
        subtitle={t('games.leaderboard.subtitle')}
        icon={<Trophy />}
        iconVariant="default"
      >
        <Skeleton active paragraph={{ rows: 6 }} />
      </LabeledCard>
    );
  }

  if (!entries || entries.length === 0) {
    return (
      <LabeledCard
        title={t('games.leaderboard.title')}
        subtitle={t('games.leaderboard.subtitle')}
        icon={<Trophy />}
        iconVariant="default"
      >
        <div className={styles.noData}>{t('games.leaderboard.noData')}</div>
      </LabeledCard>
    );
  }

  return (
    <LabeledCard
      title={t('games.leaderboard.title')}
      subtitle={t('games.leaderboard.subtitle')}
      icon={<Trophy />}
      iconVariant="default"
    >
      <div className={styles.leaderboardContainer}>
        {/* Podium: 2nd – 1st – 3rd */}
        {first && (
          <div className={styles.podiumWrapper}>
            {second ? <PodiumItem entry={second} place={2} /> : <div style={{ flex: 1 }} />}
            <PodiumItem entry={first} place={1} />
            {third ? <PodiumItem entry={third} place={3} /> : <div style={{ flex: 1 }} />}
          </div>
        )}

        {/* Award spotlight cards */}
        {awardItems.length > 0 && (
          <div className={styles.awardsGrid}>
            {awardItems.map((item) => (
              <AwardCard
                key={item.key}
                icon={item.icon}
                iconBg={item.iconBg}
                label={item.label}
                userId={item.userId}
                value={item.value}
                userMap={userMap}
              />
            ))}
          </div>
        )}

        {/* Sortable table */}
        <Table<LeaderboardRow>
          dataSource={tableRows}
          columns={columns}
          size="small"
          scroll={{ x: 520 }}
          rowClassName={(record) => {
            const classes: string[] = [];
            if (record.isOwn) classes.push(styles.ownRow);
            if (record.isSeparated) classes.push(styles.ownRowSeparator);
            return classes.join(' ');
          }}
          onChange={(_pagination, _filters, sorter) => {
            const s = Array.isArray(sorter) ? sorter[0] : sorter;
            if (s.columnKey && s.order) {
              setSortField(s.columnKey as SortField);
              setSortOrder(s.order === 'descend' ? 'desc' : 'asc');
            }
          }}
          showSorterTooltip={false}
        />
      </div>
    </LabeledCard>
  );
};

export default LeaderboardSection;
