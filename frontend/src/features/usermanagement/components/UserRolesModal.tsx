import React, { useEffect, useState } from 'react';
import { ROLE_I18N_KEYS, type User, USER_ROLES, type UserRole } from '@/common/types/types.ts';
import { Button, Checkbox, Modal, Typography } from 'antd';
import { useTranslation } from 'react-i18next';
import { arraysEqual } from '@/common/utils/arrayUtils.ts';

interface Props {
  open: boolean;
  user: User | null;
  ownUser: boolean;
  handleCancel: () => void;
  handleSave: (userId: number, rolesToAdd: UserRole[], rolesToRemove: UserRole[]) => void;
  loading: boolean;
}

/**
 * UserRolesModal
 *
 * Modal to select the roles for a user.
 */
const UserRolesModal: React.FC<Props> = ({
  open,
  user,
  ownUser,
  handleCancel,
  handleSave,
  loading,
}) => {
  const { t } = useTranslation();
  const { Text } = Typography;

  const [originalRoles, setOriginalRoles] = useState<UserRole[]>([]);
  const [selectedRoles, setSelectedRoles] = useState<UserRole[]>([]);

  useEffect(() => {
    if (open && user) {
      setOriginalRoles(user.roles ?? []);
      setSelectedRoles(user.roles ?? []);
    }
  }, [open, user]);

  const handleSubmit = () => {
    if (!(user && user.id != null)) return;
    const rolesToAdd = selectedRoles.filter((role) => !originalRoles.includes(role));
    const rolesToRemove = originalRoles.filter((role) => !selectedRoles.includes(role));

    handleSave(user.id, rolesToAdd, rolesToRemove);
  };

  if (!user) {
    return null;
  }

  return (
    <Modal
      open={open}
      onCancel={handleCancel}
      title={t('userManagement.editRoles.title')}
      footer={[
        <Button key="cancel" onClick={handleCancel}>
          {t('common.cancel')}
        </Button>,
        <Button
          key="submit"
          type="primary"
          disabled={arraysEqual(originalRoles, selectedRoles)}
          onClick={handleSubmit}
        >
          {t('common.save')}
        </Button>,
      ]}
      loading={loading}
    >
      <Text type="secondary">
        {t('userManagement.editRoles.subtitle', { username: user.username })}
      </Text>
      <Checkbox.Group
        value={selectedRoles}
        onChange={(value) => setSelectedRoles(value)}
        style={{ marginTop: 8 }}
      >
        {USER_ROLES.map((role, index) => (
          <Checkbox
            value={role}
            key={index}
            style={{ width: '100%' }}
            disabled={ownUser && role === 'ROLE_ADMIN' && selectedRoles.includes(role)}
          >
            {t(ROLE_I18N_KEYS[role])}
          </Checkbox>
        ))}
      </Checkbox.Group>
    </Modal>
  );
};

export default UserRolesModal;
