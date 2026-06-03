import React, { useState, useMemo } from 'react';
import { Modal, Form, DatePicker, Button, message, Space } from 'antd';
import { useTranslation } from 'react-i18next';
import dayjs, { type Dayjs } from 'dayjs';
import logger from '@/common/logger';
import { toIsoDate, getDatePickerFormat, getDatePickerLocale } from '@/common/utils/dateUtils';
import { requestCoffeeSwitchRequest } from '@/features/coffee/api';
import type { CoffeeTaskDto } from '@/features/coffee/types';
import styles from '@/features/coffee/Coffee.module.css';

interface Props {
  open: boolean;
  onClose: () => void;
  currentUserId?: number;
  coffeeTasksData?: CoffeeTaskDto[];
  preselectedOwnDate?: string | null;
  preselectedSwapDate?: string | null;
  onSuccess?: () => void;
}

const CoffeeTaskSwitchModal: React.FC<Props> = ({
  open,
  onClose,
  currentUserId,
  coffeeTasksData = [],
  preselectedOwnDate = null,
  preselectedSwapDate = null,
  onSuccess,
}) => {
  const { t, i18n } = useTranslation();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  // Compute available dates for current user (days user has a task) as Set for fast lookup
  const myTaskDatesSet = useMemo(() => {
    if (!currentUserId) return new Set<string>();
    const dates = coffeeTasksData
      .filter((task) => Number(task.userId) === Number(currentUserId))
      .map((task) => toIsoDate(new Date(String(task.date))));
    return new Set(dates);
  }, [coffeeTasksData, currentUserId]);

  // Compute available swap dates (days user does NOT have a task) as Set
  const availableSwapDatesSet = useMemo(() => {
    if (!currentUserId) return new Set<string>();
    const allDates = coffeeTasksData
      .filter((task) => task.date)
      .map((task) => toIsoDate(new Date(String(task.date))));
    return new Set(allDates.filter((date) => !myTaskDatesSet.has(date)));
  }, [coffeeTasksData, currentUserId, myTaskDatesSet]);

  const handleOk = async () => {
    try {
      const values = (await form.validateFields()) as Record<string, unknown>;
      setLoading(true);

      const ownDate = (values['ownDateIso'] as Dayjs).format('YYYY-MM-DD');
      const swapDate = (values['swapDateIso'] as Dayjs).format('YYYY-MM-DD');

      const res = await requestCoffeeSwitchRequest(ownDate, swapDate);

      setLoading(false);

      if (res) {
        message.success(t('coffee.switchRequestSuccess'));
        form.resetFields();
        onClose();
        if (onSuccess) onSuccess();
      } else {
        message.error(t('coffee.switchRequestError'));
      }
    } catch (err) {
      logger.error('CoffeeTaskSwitchModal: handleOk failed', err);
      setLoading(false);
      message.error(t('coffee.switchRequestError'));
    }
  };

  // Reset form when modal opens with new preselections
  React.useEffect(() => {
    if (!open) return;
    const values: Record<string, unknown> = {};
    if (preselectedOwnDate) values['ownDateIso'] = dayjs(preselectedOwnDate);
    if (preselectedSwapDate) values['swapDateIso'] = dayjs(preselectedSwapDate);
    form.setFieldsValue(values);
  }, [open, preselectedOwnDate, preselectedSwapDate, form]);

  return (
    <Modal
      open={open}
      title={t('coffee.switchModal.title')}
      onCancel={onClose}
      footer={[
        <Button key="cancel" onClick={onClose}>
          {t('common.cancel')}
        </Button>,
        <Button key="submit" type="primary" loading={loading} onClick={handleOk}>
          {t('coffee.switchModal.requestButton')}
        </Button>,
      ]}
      maskClosable={false}
      destroyOnHidden={true}
    >
      <div className={styles.modalSubtitle}>
        <div className={styles.modalSubtitleText}>{t('coffee.switchModal.subtitle')}</div>
      </div>

      <Form form={form} layout="vertical">
        {/* Own date - days where user has a task */}
        <Form.Item
          name="ownDateIso"
          label={
            <Space>
              <span>{t('coffee.switchModal.myTaskDate')}</span>
            </Space>
          }
          rules={[
            {
              required: true,
              type: 'date',
              message: t('coffee.switchModal.myTaskDateRequired'),
            },
          ]}
        >
          <DatePicker
            style={{ width: '100%' }}
            format={getDatePickerFormat(i18n.language)}
            locale={getDatePickerLocale(i18n.language)}
            placeholder={t('coffee.switchModal.selectMyTaskDate')}
            disabledDate={(current) => {
              if (!current) return true;
              const dateStr = current.format('YYYY-MM-DD');
              return !myTaskDatesSet.has(dateStr);
            }}
          />
        </Form.Item>

        {/* Swap date - days where user does NOT have a task */}
        <Form.Item
          name="swapDateIso"
          label={
            <Space>
              <span>{t('coffee.switchModal.otherTaskDate')}</span>
            </Space>
          }
          rules={[
            {
              required: true,
              type: 'date',
              message: t('coffee.switchModal.otherTaskDateRequired'),
            },
          ]}
        >
          <DatePicker
            style={{ width: '100%' }}
            format={getDatePickerFormat(i18n.language)}
            locale={getDatePickerLocale(i18n.language)}
            placeholder={t('coffee.switchModal.selectOtherTaskDate')}
            disabledDate={(current) => {
              if (!current) return true;
              const dateStr = current.format('YYYY-MM-DD');
              return !availableSwapDatesSet.has(dateStr);
            }}
          />
        </Form.Item>

        {/* Info message */}
        <div className={styles.coffeeModalInfo}>{t('coffee.switchModal.info')}</div>
      </Form>
    </Modal>
  );
};

export default CoffeeTaskSwitchModal;
