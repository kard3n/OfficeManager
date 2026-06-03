import React, { useState, useEffect } from 'react';
import {
  Modal,
  Form,
  Input,
  InputNumber,
  message,
  Typography,
  DatePicker,
  Select,
  Button,
} from 'antd';
import { useTranslation } from 'react-i18next';
import logger from '@/common/logger';
import { createPlant, updatePlant, deletePlant } from '@/features/plants/api';
import type { Plant } from '@/features/plants/types';
import dayjs from 'dayjs';
import type { Dayjs } from 'dayjs';
import { getDatePickerFormat, getDatePickerLocale } from '@/common/utils/dateUtils';
import { useUsers } from '@/common/hooks/useUsers';
import ConfirmDelete from '@/features/plants/components/ConfirmDelete';
import { formatUserDisplayName } from '@/common/utils/userUtils';
import styles from '@/features/plants/Plants.module.css';

interface Props {
  open: boolean;
  onClose: () => void;
  onCreated?: () => void;
  onDeleted?: () => void;
  plantToEdit?: Plant | null;
}

const PlantCreateEditModal: React.FC<Props> = ({
  open,
  onClose,
  onCreated,
  onDeleted,
  plantToEdit,
}) => {
  const { t, i18n } = useTranslation();
  const { userMap } = useUsers();
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const [form] = Form.useForm();
  const { Text } = Typography;

  // Handle form submission
  const handleOk = async () => {
    try {
      const values = (await form.validateFields()) as Record<string, unknown>;
      const body: Record<string, unknown> = {
        plantID: plantToEdit?.id ? Number(plantToEdit.id) : undefined,
        name: (values['name'] as string) ?? undefined,
        location: (values['location'] as string) ?? undefined,
        primaryCaretakerId: values['primaryCaretakerId']
          ? Number(values['primaryCaretakerId'])
          : undefined,
        wateringIntervalDays: values['wateringIntervalDays']
          ? values['wateringIntervalDays']
          : undefined,
        fertilizationIntervalDays: values['fertilizationIntervalDays']
          ? values['fertilizationIntervalDays']
          : undefined,
        lastWatered: values['lastWatered']
          ? (values['lastWatered'] as Dayjs).format('YYYY-MM-DD')
          : undefined,
        lastFertilized: values['lastFertilized']
          ? (values['lastFertilized'] as Dayjs).format('YYYY-MM-DD')
          : undefined,
      };

      setLoading(true);
      const res = plantToEdit ? await updatePlant(body) : await createPlant(body);
      setLoading(false);

      if (res) {
        message.success(plantToEdit ? t('plants.updateSuccess') : t('plants.createSuccess'));
        form.resetFields();
        onClose();
        if (onCreated) onCreated();
      } else {
        message.error(plantToEdit ? t('plants.updateError') : t('plants.createError'));
      }
    } catch (err) {
      logger.error('PlantCreateEditModal: handleOk failed', err);
    }
  };

  // Prefill caretaker when editing
  useEffect(() => {
    if (!open || !plantToEdit || plantToEdit.primaryCaretakerId == null) return;
    form.setFieldsValue({
      primaryCaretakerId: plantToEdit.primaryCaretakerId,
    });
  }, [open, plantToEdit, form]);

  // Prefill form when editing
  useEffect(() => {
    if (!open) return;
    if (plantToEdit) {
      const p = plantToEdit;
      form.setFieldsValue({
        name: p.name,
        location: p.location,
        primaryCaretakerId: p.primaryCaretakerId ?? undefined,
        lastWatered: p.lastWatered ? dayjs(p.lastWatered) : undefined,
        lastFertilized: p.lastFertilized ? dayjs(p.lastFertilized) : undefined,
        wateringIntervalDays: p.wateringIntervalDays ?? undefined,
        fertilizationIntervalDays: p.fertilizationIntervalDays ?? undefined,
      });
    } else {
      form.resetFields();
    }
  }, [open, plantToEdit, form]);

  return (
    <>
      <Modal
        open={open}
        title={plantToEdit ? t('plants.addModal.editTitle') : t('plants.addModal.title')}
        onCancel={onClose}
        footer={[
          <Button key="cancel" onClick={onClose}>
            {t('common.cancel')}
          </Button>,
          plantToEdit ? (
            <Button
              key="delete"
              danger
              loading={deleting}
              onClick={() => setShowDeleteConfirm(true)}
            >
              {t('common.delete')}
            </Button>
          ) : null,
          <Button key="save" type="primary" loading={loading} onClick={handleOk}>
            {plantToEdit ? t('common.save') : t('common.create')}
          </Button>,
        ].filter(Boolean)}
        maskClosable={false}
        destroyOnHidden={true}
      >
        <div style={{ marginBottom: 8 }}>
          <Text type="secondary">
            {plantToEdit ? t('plants.addModal.editSubtitle') : t('plants.addModal.subtitle')}
          </Text>
        </div>

        <Form form={form} layout="vertical">
          {/* Plant name field */}
          <Form.Item
            name="name"
            label={t('plants.fields.name')}
            rules={[{ required: true, type: 'string', message: t('plants.fields.nameRequired') }]}
          >
            <Input placeholder={t('plants.fields.namePlaceholder')} />
          </Form.Item>

          {/* Plant location field */}
          <Form.Item
            name="location"
            label={t('plants.fields.location')}
            rules={[
              { required: true, type: 'string', message: t('plants.fields.locationRequired') },
            ]}
          >
            <Input placeholder={t('plants.fields.locationPlaceholder')} />
          </Form.Item>

          {/* Caretaker selection field - Select dropdown */}
          <Form.Item
            name="primaryCaretakerId"
            label={t('plants.fields.caretaker')}
            rules={[{ required: true, message: t('plants.fields.caretakerRequired') }]}
          >
            <Select
              placeholder={t('plants.fields.caretakerPlaceholder')}
              options={Object.values(userMap).map((u) => ({
                value: u.id,
                label: formatUserDisplayName(userMap, u.id),
              }))}
            />
          </Form.Item>

          <div className={styles.formFieldRow}>
            <div className={styles.formFieldFull}>
              <Form.Item
                name="lastWatered"
                label={t('plants.fields.lastWatered')}
                rules={[
                  { required: true, type: 'date', message: t('plants.fields.lastWateredRequired') },
                ]}
              >
                <DatePicker
                  size="middle"
                  style={{ width: '100%' }}
                  format={getDatePickerFormat(i18n.language)}
                  locale={getDatePickerLocale(i18n.language)}
                />
              </Form.Item>
            </div>
            <div className={styles.formFieldFixed}>
              <Form.Item
                name="wateringIntervalDays"
                label={t('plants.fields.wateringInterval')}
                rules={[
                  {
                    required: true,
                    type: 'number',
                    min: 0,
                    message: t('plants.fields.wateringIntervalRequired'),
                  },
                ]}
              >
                <InputNumber style={{ width: '100%' }} placeholder="7" />
              </Form.Item>
            </div>
          </div>

          <div className={styles.formFieldRow}>
            <div className={styles.formFieldFull}>
              <Form.Item
                name="lastFertilized"
                label={t('plants.fields.lastFertilized')}
                rules={[
                  {
                    required: true,
                    type: 'date',
                    message: t('plants.fields.lastFertilizedRequired'),
                  },
                ]}
              >
                <DatePicker
                  size="middle"
                  style={{ width: '100%' }}
                  format={getDatePickerFormat(i18n.language)}
                  locale={getDatePickerLocale(i18n.language)}
                />
              </Form.Item>
            </div>
            <div className={styles.formFieldFixed}>
              <Form.Item
                name="fertilizationIntervalDays"
                label={t('plants.fields.fertilizeInterval')}
                rules={[
                  {
                    required: true,
                    type: 'number',
                    min: 0,
                    message: t('plants.fields.fertilizeIntervalRequired'),
                  },
                ]}
              >
                <InputNumber style={{ width: '100%' }} placeholder="28" />
              </Form.Item>
            </div>
          </div>
        </Form>
      </Modal>

      {/* Modal for confirming deletion of a plant */}
      <ConfirmDelete
        open={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        loading={deleting}
        onOk={async () => {
          if (!plantToEdit || !plantToEdit.id) return;
          setDeleting(true);
          try {
            const res = await deletePlant(plantToEdit.id);
            setDeleting(false);
            setShowDeleteConfirm(false);
            if (res) {
              message.success(t('plants.deleteSuccess'));
              onClose();
              if (onDeleted) onDeleted();
              if (onCreated) onCreated();
            } else {
              message.error(t('plants.deleteError'));
            }
          } catch (e) {
            logger.error('PlantCreateEditModal: deletePlant failed', e);
            setDeleting(false);
            message.error(t('plants.deleteError'));
          }
        }}
      />
    </>
  );
};

export default PlantCreateEditModal;
