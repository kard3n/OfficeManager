import React, { useEffect } from 'react';
import { Button, Form, Modal, Select } from 'antd';
import { useTranslation } from 'react-i18next';
import type { LunchEvent, LunchEventRestaurantCandidate } from '@/features/lunch/types.ts';

interface Props {
  open: boolean;
  lunchEvent: LunchEvent | null;
  onOk: (eventId: number, winningRestaurantId: number) => Promise<void>;
  onCancel: () => void;
}

/**
 * CloseVotingPhaseConfirmModal
 *
 * Modal to confirm the manual transition of a lunch event from `VOTING` to `ORDERING` status.
 * It contains an option to set the winning restaurant manually.
 * The default value for the winning restaurant is the one that is currently in the leading position.
 * Should only be accessible for admins or lunch responsible persons.
 *
 * Props:
 * - `open` the open state of the modal.
 * - `lunchEvent` the lunchEvent for which the status should be changed.
 * - `onOk` called when accepting the action. Should trigger the status transition and set the winning restaurant.
 * - `onCancel` called when cancelling the action.
 */
const CloseVotingPhaseConfirmModal: React.FC<Props> = ({ open, lunchEvent, onOk, onCancel }) => {
  const { t } = useTranslation();
  const [form] = Form.useForm();

  const candidateString = (candidate: LunchEventRestaurantCandidate): string => {
    return `${candidate.restaurant.name} (${candidate.voteCount === 1 ? t('lunch.poll.vote', { nrOfVotes: 1 }) : t('lunch.poll.votes', { nrOfVotes: candidate.voteCount })})`;
  };

  useEffect(() => {
    if (!open || !lunchEvent) return;

    const winnerId = lunchEvent.candidates.reduce((max, item) =>
      item.voteCount > max.voteCount ? item : max,
    ).restaurant.id;

    form.setFieldsValue({
      restaurantId: winnerId,
    });
  }, [open, lunchEvent, form]);

  const restaurantId = Form.useWatch('restaurantId', form);

  if (!lunchEvent) {
    return null;
  }

  return (
    <Modal
      open={open}
      destroyOnHidden
      title={t('lunch.closeVotingPhase.title')}
      footer={[
        <Button
          key="close"
          onClick={() => {
            form.resetFields();
            onCancel();
          }}
        >
          {t('common.cancel')}
        </Button>,
        <Button
          key="submit"
          type="primary"
          danger
          disabled={!restaurantId}
          onClick={() => onOk(lunchEvent.id, restaurantId)}
        >
          {t('lunch.closeVotingPhase.confirmText')}
        </Button>,
      ]}
    >
      {t('lunch.closeVotingPhase.description')}
      <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
        <Form.Item name="restaurantId" label={t('lunch.closeVotingPhase.setWinningRestaurant')}>
          <Select
            options={[...lunchEvent.candidates]
              .sort((a, b) => b.voteCount - a.voteCount)
              .map((candidate) => ({
                label: candidateString(candidate),
                value: candidate.restaurant.id,
              }))}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default CloseVotingPhaseConfirmModal;
