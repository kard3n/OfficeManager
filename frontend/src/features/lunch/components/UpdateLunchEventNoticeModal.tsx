import React, { useEffect } from 'react';
import { Button, Form, Input, Modal } from 'antd';
import { useTranslation } from 'react-i18next';
import type { LunchEvent } from '@/features/lunch/types.ts';

interface Props {
  open: boolean;
  lunchEvent: LunchEvent | null;
  onOk: (eventId: number, notice: string) => Promise<void>;
  onCancel: () => void;
}

/**
 * UpdateLunchEventNoticeModal
 *
 * Modal to change the notice displayed above order actions.
 * Should only be accessible to admins/lunch responsible persons.
 *
 * Props:
 * - `open` the open state of the modal.
 * - `lunchEvent` the lunchEvent for which the notice should be changed.
 * - `onOk` called when accepting the action. Should trigger update in the backend.
 * - `onCancel` called when cancelling the action.
 */
const UpdateLunchEventNoticeModal: React.FC<Props> = ({ open, lunchEvent, onOk, onCancel }) => {
  const { t } = useTranslation();
  const [form] = Form.useForm();

  useEffect(() => {
    if (!open || !lunchEvent) return;

    form.setFieldsValue({
      notice: lunchEvent.notice,
    });
  }, [open, lunchEvent, form]);

  const notice = Form.useWatch('notice', form);

  if (!lunchEvent) {
    return null;
  }

  return (
    <Modal
      open={open}
      onCancel={onCancel}
      destroyOnHidden
      title={t('lunch.editNotice.title')}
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
        <Button key="submit" type="primary" onClick={() => onOk(lunchEvent.id, notice)}>
          {t('common.save')}
        </Button>,
      ]}
    >
      <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
        <Form.Item name="notice" label={t('lunch.editNotice.description')}>
          <Input allowClear />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default UpdateLunchEventNoticeModal;
