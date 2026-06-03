import React, { useId, useState } from 'react';
import type { ColumnsType, TableProps } from 'antd/es/table';
import { Button, Modal, Space, Table } from 'antd';
import { Pen, Plus, Trash } from 'lucide-react';
import styles from '@/common/components/CommonComponents.module.css';
import { useTranslation } from 'react-i18next';

export interface Entity {
  id: number;
}

export interface CrudHandlers<T> {
  onCreate?: (item: Partial<T>) => Promise<void>;
  onUpdate?: (id: number, item: Partial<T>) => Promise<void>;
  onDelete?: (id: number) => Promise<void>;
}

export interface CrudTableProps<T extends Entity> {
  data: T[];
  columns: ColumnsType<T>;
  handlers: CrudHandlers<T>;

  pagination?: TableProps<T>['pagination'];

  loading: boolean;
  canCreate?: boolean;
  canEdit?: boolean;
  canDelete?: boolean;

  renderForm: (
    initialValues: T | undefined,
    onSubmit: (values: Partial<T>) => void,
    formId: string,
  ) => React.ReactNode;

  modalTitles?: {
    create?: string;
    edit?: string;
  };

  deleteConfirm?: {
    title?: string;
    confirmText?: string;
    description?: (item: T) => React.ReactNode;
  };
}

/**
 * CrudTable
 *
 * A generic CRUD table component.
 * The data type must be compatible to Entity, which means, it has to have a numeric id.
 *
 * Props:
 * - `data`: List of data items to be displayed. The need to conform to Entity.
 * - `columns`: columns for the table just like a normal Table.
 * - `handlers`: set of CrudHandlers:
 *    - `onCreate`: called when creating a new entity
 *    - `onUpdate`: called when updating an entity
 *    - `onDelete`: called when deleting an entity
 * - `renderForm`: renders a form to edit/create entities with given initial values, onSubmit function and formId. The output should be the custom form.
 * - `canCreate`: (optional) enable/disable creating new entities (default = true)
 * - `canEdit`: (optional) enable/disable editing entities (default = true)
 * - `canDelete`: (optional) enable/disable deleting entities (default = true)
 * - `loading`: loading state
 * - `modalTitles`: (optional) custom titles for the edit/create-modal
 *    - `create`: (optional) custom title for the create-modal
 *    - `edit`: (optional) custom title for the edit-modal
 * - `pagination`: (optional) custom pagination (default = { pageSize: 10 })
 * - `deleteConfirm`: (optional) custom texts for the delete confirm dialog
 *    - `title`: (optional) custom title for the delete confirm dialog
 *    - `confirmText`: (optional) custom text for the delete button inside the delete confirm dialog
 *    - `description`: (optional) custom component that is displayed inside the delete confirm dialog. Contains the item to delete in the dialog for displaying custom properties of the entity for example.
 */
export function CrudTable<T extends Entity>({
  data,
  columns,
  handlers,
  renderForm,
  canCreate = true,
  canEdit = true,
  canDelete = true,
  loading,
  modalTitles,
  pagination = {
    pageSize: 10,
  },
  deleteConfirm,
}: CrudTableProps<T>) {
  const { t } = useTranslation();
  const [editingItem, setEditingItem] = useState<T | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<T | null>(null);
  const [deleting, setDeleting] = useState(false);
  const formId = useId();

  const actionColumn: ColumnsType<T>[number] = {
    render: (_, record) => (
      <Space>
        {canEdit && (
          <Button
            icon={<Pen size={18} />}
            type="link"
            onClick={() => {
              setEditingItem(record);
              setIsModalOpen(true);
            }}
          />
        )}

        {canDelete && (
          <Button
            icon={<Trash size={18} />}
            danger
            type="link"
            onClick={() => setItemToDelete(record)}
          />
        )}
      </Space>
    ),
    align: 'center',
    width: 105,
  };

  const handleCancel = () => {
    setIsModalOpen(false);
    setEditingItem(null);
    setItemToDelete(null);
    setDeleting(false);
  };

  const deleteItem = async () => {
    if (!itemToDelete) return;

    setDeleting(true);
    try {
      await handlers.onDelete?.(itemToDelete.id);
      setItemToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className={styles.crudTableContainer}>
      {canCreate && (
        <Button
          icon={<Plus />}
          type="primary"
          onClick={() => {
            setEditingItem(null);
            setIsModalOpen(true);
          }}
        >
          {t('common.create')}
        </Button>
      )}

      <Table
        className={styles.crudTable}
        rowKey="id"
        dataSource={data}
        columns={[...columns, actionColumn]}
        loading={loading}
        pagination={pagination}
        scroll={{ x: true }}
      />

      <Modal
        title={
          editingItem
            ? (modalTitles?.edit ?? t('common.edit'))
            : (modalTitles?.create ?? t('common.create'))
        }
        open={isModalOpen}
        onCancel={handleCancel}
        footer={[
          <Button key="cancel" onClick={handleCancel}>
            {t('common.cancel')}
          </Button>,
          <Button key="submit" form={formId} htmlType="submit" type="primary">
            {editingItem ? t('common.save') : t('common.create')}
          </Button>,
        ]}
      >
        {renderForm?.(
          editingItem ?? undefined,
          async (values) => {
            if (editingItem) {
              await handlers.onUpdate?.(editingItem.id, values);
            } else {
              await handlers.onCreate?.(values);
            }
            handleCancel();
          },
          formId,
        )}
      </Modal>

      <Modal
        open={!!itemToDelete}
        title={deleteConfirm?.title ?? t('common.delete')}
        onCancel={() => setItemToDelete(null)}
        onOk={deleteItem}
        okText={deleteConfirm?.confirmText ?? t('common.delete')}
        okButtonProps={{ danger: true }}
        confirmLoading={deleting}
      >
        {deleteConfirm?.description
          ? deleteConfirm.description(itemToDelete!)
          : t('common.deleteConfirm')}
      </Modal>
    </div>
  );
}
