import React, { useState } from 'react';
import {
  Button,
  Card,
  Descriptions,
  type DescriptionsProps,
  Divider,
  Tag,
  theme,
  Typography,
} from 'antd';
import type { LunchEvent, LunchOrder } from '@/features/lunch/types.ts';
import styles from '@/features/lunch/Lunch.module.css';
import { ChevronDown, ChevronRight, ClipboardCopy, Clock } from 'lucide-react';
import { Trans, useTranslation } from 'react-i18next';
import { Spacer } from '@/common/components/Spacer.tsx';
import { useIsMobile } from '@/common/hooks/useIsMobile.tsx';
import TextWithIcon from '@/common/components/TextWithIcon.tsx';
import LinkWithIcon from '@/common/components/LinkWithIcon.tsx';
import RestaurantPollForm from '@/features/lunch/components/RestaurantPollForm.tsx';
import OrderComponent from '@/features/lunch/components/OrderComponent.tsx';

interface Props {
  lunchEvent: LunchEvent;
  onSubmitVote: (eventId: number, candidateId: number) => void;
  onSubmitOrder: (eventId: number, orderItem: string) => void;
  onCopyExternalUrl: (lunchEvent: LunchEvent) => void;
  onCancelOwnOrder: (eventId: number) => void;
  onCancelOrder: (order: LunchOrder) => void;
  onCloseVotingPhase: (lunchEvent: LunchEvent) => void;
  onCloseOrderingPhase: (eventId: number) => void;
  onUpdateNotice: (lunchEvent: LunchEvent) => void;
  canManageLunch: boolean;
  vote: number | null;
  loading: boolean;
}

/**
 * LunchEventCard
 *
 * Card component to display a lunch event.
 * Used for lunch events with any status other than 'ARCHIVED'.
 *
 * Props:
 * - `lunchEvent` the lunch event that is to be displayed.
 * - `onSubmitVote` called when voting for a restaurant.
 * - `onSubmitOrder` called when user submits their own order (both initially or if changed).
 * - `onCopyExternalUrl` called when url for guest orders should be copied to clipboard so that it can be shared with guests.
 * - `onCancelOwnOrder` called when the user requests to cancel their own order. Should trigger the confirm modal to open.
 * - `onCancelOrder` called when admins/lunch responsible persons cancel an order. Should trigger the confirm modal to open.
 * - `onCloseVotingPhase` called when admins/lunch responsible persons request to close the voting phase manually. Should trigger the confirm modal to open.
 * - `onUpdateNotice` called when admins/lunch responsible persons request to update the notice displayed to the users. Should trigger the modal to open.
 * - `onCloseOrderingPhase` called when admins/lunch responsible persons request to close the ordering phase manually. Should trigger the confirm modal to open.
 * - `canManageLunch` indicates whether the current user is allowed to perform administrative actions.
 * - `vote`: The vote of the user for the current restaurant poll. null if the user has not voted yet.
 * - `loading` loading state.
 */
