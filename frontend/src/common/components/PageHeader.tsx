import React from 'react';
import { Button, Typography } from 'antd';
import styles from '@/common/components/CommonComponents.module.css';

const { Title, Paragraph } = Typography;

/**
 * PageHeader
 *
 * Generic page header used across features. Displays a title, optional subtitle
 * and an optional action button on the right.
 *
 * Props:
 * - `title` (string): Main page title. Rendered prominently as an H2.
 * - `subtitle` (string | undefined): Optional subtitle text shown under the
 *   title. Use this for short explanatory copy; keep it concise.
 * - `onAction` ((() => void) | undefined): Optional callback invoked when the
 *   action button is clicked. If omitted, no button is rendered.
 * - `actionLabel` (string | undefined): Visible label for the action button.
 *   Provide an accessible and descriptive label (e.g. "Reserve parking").
 * - `actionIcon` (React.ReactNode | undefined): Optional icon node to render
 *   inside the action button (left of the label). Use icon components from
 *   the design system so they inherit color and sizing.
 */
interface Props {
  title: string;
  subtitle?: string;
  onAction?: () => void;
  actionLabel?: string;
  actionIcon?: React.ReactNode;
}

const PageHeader: React.FC<Props> = ({ title, subtitle, onAction, actionLabel, actionIcon }) => {
  return (
    <div className={styles.pageHeaderRow}>
      <div>
        <Title level={2} style={{ margin: 0 }}>
          {title}
        </Title>
        {subtitle ? (
          <Paragraph className={styles.tileSubText} style={{ margin: 0 }}>
            {subtitle}
          </Paragraph>
        ) : null}
      </div>

      <div className={styles.pageHeaderActions}>
        {onAction ? (
          <Button
            type="primary"
            className={styles.primaryButton}
            icon={actionIcon}
            onClick={onAction}
          >
            {actionLabel}
          </Button>
        ) : null}
      </div>
    </div>
  );
};

export default PageHeader;
