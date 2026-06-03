import React, { useState } from 'react';
import { Button } from 'antd';
import { useTranslation } from 'react-i18next';
import commonStyles from '@/common/components/CommonComponents.module.css';
import styles from '@/features/reporting/Reports.module.css';
import type { IconVariant, ReportStatus } from '@/features/reporting/types';
import dayjs from 'dayjs';
import 'dayjs/locale/de';
import { relativeDate } from '@/common/utils/dateUtils';
import { Check } from 'lucide-react';
import IconWithBackground from '@/common/components/IconWithBackground';
import UserDisplay from '@/common/components/UserDisplay';

type Props = {
  icon: React.ReactNode;
  color: IconVariant;
  category: string;
  title?: string;
  description: string;
  status: ReportStatus;
  openedBy: number;
  openedDate: string;
  processedBy?: number;
  processAction?: () => Promise<void> | void;
  closedBy?: number;
  closedDate?: string;
  closeAction?: () => Promise<void> | void;
};

const ReportsListItem: React.FC<Props> = ({
  icon,
  color,
  category,
  title,
  description,
  status,
  openedBy,
  openedDate,
  processedBy,
  processAction,
  closedBy,
  closedDate,
  closeAction,
}) => {
  const [loading, setLoading] = useState(false);
  const { t, i18n } = useTranslation();
  const locale = i18n.language && i18n.language.startsWith('de') ? 'de' : 'en';

  const formatDateTime = (iso: string) => relativeDate(dayjs(iso).locale(locale), t);

  const handleProcess = async () => {
    if (!processAction) return;
    setLoading(true);
    try {
      await processAction();
    } finally {
      setLoading(false);
    }
  };

  const handleClose = async () => {
    if (!closeAction) return;
    setLoading(true);
    try {
      await closeAction();
    } finally {
      setLoading(false);
    }
  };

  const isClosed = status === 'CLOSED';
  const isInProgress = status === 'IN_PROGRESS';
  const isOpen = status === 'OPEN';

  // Category badge color class
  const categoryColorClass =
    color === 'green'
      ? styles.categoryBadgeGreen
      : color === 'teal'
        ? styles.categoryBadgeTeal
        : color === 'cyan'
          ? styles.categoryBadgeCyan
          : color === 'orange'
            ? styles.categoryBadgeOrange
            : color === 'purple'
              ? styles.categoryBadgePurple
              : color === 'indigo'
                ? styles.categoryBadgeIndigo
                : color === 'yellow'
                  ? styles.categoryBadgeYellow
                  : color === 'red'
                    ? styles.categoryBadgeRed
                    : color === 'lime'
                      ? styles.categoryBadgeLime
                      : styles.categoryBadgeDefault;

  return (
    <div className={commonStyles.listCardItem}>
      <div className={styles.listItemTop}>
        <div className={styles.listItemLeft}>
          <IconWithBackground icon={icon} variant={color} />
          <div className={styles.listItemTexts}>
            <div className={styles.titleRow}>
              <span className={`${styles.categoryBadge} ${categoryColorClass}`}>{category}</span>
              {title && <span className={styles.listItemTitle}>{title}</span>}
            </div>
            {description && <div className={commonStyles.tileSubText}>{description}</div>}
          </div>
        </div>

        <div className={styles.listItemActions}>
          {isOpen && processAction && (
            <Button type="primary" loading={loading} onClick={handleProcess}>
              {t('reports.takeOver')}
            </Button>
          )}
          {isInProgress && closeAction && (
            <Button type="primary" loading={loading} onClick={handleClose}>
              {t('reports.close')}
            </Button>
          )}
          {isClosed && (
            <IconWithBackground icon={<Check />} variant="green" boxSize={32} iconSize={22} />
          )}
        </div>
      </div>

      <div className={styles.listItemDetails}>
        <div>
          <div className={commonStyles.tileSubText}>
            {t('reports.reportedBy')}: <UserDisplay userId={openedBy} />
          </div>
          <div>{formatDateTime(openedDate)}</div>
        </div>

        {isInProgress && processedBy != null && (
          <div>
            <div className={commonStyles.tileSubText}>
              {t('reports.takenOverBy')}: <UserDisplay userId={processedBy} />
            </div>
          </div>
        )}

        {isClosed && closedBy != null && closedDate && (
          <div>
            <div className={commonStyles.tileSubText}>
              {t('reports.closedBy')}: <UserDisplay userId={closedBy} />
            </div>
            <div>{formatDateTime(closedDate)}</div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportsListItem;
