import React from 'react';
import { Modal, Typography, Button } from 'antd';
import { useTranslation } from 'react-i18next';
import styles from '@/features/parking/Parking.module.css';
import { formatDate } from '@/common/utils/dateUtils';

const { Text } = Typography;

/**
 * ConfirmCancelModal
 *
 * Shows a confirmation modal when the user attempts to cancel a parking reservation or waiting list entry.
 * Formats the date internally using the app's current language setting.
 */
interface Props {
  open: boolean;
  dateIso: string;
  onOk: () => void;
  onClose?: () => void;
}

const ConfirmCancelModal: React.FC<Props> = ({ open, dateIso, onOk, onClose }) => {
  const { t, i18n } = useTranslation();

  return (
    <Modal open={open} title={t('parking.reserveModalTitle')} onCancel={onClose} footer={null}>
      <div className={styles.confirmModalContent}>
        <div>
          <Text type="secondary">
            {t('parking.cancelConfirmText', {
              date: formatDate(dateIso, i18n.language, {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
              }),
            })}
          </Text>
        </div>

        <div className={styles.confirmModalActions}>
          <Button onClick={onClose}>{t('parking.cancelConfirmCancel')}</Button>
          <Button danger type="primary" onClick={onOk}>
            {t('parking.cancelConfirmOk')}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default ConfirmCancelModal;
