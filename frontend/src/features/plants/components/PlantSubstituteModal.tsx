import React, { useEffect, useMemo, useState } from 'react';
import { Modal, Form, Select, DatePicker, Button, message } from 'antd';
import { useTranslation } from 'react-i18next';
import dayjs, { type Dayjs } from 'dayjs';
import logger from '@/common/logger';
import {
  getOutgoingSubstitutionRequests,
  getPlantSubstitutionRequests,
  requestSubstitution,
} from '@/features/plants/api';
import { useUsers } from '@/common/hooks/useUsers';
import { formatUserDisplayName } from '@/common/utils/userUtils';
import { getDatePickerFormat, getDatePickerLocale } from '@/common/utils/dateUtils';
import type { Plant, PlantSubstitutionRequestDto } from '@/features/plants/types';
import styles from '@/features/plants/Plants.module.css';

interface Props {
  open: boolean;
  onClose: () => void;
  plant: Plant | null;
  onSuccess?: () => void;
}

const PlantSubstituteModal: React.FC<Props> = ({ open, onClose, plant, onSuccess }) => {
  const { t, i18n } = useTranslation();
  const { userMap } = useUsers();
  const [loading, setLoading] = useState(false);
  const [existingRequests, setExistingRequests] = useState<PlantSubstitutionRequestDto[]>([]);
  const [form] = Form.useForm();
  const selectedStartDate = Form.useWatch('startDate', form) as Dayjs | undefined;
  const selectedEndDate = Form.useWatch('endDate', form) as Dayjs | undefined;

  useEffect(() => {
    if (!open || !plant?.id) {
      setExistingRequests([]);
      return;
    }

    let mounted = true;
    (async () => {
      try {
        const [data, outgoing] = await Promise.all([
          getPlantSubstitutionRequests(),
          getOutgoingSubstitutionRequests(),
        ]);
        const allRequests = [...(data.requests ?? []), ...(data.substitutes ?? []), ...outgoing];
        if (mounted) {
          setExistingRequests(allRequests.filter((r) => Number(r.plantId) === Number(plant.id)));
        }
      } catch (err) {
        logger.error('PlantSubstituteModal: loading existing requests failed', err);
        if (mounted) {
          setExistingRequests([]);
        }
      }
    })();
    return () => {
      mounted = false;
    };
  }, [open, plant?.id]);

  const blockedRanges = useMemo(
    () =>
      existingRequests.map((req) => ({
        start: dayjs(req.startDate).startOf('day'),
        end: dayjs(req.endDate).startOf('day'),
      })),
    [existingRequests],
  );

  // No dates in the past can be selected
  const isPastDate = (date: Dayjs) => date.startOf('day').isBefore(dayjs().startOf('day'));

  // Dates that allready have a substitution are blocked
  const isInsideBlockedRange = (date: Dayjs) =>
    blockedRanges.some(
      (range) =>
        !date.startOf('day').isBefore(range.start, 'day') &&
        !date.startOf('day').isAfter(range.end, 'day'),
    );

  // Date ranges overlapping with an existing substitution are blocked
  const doesOverlapWithBlockedRange = (start: Dayjs, end: Dayjs) =>
    blockedRanges.some(
      (range) => !end.isBefore(range.start, 'day') && !start.isAfter(range.end, 'day'),
    );

  // Dates that can't be selected in start date picker
  const disabledStartDate = (current: Dayjs) => {
    const date = current.startOf('day');
    if (isPastDate(date)) return true;
    if (selectedEndDate && date.isAfter(selectedEndDate.startOf('day'), 'day')) return true;
    if (selectedEndDate) {
      return doesOverlapWithBlockedRange(date, selectedEndDate.startOf('day'));
    }
    return isInsideBlockedRange(date);
  };

  // dates that can't be select in end date picker
  const disabledEndDate = (current: Dayjs) => {
    const date = current.startOf('day');
    if (isPastDate(date)) return true;
    if (selectedStartDate && date.isBefore(selectedStartDate.startOf('day'), 'day')) return true;
    if (selectedStartDate) {
      return doesOverlapWithBlockedRange(selectedStartDate.startOf('day'), date);
    }
    return isInsideBlockedRange(date);
  };

  // validate that start date is before end date and that the selected range doesn't overlap with existing requests
  const validateDateRange = async () => {
    const startDate = form.getFieldValue('startDate') as Dayjs | undefined;
    const endDate = form.getFieldValue('endDate') as Dayjs | undefined;

    if (!startDate || !endDate) return;

    const start = startDate.startOf('day');
    const end = endDate.startOf('day');

    if (start.isAfter(end, 'day')) {
      throw new Error(t('plants.fields.endDateRequired'));
    }
    if (isPastDate(start) || isPastDate(end)) {
      throw new Error(t('plants.substituteError'));
    }
    if (doesOverlapWithBlockedRange(start, end)) {
      throw new Error(t('plants.substituteError'));
    }
  };

  // handle submit: validate form, send request, show message, reset form and close modal
  const handleOk = async () => {
    try {
      const values = (await form.validateFields()) as Record<string, unknown>;

      const body = {
        plantId: Number(plant?.id),
        substituteId: Number(values['substituteId']),
        startDate: (values['startDate'] as Dayjs).format('YYYY-MM-DD'),
        endDate: (values['endDate'] as Dayjs).format('YYYY-MM-DD'),
      };

      setLoading(true);
      const res = await requestSubstitution(body);
      setLoading(false);

      if (res) {
        message.success(t('plants.substituteSuccess'));
        form.resetFields();
        onClose();
        if (onSuccess) onSuccess();
      } else {
        message.error(t('plants.substituteError'));
      }
    } catch (err) {
      logger.error('PlantSubstituteModal: handleOk failed', err);
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      title={t('plants.substituteModal.title')}
      onCancel={onClose}
      footer={[
        <Button key="cancel" onClick={onClose}>
          {t('common.cancel')}
        </Button>,
        <Button key="submit" type="primary" loading={loading} onClick={handleOk}>
          {t('plants.substituteModal.setButton')}
        </Button>,
      ]}
      maskClosable={false}
      destroyOnHidden={true}
    >
      <div className={styles.modalSubtitle}>
        <div className={styles.modalSubtitleText}>
          {plant
            ? t('plants.substituteModal.subtitle', { plantName: plant.name })
            : t('plants.substituteModal.subtitle', { plantName: '' })}
        </div>
      </div>

      <Form form={form} layout="vertical">
        {/* Substitute selector */}
        <Form.Item
          name="substituteId"
          label={t('plants.substitute')}
          rules={[{ required: true, message: t('plants.fields.substituteRequired') }]}
        >
          <Select
            placeholder={t('plants.fields.substitutePlaceholder')}
            options={Object.values(userMap)
              .filter((u) => Number(u.id) !== Number(plant?.primaryCaretakerId)) // primary caretaker can't be substitute
              .map((u) => ({
                value: u.id,
                label: formatUserDisplayName(userMap, u.id),
              }))}
          />
        </Form.Item>

        {/* Date range */}
        <div className={styles.formFieldRow}>
          <div className={styles.formFieldFull}>
            <Form.Item
              name="startDate"
              label={t('plants.fields.startDate')}
              rules={[
                {
                  required: true,
                  type: 'date',
                  message: t('plants.fields.startDateRequired'),
                },
                {
                  validator: async () => validateDateRange(),
                },
              ]}
            >
              <DatePicker
                size="middle"
                style={{ width: '100%' }}
                format={getDatePickerFormat(i18n.language)}
                locale={getDatePickerLocale(i18n.language)}
                disabledDate={disabledStartDate}
              />
            </Form.Item>
          </div>
          <div className={styles.formFieldFull}>
            <Form.Item
              name="endDate"
              label={t('plants.fields.endDate')}
              rules={[
                {
                  required: true,
                  type: 'date',
                  message: t('plants.fields.endDateRequired'),
                },
                {
                  validator: async () => validateDateRange(),
                },
              ]}
            >
              <DatePicker
                size="middle"
                style={{ width: '100%' }}
                format={getDatePickerFormat(i18n.language)}
                locale={getDatePickerLocale(i18n.language)}
                disabledDate={disabledEndDate}
              />
            </Form.Item>
          </div>
        </div>
      </Form>
    </Modal>
  );
};

export default PlantSubstituteModal;
