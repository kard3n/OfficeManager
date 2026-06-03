import React, { useCallback, useEffect, useState } from 'react';
import { Avatar, Button, Flex, message, Switch, Table, Typography } from 'antd';
import {
  addRoleToUser,
  fetchAllUsersAdmin,
  removeRoleFromUser,
  updateCoffeeDrinkerStatus,
} from '@/common/api/users.ts';
import { ROLE_I18N_KEYS, type User, type UserRole } from '@/common/types/types.ts';
import { useTranslation } from 'react-i18next';
import type { ColumnsType } from 'antd/es/table';
import { Pen } from 'lucide-react';
import UserRolesModal from '@/features/usermanagement/components/UserRolesModal.tsx';
import { useAuth } from '@/auth/useAuth.tsx';

/**
 * UserManagementPage
 *
 * Top-level page for managing user roles and coffee drinker status.
 * Should only be accessible to admins.
 */
const UserManagementPage: React.FC = () => {
  const [messageApi, contextHolder] = message.useMessage();
  const { t } = useTranslation();
  const { user } = useAuth();
  const { Title } = Typography;

  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [rolesModalOpen, setRolesModalOpen] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchAllUsersAdmin();
      setUsers(data);
    } catch {
      messageApi.error(t('userManagement.loadFailed'));
    } finally {
      setLoading(false);
    }
  }, [t, messageApi]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const handleCoffeeChange = async (user: User, checked: boolean) => {
    try {
      if (user && user.id != null) {
        const updated = await updateCoffeeDrinkerStatus(user.id, checked);
        setUsers((prev) => prev.map((u) => (u.id === user.id ? updated : u)));
      }
    } catch {
      messageApi.error(t('userManagement.updateCoffeeFailed'));
    }
  };

  const handleRolesChange = async (
    userId: number,
    rolesToAdd: UserRole[],
    rolesToRemove: UserRole[],
  ) => {
    try {
      for (const role of rolesToAdd) {
        await addRoleToUser(userId, role);
      }
      for (const role of rolesToRemove) {
        await removeRoleFromUser(userId, role);
      }
    } catch {
      messageApi.error(t('userManagement.updateRolesFailed'));
    } finally {
      await loadUsers();
    }
  };

  const columns: ColumnsType<User> = [
    {
      title: t('userManagement.profilePicture'),
      dataIndex: 'picture',
      render: (_, user) => <Avatar src={user.picture} />,
    },
    {
      title: t('userManagement.username'),
      dataIndex: 'username',
      defaultSortOrder: 'ascend',
      sorter: (a, b) => (a.username ?? '').localeCompare(b.username ?? ''),
    },
    {
      title: t('userManagement.preferredUsername'),
      dataIndex: 'preferredUsername',
    },
    {
      title: t('userManagement.drinksCoffee'),
      dataIndex: 'drinksCoffee',
      render: (_, user) => (
        <Switch
          key={user.id}
          checked={user.drinksCoffee}
          onChange={(checked) => handleCoffeeChange(user, checked)}
        />
      ),
    },
    {
      title: t('userManagement.roles'),
      dataIndex: 'roles',
      render: (_, user) => (
        <Flex dir="row" align="center" justify="space-between">
          {user.roles?.length
            ? user.roles.map((role) => t(ROLE_I18N_KEYS[role])).join(', ')
            : t('userManagement.noRoles')}
          <Button
            type="link"
            icon={<Pen size={18} />}
            onClick={() => {
              setSelectedUser(user);
              setRolesModalOpen(true);
            }}
          />
        </Flex>
      ),
    },
  ];

  return (
    <>
      {contextHolder}
      <UserRolesModal
        open={rolesModalOpen}
        user={selectedUser}
        ownUser={(user && selectedUser && selectedUser.id === user.id) ?? false}
        handleCancel={() => {
          setRolesModalOpen(false);
          setSelectedUser(null);
        }}
        handleSave={(userId, rolesToAdd, rolesToRemove) => {
          setRolesModalOpen(false);
          setSelectedUser(null);
          void handleRolesChange(userId, rolesToAdd, rolesToRemove);
        }}
        loading={loading}
      />
      <Title level={1}>{t('userManagement.title')}</Title>
      <Table<User> rowKey="id" columns={columns} dataSource={users} showSorterTooltip={true} />
    </>
  );
};

export default UserManagementPage;
