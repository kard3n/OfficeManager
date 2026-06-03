import { useTranslation } from 'react-i18next';
import LunchHeader from '@/features/lunch/components/LunchHeader.tsx';
import { message } from 'antd';
import { useCallback, useEffect, useMemo, useState } from 'react';
import styles from '@/features/lunch/Lunch.module.css';
import LunchTiles from '@/features/lunch/components/LunchTiles.tsx';
import type {
  ArchivedLunchEvent,
  LunchEvent,
  LunchEventFormValues,
  LunchOrder,
  LunchOverview,
  Restaurant,
} from '@/features/lunch/types.ts';
import ArchivedEventsList from '@/features/lunch/components/ArchivedEventsList.tsx';
import OpenEventsList from '@/features/lunch/components/OpenEventsList.tsx';
import NewLunchEventModal from '@/features/lunch/components/NewLunchEventModal.tsx';
import {
  cancelOrder,
  cancelOwnOrder,
  changeLunchEventStatus,
  createLunchEvent,
  fetchLunchEvents,
  fetchRestaurants,
  checkHasVoted,
  placeOrder,
  setWinningRestaurant,
  voteRestaurant,
  updateLunchEventNotice,
  fetchArchivedLunchEvents,
} from '@/features/lunch/api.ts';
import CancelOwnOrderConfirmModal from '@/features/lunch/components/CancelOwnOrderConfirmModal.tsx';
import CancelOrderConfirmModal from '@/features/lunch/components/CancelOrderConfirmModal.tsx';
import { usePermissions } from '@/common/hooks/usePermissions.ts';
import CloseOrderingPhaseConfirmModal from '@/features/lunch/components/CloseOrderingPhaseConfirmModal.tsx';
import CloseVotingPhaseConfirmModal from '@/features/lunch/components/CloseVotingPhaseConfirmModal.tsx';
import UpdateLunchEventNoticeModal from '@/features/lunch/components/UpdateLunchEventNoticeModal.tsx';

/**
 * LunchPage
 *
 * Top-level page component for the Lunch feature. Responsible for
 * - holding local state for the current lunch events
 * - wiring child components together (subcomponents and modals)
 * - providing action handlers
 */
