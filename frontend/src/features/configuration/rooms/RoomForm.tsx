import { type Room, ROOM_TYPE_I18N_KEYS, type RoomType } from '@/features/rooms/types.ts';
import { Form, Input, InputNumber, Select } from 'antd';
import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

interface RoomFormProps {
  initialValues?: Partial<Room>;
  onSubmit: (values: Partial<Room>) => void;
  formId: string;
}

/**
 * RoomForm
 *
 * Form component to edit and create rooms.
 *
 * Props:
 * - `initialValues`: initial values for the form. Used when editing an existing room.
 * - `onSubmit`: called when submitting the form
 * - `formId`: id of the form. Used for the generic button to trigger that exact form.
 */
const RoomForm: React.FC<RoomFormProps> = ({ initialValues, onSubmit, formId }) => {
  const { t } = useTranslation();

  const [form] = Form.useForm();

  useEffect(() => {
    if (initialValues) {
      form.setFieldsValue(initialValues);
    } else {
      form.resetFields();
    }
  }, [initialValues, form]);

  const handleFinish = (values: Partial<Room>) => {
    onSubmit(values);
    form.resetFields();
  };

  return (
    <Form
      id={formId}
      form={form}
      layout="vertical"
      initialValues={initialValues}
      onFinish={handleFinish}
    >
      <Form.Item
        name="name"
        label={t('rooms.name')}
        rules={[{ required: true, message: t('configuration.rooms.form.nameRequired') }]}
      >
        <Input />
      </Form.Item>

      <Form.Item
        name="location"
        label={t('rooms.location')}
        rules={[{ required: true, message: t('configuration.rooms.form.locationRequired') }]}
      >
        <Input />
      </Form.Item>

      <Form.Item name="capacity" label={t('rooms.capacity')}>
        <InputNumber style={{ width: '100%' }} />
      </Form.Item>

      <Form.Item
        name="type"
        label={t('rooms.type')}
        rules={[{ required: true, message: t('configuration.rooms.form.typeRequired') }]}
      >
        <Select>
          {(Object.keys(ROOM_TYPE_I18N_KEYS) as RoomType[]).map((type) => (
            <Select.Option key={type} value={type}>
              {t(ROOM_TYPE_I18N_KEYS[type])}
            </Select.Option>
          ))}
        </Select>
      </Form.Item>
    </Form>
  );
};

export default RoomForm;
