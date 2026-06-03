import { Modal } from 'antd';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/auth/useAuth.tsx';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const LogoutConfirmModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const { t } = useTranslation();
  const { logout } = useAuth();

  return (
    <Modal
      title={t('layout.userMenu.logout')}
      open={isOpen}
      onCancel={onClose}
      onOk={() => logout()}
      okText={t('layout.userMenu.logout')}
      cancelText={t('common.cancel')}
    >
      <p>{t('layout.userMenu.logoutConfirm')}</p>
    </Modal>
  );
};

export default LogoutConfirmModal;
