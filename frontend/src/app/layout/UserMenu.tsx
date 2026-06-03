import { Avatar, Dropdown, type MenuProps } from 'antd';
import { LogOut, User } from 'lucide-react';
import { useAuth } from '@/auth/useAuth.tsx';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import LogoutConfirmModal from '@/app/layout/LogoutConfirmModal.tsx';

export const UserMenu: React.FC = () => {
  const { user } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const items: MenuProps['items'] = [
    {
      key: 'username',
      label: `${user != null ? user.username : 'username'}`,
      disabled: true,
    },
    {
      type: 'divider',
    },
    {
      key: 'profile',
      label: t('layout.userMenu.profile'),
      icon: <User />,
    },
    {
      key: 'logout',
      label: t('layout.userMenu.logout'),
      icon: <LogOut />,
    },
  ];

  const handleMenuClick: MenuProps['onClick'] = (info) => {
    if (info.key === 'logout') {
      setShowLogoutConfirm(true);
    } else if (info.key === 'profile') {
      navigate('/profile', { replace: true });
    }
  };

  return (
    <>
      <LogoutConfirmModal isOpen={showLogoutConfirm} onClose={() => setShowLogoutConfirm(false)} />
      <Dropdown menu={{ items, onClick: handleMenuClick }}>
        <a onClick={(e) => e.preventDefault()}>
          <Avatar shape="circle" size={40} src={user != null ? user.picture : undefined} />
        </a>
      </Dropdown>
    </>
  );
};
