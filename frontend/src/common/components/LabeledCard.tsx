import React from 'react';
import { Card } from 'antd';
import styles from '@/common/components/CommonComponents.module.css';

/**
 * LabeledCard
 *
 * A card component with a labeled header, optional subtitle, and optional extra content in the header.
 *
 * Props:
 * - `title` (React.ReactNode): Main title content displayed prominently in the header.
 * - `subtitle` (React.ReactNode | undefined): Optional subtitle content displayed below the title.
 * - `headerExtra` (React.ReactNode | undefined): Optional extra content displayed to the right in the header.
 * - `className` (string | undefined): Optional additional CSS class for custom styling.
 * - `children` (React.ReactNode | undefined): Child nodes to be rendered inside the card body.
 * - `icon` (React.ReactNode | undefined): Optional icon node rendered to the left of the title in the header.
 * - `iconVariant` ('default' | 'green' | 'orange' | 'purple'): Visual variant controlling the icon color.
 */
interface Props {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  headerExtra?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
  icon?: React.ReactNode;
  iconVariant?: 'default' | 'green' | 'orange' | 'purple';
}

type IconProps = { size?: number; style?: React.CSSProperties };

const LabeledCard: React.FC<Props> = ({
  title,
  subtitle,
  headerExtra,
  className,
  children,
  icon,
  iconVariant = 'default',
}) => {
  const colorMap: Record<string, string> = {
    default: 'var(--ant-color-primary, #2563EB)',
    green: 'var(--ant-success-color, #16A34A)',
    orange: 'var(--ant-warning-color, #FB923C)',
    purple: 'var(--ant-purple-color, #7649fe)',
  };

  const renderedIcon = React.isValidElement(icon)
    ? (() => {
        const iconEl = icon as React.ReactElement<IconProps> | null;
        const iconStyle = (iconEl && (iconEl.props as IconProps).style) || {};
        return React.cloneElement(iconEl as React.ReactElement<IconProps>, {
          size: 18,
          style: { ...(iconStyle || {}), color: colorMap[iconVariant] },
        });
      })()
    : icon;

  const header = (
    <div className={styles.tileCardHeaderRow}>
      <div className={styles.tileCardHeaderContent}>
        {icon ? <div>{renderedIcon}</div> : null}
        <div style={{ minWidth: 0 }}>
          <div className={styles.tileCardTitle}>{title}</div>
          {subtitle ? <div className={styles.tileCardSubtitle}>{subtitle}</div> : null}
        </div>
      </div>
      {headerExtra ? <div className={styles.headerExtra}>{headerExtra}</div> : null}
    </div>
  );

  return (
    <Card className={`${styles.tileCard} ${className ?? ''}`} title={header}>
      {children}
    </Card>
  );
};

export default LabeledCard;
