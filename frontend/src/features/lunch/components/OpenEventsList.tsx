import React from 'react';
import type { LunchEvent, LunchOrder } from '@/features/lunch/types.ts';
import SectionHeaderCard from '@/features/lunch/components/SectionHeaderCard.tsx';
import { useTranslation } from 'react-i18next';
import { Clock } from 'lucide-react';
import styles from '@/features/lunch/Lunch.module.css';
import LunchEventCard from '@/features/lunch/components/LunchEventCard.tsx';

interface Props {
  openEvents: LunchEvent[];
  onSubmitVote: (eventId: number, candidateId: number) => Promise<void>;
  onSubmitOrder: (eventId: number, orderItem: string) => Promise<void>;
  onCopyExternalUrl: (lunchEvent: LunchEvent) => Promise<void>;
  onCancelOwnOrder: (eventId: number) => void;
  onCancelOrder: (order: LunchOrder) => void;
  onCloseVotingPhase: (lunchEvent: LunchEvent) => void;
  onCloseOrderingPhase: (eventId: number) => void;
  onUpdateNotice: (lunchEvent: LunchEvent) => void;
  canManageLunch: boolean;
  ownVotes: Record<number, number>;
  loading: boolean;
}

/**
 * OpenEventsList
 *
 * Component that displays all currently open lunch events.
 *
 * Props:
 * - `openEvents` list of all open lunch events (status = VOTING, ORDERING or CLOSED).
 * - `onSubmitVote` called when voting for a restaurant.
 * - `onSubmitOrder` called when user submits their own order (both initially or if changed).
 * - `onCopyExternalUrl` called when url for guest orders should be copied to clipboard so that it can be shared with guests.
 * - `onCancelOwnOrder` called when the user requests to cancel their own order. Should trigger the confirm modal to open.
 * - `onCancelOrder` called when admins/lunch responsible persons cancel an order. Should trigger the confirm modal to open.
 * - `onCloseVotingPhase` called when admins/lunch responsible persons request to close the voting phase manually. Should trigger the confirm modal to open.
 * - `onCloseOrderingPhase` called when admins/lunch responsible persons request to close the ordering phase manually. Should trigger the confirm modal to open.
 * - `onUpdateNotice` called when admins/lunch responsible persons request to update the notice displayed to the users. Should trigger the modal to open.
 * - `canManageLunch` indicates whether the current user is allowed to perform administrative actions.
 * - `ownVotes`: Record of all the user's votes for every lunch event. Only has entries for polls where the user has voted.
 * - `loading` loading state.
 */
const OpenEventsList: React.FC<Props> = ({
  openEvents,
  onSubmitVote,
  onSubmitOrder,
  onCopyExternalUrl,
  onCancelOwnOrder,
  onCancelOrder,
  onCloseVotingPhase,
  onCloseOrderingPhase,
  onUpdateNotice,
  canManageLunch,
  ownVotes,
  loading,
}) => {
  const { t } = useTranslation();

  return (
    <div className={styles.eventsListContainer}>
      <SectionHeaderCard
        title={t('lunch.openSectionTitle')}
        subtitle={t('lunch.openSectionSubtitle')}
        icon={<Clock />}
        variant="blueGreen"
        expandable={false}
      />
      {openEvents.map((event) => (
        <LunchEventCard
          lunchEvent={event}
          key={event.id}
          onSubmitVote={onSubmitVote}
          onSubmitOrder={onSubmitOrder}
          onCopyExternalUrl={onCopyExternalUrl}
          onCancelOwnOrder={onCancelOwnOrder}
          onCancelOrder={onCancelOrder}
          onCloseVotingPhase={onCloseVotingPhase}
          onCloseOrderingPhase={onCloseOrderingPhase}
          onUpdateNotice={onUpdateNotice}
          canManageLunch={canManageLunch}
          vote={ownVotes[event.id] ?? null}
          loading={loading}
        />
      ))}
    </div>
  );
};

export default OpenEventsList;
