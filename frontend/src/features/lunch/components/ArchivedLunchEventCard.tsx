import React from 'react';
import { Card, Descriptions, type DescriptionsProps, Tag, Typography } from 'antd';
import type { ArchivedLunchEvent } from '@/features/lunch/types.ts';
import styles from '@/features/lunch/Lunch.module.css';
import { useTranslation } from 'react-i18next';
import { Spacer } from '@/common/components/Spacer.tsx';
import { useIsMobile } from '@/common/hooks/useIsMobile.tsx';

interface Props {
  lunchEvent: ArchivedLunchEvent;
}

/**
 * ArchivedLunchEventCard
 *
 * Card component to display an archived lunch event.
 * Used for lunch events with 'ARCHIVED' status.
 *
 * Props:
 * - `lunchEvent` the archived lunch event that is to be displayed.
 */
const ArchivedLunchEventCard: React.FC<Props> = ({ lunchEvent }) => {
  const { t } = useTranslation();
  const { Title, Text } = Typography;
  const isMobile = useIsMobile();

  const restaurantDescriptionItems: DescriptionsProps['items'] = [
    {
      key: '1',
      label: t('lunch.restaurantSubtitle'),
      children: lunchEvent.restaurantName ?? t('common.unknown'),
    },
  ];

  return (
    <Card className={`${styles.lunchEventCard} ${styles.archivedCard}`}>
      <div className={styles.lunchEventCardTitle}>
        <div>
          <Title level={5} style={{ margin: 0 }}>
            {lunchEvent.eventDate.format('dddd, LL')}
          </Title>
          <Descriptions items={restaurantDescriptionItems} />
        </div>
        <Spacer />
        {!isMobile && (
          <div className={styles.lunchEventCardTagColumn}>
            <Tag className={styles.lunchEventCardTag}>{t('lunch.closedTagLabel')}</Tag>
            <Text type="secondary" style={{ textWrap: 'nowrap' }}>
              {lunchEvent.participantCount === 1
                ? t('lunch.nrParticipant', { num: lunchEvent.participantCount })
                : t('lunch.nrParticipants', { num: lunchEvent.participantCount })}
            </Text>
          </div>
        )}
      </div>
    </Card>
  );
};

export default ArchivedLunchEventCard;
