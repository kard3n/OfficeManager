import React, { useState, useMemo, useEffect } from 'react';
import { Modal, DatePicker, Typography, Button, Card, Alert } from 'antd';
import { useTranslation } from 'react-i18next';
import logger from '@/common/logger';
import type { ParkingReservationDto, ParkingWaitingQueueEntryDto } from '@/features/parking/types';
import { getReservations } from '@/features/parking/api';
import {
  toIsoDate,
  extractDateIso,
  getDatePickerFormat,
  getDatePickerLocale,
} from '@/common/utils/dateUtils';
import dayjs from 'dayjs';
import type { Dayjs } from 'dayjs';
import { Car } from 'lucide-react';
import styles from '@/features/parking/Parking.module.css';

const { Text } = Typography;

/**
 * ParkingReserveModal
 *
 * Renders a modal dialog allowing the user to select a date to reserve a parking spot,
 * join the waiting list or cancel an existing reservation. Shows availability information and handles user actions.
 *
 * Props:
 * - `open`: whether the modal is open or closed
 * - `onClose`: called when the modal should be closed
 * - `totalSpaces`: total number of parking spaces available
 * - `userReservations`: list of current user's reservations
 * - `onReserve`: called with ISO date when user reserves a spot
 * - `onJoinWaiting`: called with ISO date when user joins the waiting list
 * - `waitingEntries` (optional): list of current waiting queue entries
 * - `currentUserId` (optional): numeric id of the current user used to detect ownership
 * - `initialDateIso` (optional): ISO date to pre-select when opening the modal
 * - `onCancelReservationByDate` (optional): called with ISO date when user cancels a reservation
 * - `onCancelWaitingByDate` (optional): called with ISO date when user cancels a waiting entry
 * - `onRequestCancel` (optional): called with ISO date and type ('reservation' | 'waiting') when user requests cancellation, parent handles confirmation
 */
interface Props {
  open: boolean;
  onClose: () => void;
  totalSpaces: number;
  onReserve: (dateIso: string) => void;
  waitingEntries?: ParkingWaitingQueueEntryDto[];
  currentUserId?: number;
  initialDateIso?: string;
  onCancelReservationByDate?: (dateIso: string) => void;
  onCancelWaitingByDate?: (dateIso: string) => void;
  onRequestCancel?: (dateIso: string, type: 'reservation' | 'waiting') => void;
}

