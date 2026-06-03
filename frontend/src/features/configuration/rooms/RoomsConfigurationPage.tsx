import { message, Typography } from 'antd';
const { Title } = Typography;
import { useTranslation } from 'react-i18next';
import { type CrudHandlers, CrudTable } from '@/common/components/CrudTable.tsx';
import {
  type RoomCreateDto,
  type Room,
  ROOM_TYPE_I18N_KEYS,
  type RoomType,
} from '@/features/rooms/types.ts';
import type { ColumnsType } from 'antd/es/table';
import RoomForm from '@/features/configuration/rooms/RoomForm.tsx';
import { useCallback, useEffect, useState } from 'react';
import { createRoom, deleteRoom, fetchRooms, updateRoom } from '@/features/rooms/api.ts';

/**
 * RoomsConfigurationPage
 *
 * Top-level page component that presents an editable table of all rooms that are in the system.
 *
 */
const RoomsConfigurationPage = () => {
  const { t } = useTranslation();
  const [messageApi, contextHolder] = message.useMessage();

  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(false);

  const loadRooms = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchRooms();
      setRooms(data);
    } catch {
      message.error(t('configuration.rooms.loadFailed'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void loadRooms();
  }, [loadRooms]);

  const columns: ColumnsType<Room> = [
    {
      title: t('rooms.name'),
      dataIndex: 'name',
    },
    {
      title: t('rooms.location'),
      dataIndex: 'location',
    },
    {
      title: t('rooms.capacity'),
      dataIndex: 'capacity',
    },
    {
      title: t('rooms.type'),
      dataIndex: 'type',
      render: (value: RoomType) => t(ROOM_TYPE_I18N_KEYS[value]),
    },
  ];

  const roomCrudHandlers: CrudHandlers<Room> = {
    onCreate: async (room: Partial<Room>) => {
      try {
        const created = await createRoom(room as RoomCreateDto);
        setRooms((prev) => [...prev, created]);
        messageApi.success(t('configuration.rooms.createSuccess'));
      } catch {
        messageApi.error(t('configuration.rooms.createFailed'));
      }
    },

    onUpdate: async (id: number, room: Partial<Room>) => {
      try {
        const updated = await updateRoom(id, room as RoomCreateDto);
        setRooms((prev) => prev.map((room) => (room.id === id ? updated : room)));
        messageApi.success(t('configuration.rooms.updateSuccess'));
      } catch {
        messageApi.error(t('configuration.rooms.updateFailed'));
      }
    },

    onDelete: async (id: number) => {
      try {
        await deleteRoom(id);
        setRooms((prev) => prev.filter((room) => room.id !== id));
        messageApi.success(t('configuration.rooms.deleteSuccess'));
      } catch {
        messageApi.error(t('configuration.rooms.deleteFailed'));
      }
    },
  };

  return (
    <>
      {contextHolder}
      <Title level={1}>{t('configuration.rooms.title')}</Title>
      <CrudTable
        data={rooms}
        columns={columns}
        handlers={roomCrudHandlers}
        renderForm={(initialValues, onSubmit, formId) => (
          <RoomForm initialValues={initialValues} onSubmit={onSubmit} formId={formId} />
        )}
        modalTitles={{
          create: t('configuration.rooms.form.create'),
          edit: t('configuration.rooms.form.edit'),
        }}
        loading={loading}
        deleteConfirm={{
          title: t('configuration.rooms.deleteConfirm.title'),
          description: (itemToDelete) =>
            t('configuration.rooms.deleteConfirm.description', { roomName: itemToDelete?.name }),
        }}
      />
    </>
  );
};

export default RoomsConfigurationPage;