const LunchEventCard: React.FC<Props> = ({
  lunchEvent,
  onSubmitVote,
  onSubmitOrder,
  onCopyExternalUrl,
  onCancelOwnOrder,
  onCancelOrder,
  onCloseVotingPhase,
  onCloseOrderingPhase,
  onUpdateNotice,
  canManageLunch,
  vote,
  loading,
}) => {
  const { t } = useTranslation();
  const { Title, Text } = Typography;
  const {
    token: { colorPrimary, green },
  } = theme.useToken();
  const isMobile = useIsMobile();

  const [expanded, setExpanded] = useState(false);

  const colorClassName = ((): string => {
    switch (lunchEvent.status) {
      case 'VOTING':
        return styles.votingCard;
      case 'ORDERING':
        return styles.orderingCard;
      case 'CLOSED':
        return styles.orderingCard;
      default:
        return '';
    }
  })();

  const tagColor = ((): string | undefined => {
    switch (lunchEvent.status) {
      case 'VOTING':
        return colorPrimary;
      case 'ORDERING':
        return green;
      default:
        return undefined;
    }
  })();

  const tagLabel = ((): string => {
    switch (lunchEvent.status) {
      case 'VOTING':
        return t('lunch.votingTagLabel');
      case 'ORDERING':
        return t('lunch.orderingTagLabel');
      case 'CLOSED':
      default:
        return '';
    }
  })();

  const restaurantDescriptionItems: DescriptionsProps['items'] = [
    {
      key: '1',
      label: t('lunch.restaurantSubtitle'),
      children: lunchEvent.winningRestaurant?.name ?? t('common.unknown'),
    },
  ];

  const deadlineDescriptionItems: DescriptionsProps['items'] = [
    {
      key: '1',
      label: (
        <TextWithIcon
          icon={<Clock size={12} />}
          text={
            lunchEvent.status === 'VOTING' ? t('lunch.votingDeadline') : t('lunch.orderDeadline')
          }
          type="secondary"
        />
      ),
      children: (lunchEvent.status === 'VOTING'
        ? lunchEvent.votingDeadline
        : lunchEvent.orderDeadline
      ).format('LLLL'),
    },
  ];

  return (
    <Card className={`${styles.lunchEventCard} ${colorClassName}`}>
      <div className={styles.lunchEventCardTitle}>
        <Button
          className={styles.lunchEventCardExpandButton}
          type="text"
          icon={expanded ? <ChevronDown /> : <ChevronRight />}
          onClick={() => {
            setExpanded(!expanded);
          }}
        />
        <div>
          <Title level={5} style={{ margin: 0 }}>
            {lunchEvent.date.format('dddd, LL')}
          </Title>
          {lunchEvent.status === 'VOTING' && (
            <Text type="secondary" style={{ whiteSpace: 'nowrap' }}>
              {<Trans i18nKey="lunch.currentPollSubtitle" components={{ wbr: <wbr /> }} />}
            </Text>
          )}
          {lunchEvent.status !== 'VOTING' && (
            <Descriptions
              className={isMobile ? styles.verticalDescriptionsNoPadding : ''}
              layout={isMobile ? 'vertical' : 'horizontal'}
              items={restaurantDescriptionItems}
            />
          )}
        </div>
        <Spacer />
        {!isMobile && (
          <div className={styles.lunchEventCardTagColumn}>
            <Tag
              className={styles.lunchEventCardTag}
              icon={lunchEvent.status !== 'CLOSED' ? <Clock size={12} /> : null}
              color={tagColor}
            >
              {tagLabel}
            </Tag>
            {lunchEvent.status !== 'VOTING' && (
              <Text type="secondary" style={{ textWrap: 'nowrap' }}>
                {lunchEvent.orders.length === 1
                  ? t('lunch.nrOrderPosition', { num: lunchEvent.orders.length })
                  : t('lunch.nrOrderPositions', { num: lunchEvent.orders.length })}
              </Text>
            )}
          </div>
        )}
      </div>

      {expanded && (
        <div className={styles.lunchEventCardExpandedArea}>
          <div className={styles.lunchEventCardDeadlineLine}>
            <Descriptions
              items={deadlineDescriptionItems}
              className={`${isMobile ? styles.verticalDescriptionsNoPadding : ''} ${styles.lunchEventCardDeadline}`}
              layout={isMobile ? 'vertical' : 'horizontal'}
            />
            {lunchEvent.status === 'ORDERING' && lunchEvent.winningRestaurant?.menuUrl && (
              <LinkWithIcon href={lunchEvent.winningRestaurant?.menuUrl} text={t('lunch.menu')} />
            )}
          </div>
          <Divider type="horizontal" size="middle" />
          {lunchEvent.status === 'VOTING' && (
            <RestaurantPollForm
              lunchEvent={lunchEvent}
              onSubmit={(values) => onSubmitVote(lunchEvent.id, values.candidateId)}
              vote={vote}
              onUpdateNotice={onUpdateNotice}
              canManageLunch={canManageLunch}
            />
          )}
          {(lunchEvent.status === 'ORDERING' || lunchEvent.status === 'CLOSED') && (
            <OrderComponent
              lunchEvent={lunchEvent}
              onSubmit={(values) => onSubmitOrder(lunchEvent.id, values.orderItem)}
              onCancelOwnOrder={onCancelOwnOrder}
              onCancelOrder={onCancelOrder}
              onUpdateNotice={onUpdateNotice}
              canManageLunch={canManageLunch}
              loading={loading}
            />
          )}
          {(lunchEvent.status === 'VOTING' || lunchEvent.status === 'ORDERING') &&
            canManageLunch && (
              <>
                <Divider type="horizontal" size="middle" />
                <div className={styles.changePhaseButtonContainer}>
                  {lunchEvent.status === 'VOTING' && (
                    <Button type="primary" onClick={() => onCloseVotingPhase(lunchEvent)}>
                      {t('lunch.closeVotingPhase.title')}
                    </Button>
                  )}
                  {lunchEvent.status === 'ORDERING' && (
                    <>
                      <Button
                        icon={<ClipboardCopy size={16} />}
                        onClick={() => onCopyExternalUrl(lunchEvent)}
                      >
                        {t('lunch.copyExternalUrl')}
                      </Button>
                      <Button type="primary" onClick={() => onCloseOrderingPhase(lunchEvent.id)}>
                        {t('lunch.closeOrderingPhase.title')}
                      </Button>
                    </>
                  )}
                </div>
              </>
            )}
        </div>
      )}
    </Card>
  );
};

export default LunchEventCard;
