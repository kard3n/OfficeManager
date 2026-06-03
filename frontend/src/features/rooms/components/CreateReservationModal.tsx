import React, { useEffect } from 'react';
import { Alert, Button, Checkbox, DatePicker, Form, Input, Modal, Select, Typography } from 'antd';
import { useTranslation } from 'react-i18next';
import {
  type RoomReservationDraft,
  type Room,
  ROOM_TYPE_I18N_KEYS,
  type RoomReservation,
  type RoomReservationCreateDto,
} from '@/features/rooms/types.ts';
import {
  getDatePickerFormat,
  getDatePickerLocale,
  minutesToTime,
} from '@/common/utils/dateUtils.ts';
import styles from '@/features/rooms/Rooms.module.css';
import dayjs, { type Dayjs } from 'dayjs';
import {
  getFreeStartSlots,
  getFreeEndSlots,
  TIME_SLOT_LENGTH_MINUTES,
} from '@/features/rooms/util/timeSlots.ts';
import { useIsMobile } from '@/common/hooks/useIsMobile.tsx';

interface Props {
  open: boolean;
  onClose: () => void;
  rooms: Room[];
  initialDate: dayjs.Dayjs;
  draft: RoomReservationDraft | null;
  onRoomChange: (roomId: number) => void;
  onDateChange: (date: dayjs.Dayjs) => void;
  reservations: RoomReservation[];
  loading: boolean;
  onSubmit: (values: Partial<RoomReservation>) => void;
}

type ReservationFormValues = {
  roomId: number;
  date: Dayjs;
  isWholeDay: boolean;
  startTime?: number;
  endTime?: number;
  bookingReason?: string;
};

/**
 * CreateReservationModal
 *
 * Modal to create room reservations.
 * It only allows reserving rooms that are not already occupied by loading reservations on date and room change.
 *
 * Props:
 * - `open`: open state
 * - `onClose`: called when closing the modal
 * - `rooms`: list of all rooms that can be reserved for the select options
 * - `initialDate`: the initially selected date
 * - `draft`: RoomReservationDraft, a set of initial values for the modal. Used for onClickFreeCell handlers. May be null.
 * - `onRoomChange`: called when the selected room is changed. Used to fetch reservations.
 * - `onDateChange`: called when the selected date is changed. Used to fetch reservations.
 * - `reservations`: list of RoomReservations that are used to disable options to reserve already occupied rooms
 * - `loading`: loading state
 * - `onSubmit`: called when creating the reservation
 */
