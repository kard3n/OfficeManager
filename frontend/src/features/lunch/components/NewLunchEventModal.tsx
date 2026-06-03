import React from 'react';
import type { LunchEventFormValues, Restaurant } from '@/features/lunch/types.ts';
import { Button, Checkbox, DatePicker, Form, Input, Modal, Typography } from 'antd';
import { useTranslation } from 'react-i18next';
import {
  getDatePickerFormat,
  getDatePickerFormatWithTime,
  getDatePickerLocale,
} from '@/common/utils/dateUtils.ts';
import styles from '@/features/lunch/Lunch.module.css';
import dayjs, { type Dayjs } from 'dayjs';
import RestaurantCheckbox from '@/features/lunch/components/RestaurantCheckbox.tsx';

interface Props {
  open: boolean;
  onClose: () => void;
  restaurants: Restaurant[];
  loading: boolean;
  onSubmit: (values: LunchEventFormValues) => Promise<void>;
}

/**
 * NewLunchEventModal
 *
 * Modal to set up a new lunch event.
 * The date select only allows present or future values.
 * The voting deadline select only allows values from today until the lunch event date (or order deadline, if set).
 * The order deadline select only allows values from today (or voting deadline, if set) until the lunch event date.
 * Should only be accessible for admins or lunch responsible persons.
 *
 * Props:
 * - `open` the open state of the modal.
 * - `onClose` called when closing the dialog without executing the action.
 * - `restaurants` list of all available restaurants. Used to provide the list from which the creator can select restaurants available in the poll.
 * - `onSubmit` called when creating the lunch event.
 */
