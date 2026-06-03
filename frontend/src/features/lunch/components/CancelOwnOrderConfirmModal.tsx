import React from 'react';
import { Modal } from 'antd';
import { useTranslation } from 'react-i18next';

interface Props {
  open: boolean;
  eventId: number | null;
  onOk: (eventId: number) => Promise<void>;
  onCancel: () => void;
}

/**
 * CancelOwnOrderConfirmModal
 *
 * Modal to confirm the cancellation of the current user's own order.
 *
 * Props:
 * - `open` the open state of the modal.
 * - `eventId` the id of the lunchEvent for which the user requests to cancel their order.
 * - `onOk` called when accepting the action. Should trigger the cancellation.
 * - `onCancel` called when cancelling the action.
 */
const CancelOwnOrderConfirmModal: React.FC<Props> = ({ open, eventId, onOk, onCancel }) => {
  const { t } = useTranslation();

  if (!eventId) {
    return;
  }

  return (
    <Modal
      open={open}
      cancelText={t('common.cancel')}
      onCancel={onCancel}
      okText={t('lunch.cancelOwnOrder.confirmText')}
      okButtonProps={{ danger: true }}
      onOk={() => onOk(eventId)}
      title={t('lunch.cancelOwnOrder.title')}
    >
      {t('lunch.cancelOwnOrder.description')}
    </Modal>
  );
};

export default CancelOwnOrderConfirmModal;