const LunchPage = () => {
  const { t } = useTranslation();
  const { canManageLunch } = usePermissions();
  const [messageApi, contextHolder] = message.useMessage();

  const [lunchEvents, setLunchEvents] = useState<LunchEvent[]>([]);
  const [archivedLunchEvents, setArchivedLunchEvents] = useState<ArchivedLunchEvent[]>([]);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [createPollModalOpen, setCreatePollModalOpen] = useState(false);
  const [cancelOwnOrderConfirmModalOpen, setCancelOwnOrderConfirmModalOpen] = useState(false);
  const [cancelOwnOrderEventId, setCancelOwnOrderEventId] = useState<number | null>(null);
  const [cancelOrderConfirmModalOpen, setCancelOrderConfirmModalOpen] = useState(false);
  const [orderToBeCancelled, setOrderToBeCancelled] = useState<LunchOrder | null>(null);
  const [closeVotingPhaseConfirmModalOpen, setCloseVotingPhaseConfirmModalOpen] = useState(false);
  const [closeVotingPhaseEvent, setCloseVotingPhaseEvent] = useState<LunchEvent | null>(null);
  const [closeOrderingPhaseConfirmModalOpen, setCloseOrderingPhaseConfirmModalOpen] =
    useState(false);
  const [closeOrderingPhaseEventId, setCloseOrderingPhaseEventId] = useState<number | null>(null);
  const [updateNoticeModalOpen, setUpdateNoticeModalOpen] = useState(false);
  const [lunchEventForNoticeUpdate, setLunchEventForNoticeUpdate] = useState<LunchEvent | null>(
    null,
  );
  const [loading, setLoading] = useState(false);
  const [ownVotes, setOwnVotes] = useState<Record<number, number>>({});

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [lunchEvents, archivedLunchEvents] = await Promise.all([
        fetchLunchEvents(),
        fetchArchivedLunchEvents(),
      ]);

      const hasVotedEntries = (
        await Promise.all(
          lunchEvents.map(async (lunchEvent) => {
            const result = await checkHasVoted(lunchEvent.id);

            if (result.hasVoted && result.candidateId !== null) {
              return [lunchEvent.id, result.candidateId] as const;
            }

            return null;
          }),
        )
      ).filter((entry): entry is readonly [number, number] => entry !== null);

      setOwnVotes(Object.fromEntries(hasVotedEntries));

      const sortedLunchEvents = [...lunchEvents].sort(
        (a, b) => a.date.valueOf() - b.date.valueOf(),
      );
      setLunchEvents(sortedLunchEvents);

      const sortedArchivedLunchEvents = [...archivedLunchEvents].sort(
        (a, b) => a.eventDate.valueOf() - b.eventDate.valueOf(),
      );
      setArchivedLunchEvents(sortedArchivedLunchEvents);

      const restaurants = await fetchRestaurants();
      setRestaurants(restaurants);
    } catch {
      messageApi.error(t('lunch.loadFailed'));
    } finally {
      setLoading(false);
    }
  }, [messageApi, t]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const overview: LunchOverview = useMemo(() => {
    return {
      nrVotingEvents: lunchEvents.filter((event) => event.status === 'VOTING').length,
      nrOrderingEvents: lunchEvents.filter((event) => event.status === 'ORDERING').length,
      nrClosedEvents: archivedLunchEvents.length,
    };
  }, [lunchEvents, archivedLunchEvents]);

  const copyExternalUrl = useCallback(
    async (lunchEvent: LunchEvent) => {
      const url = `${window.location.origin}/lunch/guestOrder/${lunchEvent.guestToken}`;
      try {
        await navigator.clipboard.writeText(url);
        messageApi.success(t('lunch.copied'));
      } catch {
        messageApi.error({
          content: (
            <>
              {t('lunch.copyFailed')}
              <br />
              {url}
            </>
          ),
        });
      }
    },
    [messageApi, t],
  );

  const handleCancelOwnOrder = async (eventId: number) => {
    try {
      await cancelOwnOrder(eventId);
      messageApi.success(t('lunch.cancelOwnOrder.success'));
    } catch {
      messageApi.error(t('lunch.cancelOwnOrder.failed'));
    } finally {
      await loadData();
      setCancelOwnOrderEventId(null);
      setCancelOwnOrderConfirmModalOpen(false);
    }
  };

  const handleCancelOrder = async (orderId: number) => {
    try {
      await cancelOrder(orderId);
      messageApi.success(t('lunch.cancelOrder.success'));
    } catch {
      messageApi.error(t('lunch.cancelOrder.failed'));
    } finally {
      await loadData();
      setOrderToBeCancelled(null);
      setCancelOrderConfirmModalOpen(false);
    }
  };

  const handleVote = async (eventId: number, candidateId: number) => {
    try {
      await voteRestaurant(eventId, candidateId);
      setOwnVotes((prev) => ({
        ...prev,
        [eventId]: candidateId,
      }));
      messageApi.success(t('lunch.voteSuccess'));
    } catch {
      messageApi.error(t('lunch.voteFailed'));
    } finally {
      await loadData();
    }
  };

  const handlePlaceOrder = async (eventId: number, orderItem: string) => {
    try {
      await placeOrder(eventId, orderItem);
      messageApi.success(t('lunch.orderSuccess'));
    } catch {
      messageApi.error(t('lunch.orderFailed'));
    } finally {
      await loadData();
    }
  };

  const handleCreateLunchEvent = async (formValues: LunchEventFormValues) => {
    try {
      await createLunchEvent(formValues);
      messageApi.success(t('lunch.createLunchEventSuccess'));
    } catch {
      messageApi.error(t('lunch.createLunchEventFailed'));
    } finally {
      await loadData();
    }
  };

  const handleCloseVotingPhase = async (eventId: number, winningRestaurantId: number) => {
    try {
      await setWinningRestaurant(eventId, winningRestaurantId);
      await changeLunchEventStatus(eventId, 'ORDERING');
      messageApi.success(t('lunch.closeVotingPhase.success'));
    } catch {
      messageApi.error(t('lunch.closeVotingPhase.failed'));
    } finally {
      await loadData();
      setCloseVotingPhaseConfirmModalOpen(false);
      setCloseVotingPhaseEvent(null);
    }
  };

  const handleCloseOrderingPhase = async (eventId: number) => {
    try {
      await changeLunchEventStatus(eventId, 'CLOSED');
      messageApi.success(t('lunch.closeOrderingPhase.success'));
    } catch {
      messageApi.error(t('lunch.closeOrderingPhase.failed'));
    } finally {
      await loadData();
      setCloseOrderingPhaseConfirmModalOpen(false);
      setCloseOrderingPhaseEventId(null);
    }
  };

  const handleUpdateNotice = async (eventId: number, notice: string) => {
    try {
      await updateLunchEventNotice(eventId, notice);
      messageApi.success(t('lunch.editNotice.success'));
    } catch {
      messageApi.error(t('lunch.editNotice.failed'));
    } finally {
      await loadData();
      setUpdateNoticeModalOpen(false);
      setLunchEventForNoticeUpdate(null);
    }
  };

  return (
    <div className={styles.container}>
      {contextHolder}
      <NewLunchEventModal
        open={createPollModalOpen}
        onClose={() => setCreatePollModalOpen(false)}
        loading={loading}
        restaurants={restaurants}
        onSubmit={handleCreateLunchEvent}
      />
      <CancelOwnOrderConfirmModal
        open={cancelOwnOrderConfirmModalOpen}
        eventId={cancelOwnOrderEventId}
        onOk={handleCancelOwnOrder}
        onCancel={() => {
          setCancelOwnOrderConfirmModalOpen(false);
          setCancelOwnOrderEventId(null);
        }}
      />
      <CancelOrderConfirmModal
        open={cancelOrderConfirmModalOpen}
        order={orderToBeCancelled}
        onOk={handleCancelOrder}
        onCancel={() => {
          setCancelOrderConfirmModalOpen(false);
          setOrderToBeCancelled(null);
        }}
      />
      <CloseVotingPhaseConfirmModal
        open={closeVotingPhaseConfirmModalOpen}
        lunchEvent={closeVotingPhaseEvent}
        onOk={handleCloseVotingPhase}
        onCancel={() => {
          setCloseVotingPhaseConfirmModalOpen(false);
          setCloseVotingPhaseEvent(null);
        }}
      />
      <CloseOrderingPhaseConfirmModal
        open={closeOrderingPhaseConfirmModalOpen}
        eventId={closeOrderingPhaseEventId}
        onOk={handleCloseOrderingPhase}
        onCancel={() => {
          setCloseOrderingPhaseConfirmModalOpen(false);
          setCloseOrderingPhaseEventId(null);
        }}
      />
      <UpdateLunchEventNoticeModal
        open={updateNoticeModalOpen}
        lunchEvent={lunchEventForNoticeUpdate}
        onOk={handleUpdateNotice}
        onCancel={() => {
          setUpdateNoticeModalOpen(false);
          setLunchEventForNoticeUpdate(null);
        }}
      />
      <LunchHeader
        openCreatePoll={() => setCreatePollModalOpen(true)}
        canManageLunch={canManageLunch}
      />

      <LunchTiles overview={overview} />
      <OpenEventsList
        openEvents={lunchEvents.filter(
          (lunchEvent) =>
            lunchEvent.status === 'VOTING' ||
            lunchEvent.status === 'ORDERING' ||
            lunchEvent.status === 'CLOSED',
        )}
        onSubmitVote={handleVote}
        onSubmitOrder={handlePlaceOrder}
        onCopyExternalUrl={copyExternalUrl}
        onCancelOwnOrder={(eventId) => {
          setCancelOwnOrderEventId(eventId);
          setCancelOwnOrderConfirmModalOpen(true);
        }}
        onCancelOrder={(order) => {
          setOrderToBeCancelled(order);
          setCancelOrderConfirmModalOpen(true);
        }}
        onCloseVotingPhase={(lunchEvent) => {
          setCloseVotingPhaseEvent(lunchEvent);
          setCloseVotingPhaseConfirmModalOpen(true);
        }}
        onCloseOrderingPhase={(eventId) => {
          setCloseOrderingPhaseEventId(eventId);
          setCloseOrderingPhaseConfirmModalOpen(true);
        }}
        onUpdateNotice={(lunchEvent) => {
          setLunchEventForNoticeUpdate(lunchEvent);
          setUpdateNoticeModalOpen(true);
        }}
        canManageLunch={canManageLunch}
        ownVotes={ownVotes}
        loading={loading}
      />
      <ArchivedEventsList archivedEvents={archivedLunchEvents} />
    </div>
  );
};

export default LunchPage;