const ParkingReserveModal: React.FC<Props> = ({
  open,
  onClose,
  totalSpaces,
  onReserve,
  waitingEntries,
  currentUserId,
  initialDateIso,
  onCancelReservationByDate,
  onCancelWaitingByDate,
  onRequestCancel,
}) => {
  const { t, i18n } = useTranslation();

  // Selected date in ISO format
  const [date, setDate] = useState<string>(() => toIsoDate(new Date()));

  // fetched per-day reservations/waiting for the currently selected date inside the modal
  const [fetchedReservations, setFetchedReservations] = useState<ParkingReservationDto[]>([]);
  const [fetchedWaiting, setFetchedWaiting] = useState<ParkingWaitingQueueEntryDto[]>([]);

  // When modal opens, set date to initialDateIso or today's date
  useEffect(() => {
    if (open) {
      if (initialDateIso) setDate(initialDateIso);
      else setDate(toIsoDate(new Date()));
    }
  }, [open, initialDateIso]);

  // Calculate number of reservations for the selected date
  const countForDate = useMemo(() => {
    if (!date) return 0;
    return fetchedReservations?.length ?? 0;
  }, [date, fetchedReservations]);
  // Calculate remaining spots
  const remaining = Math.max(0, totalSpaces - countForDate);

  // Handle date picker changes
  const onDateChange = (value: Dayjs | null) => {
    if (!value) return;
    setDate(toIsoDate(value.toDate()));
  };

  // Handle reserve action
  const handleReserve = () => {
    if (!date) return;
    onReserve(date);
    onClose();
  };

  // Handle cancel reservation action
  const handleCancelClick = () => {
    if (!date) return;
    if (onRequestCancel) {
      onRequestCancel(date, 'reservation');
      return;
    }
    if (onCancelReservationByDate) onCancelReservationByDate(date);
  };

  // Handle cancel waiting action
  const handleCancelWaitingClick = () => {
    if (!date) return;
    if (onRequestCancel) {
      onRequestCancel(date, 'waiting');
      return;
    }
    if (onCancelWaitingByDate) onCancelWaitingByDate(date);
  };

  // determine user state for the selected date
  type Entry = { user?: { id?: number }; userId?: number };
  const getEntryUserId = (e: Entry) => e?.user?.id ?? e?.userId ?? -1;
  const userHasReservation = (fetchedReservations || []).some(
    (r) => getEntryUserId(r) === Number(currentUserId) && extractDateIso(r.date) === date,
  );
  const effectiveWaiting =
    fetchedWaiting && fetchedWaiting.length ? fetchedWaiting : waitingEntries || [];
  const userOnWaiting = effectiveWaiting.some(
    (w) => getEntryUserId(w) === Number(currentUserId) && extractDateIso(w.date) === date,
  );

  // fetch per-day data when modal opens or date changes
  useEffect(() => {
    let mounted = true;
    if (!open || !date) {
      setFetchedReservations([]);
      setFetchedWaiting([]);
      return;
    }
    (async () => {
      try {
        const res = await getReservations(date);
        if (!mounted) return;
        setFetchedReservations(res?.reservations ?? []);
        setFetchedWaiting(res?.waitingQueue ?? []);
      } catch (err) {
        logger.error('ParkingReserveModal: getReservations failed', err);
        if (!mounted) return;
        setFetchedReservations([]);
        setFetchedWaiting([]);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [open, date]);

  // Render the modal UI
  return (
    <Modal open={open} title={t('parking.reserveModalTitle')} onCancel={onClose} footer={null}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div>
          <Text type="secondary">{t('parking.reserveModalSubtitle')}</Text>
        </div>

        {/* Date picker for selecting reservation date */}
        <div>
          <label style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>
            {t('parking.dateLabel')}
          </label>
          <DatePicker
            onChange={onDateChange}
            value={date ? dayjs(date) : undefined}
            style={{ width: '100%' }}
            format={getDatePickerFormat(i18n.language)}
            locale={getDatePickerLocale(i18n.language)}
            disabledDate={(current) => current.startOf('day').isBefore(dayjs().startOf('day'))}
          />
        </div>

        {/* Availability information
          allready reserved -> green success box, option to cancel reservation
          allready on waiting list -> blue info box, option to cancel reservation
          no spots left -> red error box, option to get on waiting list
          availability card  -> green success box, option to reserve
        */}
        <div>
          {userHasReservation ? (
            <Alert type="success" showIcon message={t('parking.alreadyReservedBox')} />
          ) : userOnWaiting ? (
            <Alert type="warning" showIcon message={t('parking.onWaitingBox')} />
          ) : remaining === 0 ? (
            <Alert type="error" showIcon message={t('parking.noSpotsFullMessage')} />
          ) : (
            <Card styles={{ body: { padding: 16 } }} className={styles.availabilityCard}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div style={{ fontSize: 14 }} className={styles.availabilityHint}>
                    {t('parking.availableSpotsTitle')}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                    <div className={`${styles.availabilityNumber}`}>{remaining}</div>
                    <div className={styles.availabilityHint}>/ {totalSpaces}</div>
                  </div>
                </div>
                <div className={styles.itemIconWrapper}>
                  <Car size={26} className={styles.itemIcon} />
                </div>
              </div>
            </Card>
          )}
        </div>

        {/* Action buttons, first button is cancel button, which is always shown. Second buttons depends on user state:
          user has reservation -> show cancel reservation button
          user on waiting -> show cancel waiting button
          if spots available -> show reserve button
          show join waiting list button
        */}
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          {userHasReservation ? (
            <Button danger type="primary" onClick={handleCancelClick}>
              {t('parking.card.cancel')}
            </Button>
          ) : userOnWaiting ? (
            <Button danger type="primary" onClick={handleCancelWaitingClick}>
              {t('parking.card.cancel')}
            </Button>
          ) : (
            <Button type="primary" onClick={handleReserve} disabled={userOnWaiting}>
              {t('parking.reserveAction')}
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
};

export default ParkingReserveModal;
