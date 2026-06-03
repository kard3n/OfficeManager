import React from 'react';
import type { RoomReservation } from '@/features/rooms/types.ts';
import { Button, Descriptions, type DescriptionsProps, Modal, Typography } from 'antd';
import { useTranslation } from 'react-i18next';
import styles from '@/features/rooms/Rooms.module.css';
import { useAuth } from '@/auth/useAuth.tsx';
import dayjs from 'dayjs';
import UserDisplay from '@/common/components/UserDisplay.tsx';

interface Props {
  reservation: RoomReservation | null;
  roomName: string | null;
  open: boolean;
  onClose: () => void;
  deleteReservation: (reservationId: number) => void;
}

/**
 * RoomReservationDetailModal
 *
 * Modal to display reservation details and an option to delete the reservation if the current users matches the reservation's user.
 *
 * Props:
 * - `reservation`: the reservation which's details are to be displayed
 * - `roomName`: the name of the room of the reservation
 * - `open`: open state of the modal
 * - `onClose`: called when the modal is closed
 * - `deleteReservation`: called when deleting the reservation
 */
const RoomReservationDetailModal: React.FC<Props> = ({
  reservation,
  roomName,
  open,
  onClose,
  deleteReservation,
}) => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { Text } = Typography;

  if (!reservation) {
    return null;
  }

  const details: DescriptionsProps['items'] = [
    {
      key: 'roomName',
      label: t('rooms.reservationDetails.roomName'),
      children: roomName,
    },
    {
      key: 'date',
      label: t('rooms.reservationDetails.date'),
      children: dayjs(reservation.date).format('L'),
    },
    {
      key: 'timeSpan',
      label: t('rooms.reservationDetails.timeSpan'),
      children: reservation.isWholeDay
        ? t('rooms.reservationDetails.wholeDay')
        : dayjs(reservation.startTime, 'HH:mm:ss').format('LT') +
          ' - ' +
          dayjs(reservation.endTime, 'HH:mm:ss').format('LT'),
    },
    {
      key: 'user',
      label: t('rooms.reservationDetails.user'),
      children: <UserDisplay userId={reservation.userId} />,
    },
    {
      key: 'reason',
      label: t('rooms.reservationDetails.reason'),
      children: reservation.bookingReason ?? '',
      span: 'filled',
    },
  ];

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={[
        <Button key="close" onClick={onClose}>
          {t('common.close')}
        </Button>,
        <Button
          key="cancel"
          type="primary"
          danger
          disabled={user?.id !== reservation.userId}
          onClick={() => deleteReservation(reservation.id)}
        >
          {t('rooms.reservationDetails.cancelReservation')}
        </Button>,
      ]}
      title={t('rooms.reservationDetails.title')}
    >
      <div className={styles.reservationDetailsContainer}>
        <Text type="secondary">{t('rooms.reservationDetails.subtitle')}</Text>

        <Descriptions
          layout="vertical"
          items={details}
          className={styles.reservationDetailsDescriptions}
        />
      </div>
    </Modal>
  );
};

export default RoomReservationDetailModal;
