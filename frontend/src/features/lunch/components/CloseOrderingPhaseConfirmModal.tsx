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
 * CloseOrderingPhaseConfirmModal
 *
 * Modal to confirm the manual transition of a lunch event from `ORDERING` to `CLOSED` status.
 * Should only be accessible for admins or lunch responsible persons.
 *
 * Props:
 * - `open` the open state of the modal.
 * - `eventId` the id of the lunchEvent for which the status should be changed.
 * - `onOk` called when accepting the action. Should trigger the status transition.
 * - `onCancel` called when cancelling the action.
 */
const CloseOrderingPhaseConfirmModal: React.FC<Props> = ({ open, eventId, onOk, onCancel }) => {
  const { t } = useTranslation();

  if (!eventId) {
    return;
  }

  return (
    <Modal
      open={open}
      cancelText={t('common.cancel')}
      onCancel={onCancel}
      okText={t('lunch.closeOrderingPhase.confirmText')}
      okButtonProps={{ danger: true }}
      onOk={() => onOk(eventId)}
      title={t('lunch.closeOrderingPhase.title')}
    >
      {t('lunch.closeOrderingPhase.description')}
    </Modal>
  );
};

export default CloseOrderingPhaseConfirmModal;
