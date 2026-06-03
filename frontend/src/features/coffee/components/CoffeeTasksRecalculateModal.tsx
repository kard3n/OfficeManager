import React, { useEffect, useState } from 'react';
import { Modal, Form, DatePicker, Button, message } from 'antd';
import { useTranslation } from 'react-i18next';
import dayjs, { type Dayjs } from 'dayjs';
import logger from '@/common/logger';
import { getDatePickerFormat, getDatePickerLocale } from '@/common/utils/dateUtils';
import { recalculateCoffeeTasks } from '@/features/coffee/api';
import styles from '@/features/coffee/Coffee.module.css';

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

const CoffeeTasksRecalculateModal: React.FC<Props> = ({ open, onClose, onSuccess }) => {
  const { t, i18n } = useTranslation();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const handleOk = async () => {
    try {
      const { startDate, endDate } = await form.validateFields();
      setLoading(true);

      const res = await recalculateCoffeeTasks(startDate, endDate);

      setLoading(false);

      if (res) {
        message.success(t('coffee.recalculateSuccess'));
        form.resetFields();
        onClose();
        if (onSuccess) onSuccess();
      } else {
        message.error(t('coffee.recalculateError'));
      }
    } catch (err) {
      logger.error('CoffeeTasksRecalculateModal: handleOk failed', err);
      setLoading(false);
      message.error(t('coffee.recalculateError'));
    }
  };

  const onCancel = () => {
    onClose();
    form.resetFields();
  };

  const startDate = Form.useWatch('startDate', form);
  const endDate = Form.useWatch('endDate', form);

  useEffect(() => {
    if (!startDate || !endDate) return;

    if (startDate.isAfter(endDate, 'day')) {
      form.setFieldValue('endDate', startDate);
    }
  }, [startDate, endDate, form]);

  return (
    <Modal
      open={open}
      title={t('coffee.recalculateModal.title')}
      onCancel={onCancel}
      footer={[
        <Button key="cancel" onClick={onCancel}>
          {t('common.cancel')}
        </Button>,
        <Button key="submit" type="primary" loading={loading} onClick={handleOk}>
          {t('coffee.recalculateModal.recalculateButton')}
        </Button>,
      ]}
      maskClosable={false}
      destroyOnHidden={true}
    >
      <div className={styles.modalSubtitle}>
        <div className={styles.modalSubtitleText}>{t('coffee.recalculateModal.subtitle')}</div>
      </div>

      <Form
        form={form}
        layout="vertical"
        initialValues={{
          startDate: dayjs().startOf('day'),
          endDate: dayjs().startOf('day').add(4, 'weeks'),
        }}
      >
        {/* Start date */}
        <Form.Item
          name="startDate"
          label={t('coffee.recalculateModal.startDate')}
          rules={[
            {
              required: true,
              type: 'date',
              message: t('coffee.recalculateModal.startDateRequired'),
            },
          ]}
        >
          <DatePicker
            style={{ width: '100%' }}
            format={getDatePickerFormat(i18n.language)}
            locale={getDatePickerLocale(i18n.language)}
            disabledDate={(current) => current && current < dayjs().startOf('day')}
            allowClear={false}
          />
        </Form.Item>

        {/* End date */}
        <Form.Item shouldUpdate noStyle>
          {() => {
            const startDate = form.getFieldValue('startDate') as Dayjs;

            return (
              <Form.Item
                name="endDate"
                label={t('coffee.recalculateModal.endDate')}
                rules={[
                  {
                    required: true,
                    type: 'date',
                    message: t('coffee.recalculateModal.endDateRequired'),
                  },
                ]}
              >
                <DatePicker
                  style={{ width: '100%' }}
                  format={getDatePickerFormat(i18n.language)}
                  locale={getDatePickerLocale(i18n.language)}
                  disabledDate={(current) =>
                    current &&
                    (current < dayjs().startOf('day') || (startDate && current < startDate))
                  }
                  allowClear={false}
                />
              </Form.Item>
            );
          }}
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default CoffeeTasksRecalculateModal;
