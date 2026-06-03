import React from 'react';
import { useTranslation } from 'react-i18next';
import { Skeleton } from 'antd';
import { Target, X, HandHelping } from 'lucide-react';
import LabeledCard from '@/common/components/LabeledCard';
import type { RoundTSUserStatsDto } from '@/features/games/types';
import styles from '@/features/games/Games.module.css';

interface Props {
  stats: RoundTSUserStatsDto | null;
  loading: boolean;
}

// ── Donut chart
interface DonutProps {
  wins: number;
  losses: number;
  totalGames: number;
}

const DonutChart: React.FC<DonutProps> = ({ wins, losses, totalGames }) => {
  const { t } = useTranslation();
  const r = 65;
  const strokeWidth = 20;
  const circ = 2 * Math.PI * r;

  const winPct = totalGames > 0 ? wins / totalGames : 0;
  const winArc = circ * winPct;
  const lossArc = circ * (totalGames > 0 ? losses / totalGames : 0);
  const winRate = Math.round(winPct * 100);

  // Each arc gets its own rotate() transform so it starts at the right position.
  // rotate(-90 90 90) shifts the SVG circle's default start (3 o'clock) to 12 o'clock.
  // The losses arc starts exactly where the wins arc ends.
  const winStartDeg = -90;
  const lossStartDeg = -90 + (winArc / circ) * 360;

  return (
    <div className={styles.donutCardContent}>
      <div className={styles.donutWrapper}>
        <svg viewBox="0 0 180 180" className={styles.donutSvg}>
          {/* Background track */}
          <circle
            cx="90"
            cy="90"
            r={r}
            fill="none"
            stroke="var(--ant-color-fill-tertiary, #f5f5f5)"
            strokeWidth={strokeWidth}
          />
          {/* Wins arc (green) – starts at 12 o'clock */}
          {winArc > 0 && (
            <circle
              cx="90"
              cy="90"
              r={r}
              fill="none"
              stroke="var(--ant-success-color, #16a34a)"
              strokeWidth={strokeWidth}
              strokeDasharray={`${winArc} ${circ}`}
              strokeDashoffset={0}
              transform={`rotate(${winStartDeg} 90 90)`}
              strokeLinecap={lossArc === 0 ? 'round' : 'butt'}
            />
          )}
          {/* Losses arc (red) – starts right after wins */}
          {lossArc > 0 && (
            <circle
              cx="90"
              cy="90"
              r={r}
              fill="none"
              stroke="var(--ant-error-color, #ff4d4f)"
              strokeWidth={strokeWidth}
              strokeDasharray={`${lossArc} ${circ}`}
              strokeDashoffset={0}
              transform={`rotate(${lossStartDeg} 90 90)`}
              strokeLinecap={winArc === 0 ? 'round' : 'butt'}
            />
          )}
        </svg>
        <div className={styles.donutCenter}>
          <span className={styles.donutCenterRate}>{winRate}%</span>
          <span className={styles.donutCenterLabel}>{t('games.stats.winRate')}</span>
        </div>
      </div>

      <div className={styles.donutLegend}>
        <div className={styles.donutLegendItem}>
          <div className={`${styles.donutLegendDot} ${styles.donutLegendDotWin}`} />
          <span className={styles.donutLegendName}>{wins}</span>
          <span className={styles.donutLegendCount}>{t('games.stats.wins')}</span>
        </div>
        <div className={styles.donutLegendItem}>
          <div className={`${styles.donutLegendDot} ${styles.donutLegendDotLoss}`} />
          <span className={styles.donutLegendName}>{losses}</span>
          <span className={styles.donutLegendCount}>{t('games.stats.losses')}</span>
        </div>
      </div>

      <div className={styles.donutTotalContainer}>
        <span className={styles.donutTotalCount}>{totalGames}</span>
        <span className={styles.donutTotalLabel}>{t('games.stats.totalGamesLabel')}</span>
      </div>
    </div>
  );
};

