import React from 'react';
import type { LunchOrder } from '@/features/lunch/types.ts';
import { Modal } from 'antd';
import { useTranslation } from 'react-i18next';
import { useUsers } from '@/common/hooks/useUsers.ts';
import { formatUserDisplayName } from '@/common/utils/userUtils.ts';

interface Props {
  open: boolean;
  order: LunchOrder | null;
  onOk: (orderId: number) => Promise<void>;
  onCancel: () => void;
}

/**
 * CancelOrderConfirmModal
 *
 * Modal to confirm the cancellation of an order.
 * Should only be accessible for admins or lunch responsible persons.
 *
 * Props:
 * - `open` the open state of the modal.
 * - `order` the order that is to be canceled.
 * - `onOk` called when accepting the action. Should trigger the cancellation.
 * - `onCancel` called when cancelling the action.
 */
const CancelOrderConfirmModal: React.FC<Props> = ({ open, order, onOk, onCancel }) => {
  const { t } = useTranslation();
  const { userMap } = useUsers();

  if (!order) {
    return;
  }

  return (
    <Modal
      open={open}
      cancelText={t('common.cancel')}
      onCancel={onCancel}
      okText={t('lunch.cancelOrder.confirmText')}
      okButtonProps={{ danger: true }}
      onOk={() => onOk(order.id)}
      title={t('lunch.cancelOrder.title')}
    >
      {t('lunch.cancelOrder.description', {
        name: order.userId
          ? formatUserDisplayName(userMap, order.userId)
          : (order.guestName ?? t('common.unknown')),
        orderItem: order.orderItem,
      })}
    </Modal>
  );
};

export default CancelOrderConfirmModal;
