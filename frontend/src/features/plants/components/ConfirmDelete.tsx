import React from 'react';
import { Modal, Button, Typography } from 'antd';
import { useTranslation } from 'react-i18next';

const { Text } = Typography;

interface Props {
  open: boolean;
  onClose: () => void;
  onOk: () => Promise<void>;
  loading?: boolean;
  plantName?: string;
}

const ConfirmDelete: React.FC<Props> = ({ open, onClose, onOk, loading }) => {
  const { t } = useTranslation();

  return (
    <Modal
      open={open}
      title={t('plants.deleteConfirmTitle')}
      onCancel={onClose}
      footer={null}
      zIndex={1001}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div>
          <Text type="secondary">{t('plants.deleteConfirmContent')}</Text>
        </div>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <Button onClick={onClose}>{t('common.cancel')}</Button>
          <Button danger type="primary" loading={loading} onClick={onOk}>
            {t('common.delete')}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default ConfirmDelete;