// ── Horizontal bar for scored and conceded goals
interface GoalBarProps {
  label: string;
  value: number;
  max: number;
  color: string;
  bgColor: string;
  icon: React.ReactNode;
}

const GoalBar: React.FC<GoalBarProps> = ({ label, value, max, color, bgColor, icon }) => (
  <div className={styles.goalStat}>
    <div className={styles.goalStatHeader}>
      <div className={styles.goalStatLabelRow}>
        <div className={styles.goalStatIconBox} style={{ background: bgColor }}>
          {icon}
        </div>
        <span className={styles.goalStatLabel}>{label}</span>
      </div>
      <span className={styles.goalStatValue}>{value}</span>
    </div>
    <div className={styles.goalBar}>
      <div
        className={styles.goalBarFill}
        style={{ width: `${max > 0 ? (value / max) * 100 : 0}%`, background: color }}
      />
    </div>
  </div>
);

// ── Main component ─────────────────────────────────────────────────
const StatsSection: React.FC<Props> = ({ stats, loading }) => {
  const { t } = useTranslation();

  if (loading) {
    return (
      <div className={styles.statsGrid}>
        <LabeledCard title={t('games.stats.winsLossesTitle')}>
          <Skeleton active paragraph={{ rows: 4 }} />
        </LabeledCard>
        <LabeledCard title={t('games.stats.goalsTitle')}>
          <Skeleton active paragraph={{ rows: 4 }} />
        </LabeledCard>
      </div>
    );
  }

  const hasData = stats !== null && stats.totalGames > 0;

  const maxGoals = hasData
    ? Math.max(stats!.goalsScored, stats!.goalsConceded, stats!.savesMade, 1)
    : 1;

  return (
    <div className={styles.statsGrid}>
      {/* Card 1: Wins / Losses donut */}
      <LabeledCard
        title={t('games.stats.winsLossesTitle')}
        subtitle={t('games.stats.winsLossesSubtitle')}
      >
        {!hasData ? (
          <div className={styles.noData}>{t('games.stats.noData')}</div>
        ) : (
          <DonutChart wins={stats!.wins} losses={stats!.losses} totalGames={stats!.totalGames} />
        )}
      </LabeledCard>

      {/* Card 2: Goals bars (scored + conceded) */}
      <LabeledCard title={t('games.stats.goalsTitle')} subtitle={t('games.stats.goalsSubtitle')}>
        {!hasData ? (
          <div className={styles.noData}>{t('games.stats.noData')}</div>
        ) : (
          <div className={styles.goalsCardContent}>
            <GoalBar
              label={t('games.stats.goalsScored')}
              value={stats!.goalsScored}
              max={maxGoals}
              color="var(--ant-color-primary, #2563eb)"
              bgColor="color-mix(in srgb, var(--ant-color-primary, #2563eb) 12%, var(--ant-color-bg-container, #fff) 88%)"
              icon={<Target size={14} style={{ color: 'var(--ant-color-primary, #2563eb)' }} />}
            />
            <GoalBar
              label={t('games.stats.goalsConceded')}
              value={stats!.goalsConceded}
              max={maxGoals}
              color="var(--ant-warning-color, #fb923c)"
              bgColor="color-mix(in srgb, var(--ant-warning-color, #fb923c) 12%, var(--ant-color-bg-container, #fff) 88%)"
              icon={<X size={14} style={{ color: 'var(--ant-warning-color, #fb923c)' }} />}
            />
            <GoalBar
              label={t('games.stats.savesMade')}
              value={stats!.savesMade}
              max={maxGoals}
              color="var(--ant-color-green, #16a34a)"
              bgColor="color-mix(in srgb, var(--ant-color-green, #16a34a) 12%, var(--ant-color-bg-container, #fff) 88%)"
              icon={<HandHelping size={14} style={{ color: 'var(--ant-color-green, #16a34a)' }} />}
            />
          </div>
        )}
      </LabeledCard>
    </div>
  );
};

export default StatsSection;