const CreateReservationModal: React.FC<Props> = ({
  open,
  onClose,
  rooms,
  initialDate,
  draft,
  onRoomChange,
  onDateChange,
  reservations,
  loading,
  onSubmit,
}) => {
  const { t, i18n } = useTranslation();
  const isMobile = useIsMobile();

  const [form] = Form.useForm();

  const { Text } = Typography;

  const roomString = (room: Room): string => {
    return `${room.name} (${t(ROOM_TYPE_I18N_KEYS[room.type])}, ${room.capacity} ${t(room.capacity === 1 ? 'rooms.createReservation.place' : 'rooms.createReservation.places')})`;
  };

  const roomId = Form.useWatch('roomId', form);
  const selectedRoom = rooms.find((room) => room.id === roomId);

  // rules for time / wholeDay inputs
  const onlyHourlyBookable = selectedRoom?.type === 'CONFERENCE';
  const onlyDailyBookable = selectedRoom?.type === 'OFFICE';
  const notBookable = selectedRoom?.type === 'OTHER';

  const hasAnyReservation = reservations.length > 0;
  const freeStartSlots = getFreeStartSlots(reservations);
  const noFreeStartSlots = freeStartSlots.length === 0;
  const alertMessage = noFreeStartSlots
    ? t('rooms.createReservation.noFreeStartSlot')
    : hasAnyReservation
      ? t('rooms.createReservation.wholeDayNotPossible')
      : null;

  const handleClose = () => {
    onClose();
    form.resetFields();
  };

  // set initial values if draft is set
  useEffect(() => {
    if (open) {
      if (draft) {
        form.setFieldsValue({
          date: draft.date,
          roomId: draft.roomId,
        });
        if (draft.startTime) {
          form.setFieldsValue({
            startTime: draft.startTime,
            endTime: draft.startTime + TIME_SLOT_LENGTH_MINUTES,
          });
        }
        if (draft.isWholeDay) {
          form.setFieldsValue({
            isWholeDay: draft.isWholeDay,
          });
        }
      } else {
        form.setFieldsValue({
          date: initialDate,
        });
      }
    }
  }, [open, initialDate, draft, form]);

  const handleFinish = async (values: ReservationFormValues) => {
    const dto: RoomReservationCreateDto = {
      roomId: values.roomId,
      date: values.date.format('YYYY-MM-DD'),
      isWholeDay: values.isWholeDay,
      startTime: values.isWholeDay ? undefined : minutesToTime(values.startTime!),
      endTime: values.isWholeDay ? undefined : minutesToTime(values.endTime!),
      bookingReason: values.bookingReason,
    };
    onSubmit(dto);
    form.resetFields();
    onClose();
  };

  return (
    <Modal
      title={t('rooms.createReservation.title')}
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
          form="roomReservationForm"
          disabled={noFreeStartSlots}
        >
          {t('rooms.createReservation.book')}
        </Button>,
      ]}
    >
      <div className={styles.createFormContent}>
        <Text type="secondary">{t('rooms.createReservation.subtitle')}</Text>
        <Form<ReservationFormValues>
          form={form}
          id="roomReservationForm"
          layout="vertical"
          onFinish={handleFinish}
        >
          <Form.Item
            name="roomId"
            label={t('rooms.createReservation.room')}
            rules={[
              {
                required: true,
                message: t('rooms.createReservation.roomRequired'),
              },
            ]}
          >
            <Select
              onChange={(value: number) => {
                onRoomChange(value);
                form.resetFields(['startTime', 'endTime', 'isWholeDay']);
              }}
              options={rooms.map((room) => ({
                label: roomString(room),
                value: room.id,
              }))}
            />
          </Form.Item>
          <div className={styles.createFormDateRow}>
            {/* invisible form item that updates when other items are changed */}
            <Form.Item shouldUpdate noStyle>
              {() => {
                const roomId = form.getFieldValue('roomId');
                return (
                  <Form.Item
                    name="date"
                    label={t('rooms.createReservation.date')}
                    rules={[
                      {
                        required: true,
                        message: t('rooms.createReservation.dateRequired'),
                      },
                    ]}
                    style={isMobile ? { flex: '0 0 100%' } : {}}
                  >
                    <DatePicker
                      onChange={(value: dayjs.Dayjs) => {
                        onDateChange(value);
                        form.resetFields(['startTime', 'endTime', 'isWholeDay']);
                      }}
                      allowClear={false}
                      disabled={!roomId}
                      picker="date"
                      locale={getDatePickerLocale(i18n.language)}
                      format={getDatePickerFormat(i18n.language)}
                    />
                  </Form.Item>
                );
              }}
            </Form.Item>
            <Form.Item shouldUpdate noStyle>
              {() => {
                const roomId = form.getFieldValue('roomId');
                const date = form.getFieldValue('date');
                const wholeDay = form.getFieldValue('isWholeDay');

                return (
                  <Form.Item
                    name="startTime"
                    label={t('rooms.createReservation.from')}
                    className={styles.timeSelect}
                  >
                    <Select
                      disabled={
                        !(roomId && date) ||
                        wholeDay ||
                        noFreeStartSlots ||
                        onlyDailyBookable ||
                        notBookable
                      }
                      options={freeStartSlots.map((slot) => ({
                        value: slot.key,
                        label: slot.date.format('LT'),
                      }))}
                    />
                  </Form.Item>
                );
              }}
            </Form.Item>
            <Form.Item shouldUpdate noStyle>
              {() => {
                const roomId = form.getFieldValue('roomId');
                const date = form.getFieldValue('date');
                const from = form.getFieldValue('startTime');
                const wholeDay = form.getFieldValue('isWholeDay');

                const freeEndSlots = getFreeEndSlots(from, reservations);

                return (
                  <Form.Item
                    name="endTime"
                    label={t('rooms.createReservation.until')}
                    className={styles.timeSelect}
                  >
                    <Select
                      disabled={
                        !(roomId && date && from) || wholeDay || onlyDailyBookable || notBookable
                      }
                      options={freeEndSlots.map((slot) => ({
                        value: slot.key,
                        label: slot.date.format('LT'),
                      }))}
                    />
                  </Form.Item>
                );
              }}
            </Form.Item>
            <Form.Item shouldUpdate noStyle>
              {() => {
                const roomId = form.getFieldValue('roomId');
                const date = form.getFieldValue('date');
                return (
                  <Form.Item
                    name="isWholeDay"
                    valuePropName="checked"
                    dependencies={['startTime', 'endTime']}
                    rules={[
                      ({ getFieldValue }) => ({
                        validator(_, value) {
                          const startTime = getFieldValue('startTime');
                          const endTime = getFieldValue('endTime');

                          if (value || (startTime !== undefined && endTime !== undefined)) {
                            return Promise.resolve();
                          }

                          return Promise.reject(
                            new Error(t('rooms.createReservation.timeValidationFailed')),
                          );
                        },
                      }),
                    ]}
                  >
                    <Checkbox
                      disabled={
                        !(roomId && date) || hasAnyReservation || onlyHourlyBookable || notBookable
                      }
                    >
                      {t('rooms.createReservation.wholeDay')}
                    </Checkbox>
                  </Form.Item>
                );
              }}
            </Form.Item>
          </div>
          {alertMessage && (
            <Alert className={styles.wholeDayNotPossibleAlert} type="info" message={alertMessage} />
          )}
          <Form.Item name="bookingReason" label={t('rooms.createReservation.reason')}>
            <Input placeholder={t('rooms.createReservation.reasonPlaceholder')}></Input>
          </Form.Item>
        </Form>
      </div>
    </Modal>
  );
};

export default CreateReservationModal;