const NewLunchEventModal: React.FC<Props> = ({ open, onClose, restaurants, loading, onSubmit }) => {
  const { t, i18n } = useTranslation();
  const { Text } = Typography;

  const [form] = Form.useForm();

  const handleFinish = async (values: LunchEventFormValues) => {
    await onSubmit(values);
    handleClose();
  };

  const handleClose = () => {
    onClose();
    form.resetFields();
  };

  return (
    <Modal
      title={t('lunch.newLunchEvent.title')}
      open={open}
      onCancel={handleClose}
      loading={loading}
      footer={[
        <Button key="cancel" onClick={handleClose}>
          {t('common.cancel')}
        </Button>,
        <Button
          key="submit"
          type="primary"
          htmlType="submit"
          form="createLunchEventForm"
          loading={loading}
        >
          {t('lunch.newLunchEvent.create')}
        </Button>,
      ]}
    >
      <div className={styles.createFormContent}>
        <Text type="secondary">{t('lunch.newLunchEvent.subtitle')}</Text>
        <Form<LunchEventFormValues>
          form={form}
          id="createLunchEventForm"
          layout="vertical"
          onFinish={handleFinish}
        >
          <Form.Item
            name="date"
            label={t('lunch.newLunchEvent.date')}
            rules={[
              {
                required: true,
                message: t('lunch.newLunchEvent.dateRequired'),
              },
            ]}
          >
            <DatePicker
              picker="date"
              locale={getDatePickerLocale(i18n.language)}
              format={getDatePickerFormat(i18n.language)}
              disabledDate={(current) => current && current < dayjs().startOf('day')}
              onChange={() => form.resetFields(['votingDeadline', 'orderDeadline'])}
            />
          </Form.Item>
          <Form.Item
            shouldUpdate={(prev, curr) =>
              prev.date !== curr.date || prev.orderDeadline !== curr.orderDeadline
            }
            noStyle
          >
            {() => {
              const date = form.getFieldValue('date') as Dayjs;
              const orderDeadline = form.getFieldValue('orderDeadline') as Dayjs;

              return (
                <Form.Item
                  name="votingDeadline"
                  label={t('lunch.newLunchEvent.votingDeadline')}
                  rules={[
                    {
                      required: true,
                      message: t('lunch.newLunchEvent.votingDeadlineRequired'),
                    },
                  ]}
                >
                  <DatePicker
                    disabled={!date}
                    locale={getDatePickerLocale(i18n.language)}
                    format={getDatePickerFormatWithTime(i18n.language)}
                    showTime={{ defaultOpenValue: dayjs('00:00', 'HH:mm') }}
                    minuteStep={5}
                    disabledDate={(current) => {
                      if (!current) return false;

                      const today = dayjs().startOf('day');
                      const maxDate = orderDeadline
                        ? orderDeadline.endOf('day')
                        : date.endOf('day');

                      return current < today || current > maxDate;
                    }}
                    disabledTime={(current) => {
                      if (!orderDeadline || !current) return {};

                      if (!current.isSame(orderDeadline, 'day')) return {};

                      return {
                        disabledHours: () =>
                          Array.from({ length: 24 }, (_, i) => i).filter(
                            (hour) => hour > orderDeadline.hour(),
                          ),
                        disabledMinutes: (selectedHour) =>
                          selectedHour === orderDeadline.hour()
                            ? Array.from({ length: 60 }, (_, i) => i).filter(
                                (minute) => minute > orderDeadline.minute(),
                              )
                            : [],
                      };
                    }}
                    showNow={false}
                  />
                </Form.Item>
              );
            }}
          </Form.Item>
          <Form.Item
            shouldUpdate={(prev, curr) =>
              prev.date !== curr.date || prev.votingDeadline !== curr.votingDeadline
            }
            noStyle
          >
            {() => {
              const date = form.getFieldValue('date') as Dayjs;
              const votingDeadline = form.getFieldValue('votingDeadline') as Dayjs;
              return (
                <Form.Item
                  name="orderDeadline"
                  label={t('lunch.newLunchEvent.orderDeadline')}
                  rules={[
                    {
                      required: true,
                      message: t('lunch.newLunchEvent.orderDeadlineRequired'),
                    },
                  ]}
                >
                  <DatePicker
                    disabled={!date}
                    locale={getDatePickerLocale(i18n.language)}
                    format={getDatePickerFormatWithTime(i18n.language)}
                    showTime={{ defaultOpenValue: dayjs('00:00', 'HH:mm') }}
                    minuteStep={5}
                    disabledDate={(current) => {
                      if (!current) return false;
                      const minDate = votingDeadline
                        ? votingDeadline.startOf('day')
                        : dayjs().startOf('day');
                      return current < minDate || current > date.endOf('day');
                    }}
                    disabledTime={(current) => {
                      if (!votingDeadline || !current) return {};

                      if (!current.isSame(votingDeadline, 'day')) return {};

                      return {
                        disabledHours: () =>
                          Array.from({ length: 24 }, (_, i) => i).filter(
                            (hour) => hour < votingDeadline.hour(),
                          ),
                        disabledMinutes: (selectedHour) =>
                          selectedHour === votingDeadline.hour()
                            ? Array.from({ length: 60 }, (_, i) => i).filter(
                                (minute) => minute < votingDeadline.minute(),
                              )
                            : [],
                      };
                    }}
                    showNow={false}
                  />
                </Form.Item>
              );
            }}
          </Form.Item>
          <Form.Item
            name="restaurantIds"
            label={t('lunch.newLunchEvent.restaurants')}
            rules={[{ required: true, message: t('lunch.newLunchEvent.restaurantsRequired') }]}
            initialValue={restaurants.map((r) => r.id)}
          >
            {restaurants.length === 0 && (
              <Input
                readOnly
                style={{ pointerEvents: 'none' }}
                prefix={t('lunch.newLunchEvent.noRestaurantsAvailable')}
              />
            )}
            {restaurants.length !== 0 && (
              <Checkbox.Group className={styles.restaurantCheckboxGroup}>
                {restaurants.map((restaurant) => (
                  <RestaurantCheckbox key={restaurant.id} restaurant={restaurant} />
                ))}
              </Checkbox.Group>
            )}
          </Form.Item>
          <Form.Item
            name="notice"
            label={t('lunch.newLunchEvent.notice')}
            extra={t('lunch.newLunchEvent.noticeExtra')}
          >
            <Input />
          </Form.Item>
        </Form>
      </div>
    </Modal>
  );
};

export default NewLunchEventModal;
