import React, { useEffect } from 'react';
import { type Restaurant } from '@/features/lunch/types.ts';
import { useTranslation } from 'react-i18next';
import { Form, Input } from 'antd';
import RestaurantIconSelect from '@/features/configuration/restaurants/RestaurantIconSelect.tsx';

interface Props {
  initialValues?: Partial<Restaurant>;
  onSubmit: (values: Partial<Restaurant>) => void;
  formId: string;
}

/**
 * RestaurantForm
 *
 * Form component to edit and create restaurants.
 *
 * Props:
 * - `initialValues`: initial values for the form. Used when editing an existing restaurant.
 * - `onSubmit`: called when submitting the form
 * - `formId`: id of the form. Used for the generic button to trigger that exact form.
 */
const RestaurantForm: React.FC<Props> = ({ initialValues, onSubmit, formId }) => {
  const { t } = useTranslation();

  const [form] = Form.useForm();

  useEffect(() => {
    if (initialValues) {
      form.setFieldsValue(initialValues);
    } else {
      form.resetFields();
    }
  }, [initialValues, form]);

  const handleFinish = (values: Partial<Restaurant>) => {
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
        label={t('configuration.restaurants.restaurant.name')}
        rules={[{ required: true, message: t('configuration.restaurants.form.nameRequired') }]}
      >
        <Input />
      </Form.Item>

      <Form.Item
        name="category"
        label={t('configuration.restaurants.restaurant.category')}
        rules={[{ required: true, message: t('configuration.restaurants.form.categoryRequired') }]}
      >
        <Input />
      </Form.Item>

      <Form.Item
        name="icon"
        label={t('configuration.restaurants.restaurant.icon')}
        rules={[{ required: true, message: t('configuration.restaurants.form.iconRequired') }]}
      >
        <RestaurantIconSelect />
      </Form.Item>

      <Form.Item
        name="menuUrl"
        label={t('configuration.restaurants.restaurant.menuUrl')}
        rules={[
          {
            validator: (_, value) => {
              if (!value) return Promise.resolve();

              if (!(value.startsWith('http://') || value.startsWith('https://'))) {
                return Promise.reject(
                  new Error(t('configuration.restaurants.form.wrongUrlPrefix')),
                );
              }

              try {
                const url = new URL(value);
                if (url.protocol !== 'http:' && url.protocol !== 'https:') {
                  return Promise.reject(
                    new Error(t('configuration.restaurants.form.wrongUrlPrefix')),
                  );
                }
                return Promise.resolve();
              } catch {
                return Promise.reject(new Error(t('configuration.restaurants.form.invalidUrl')));
              }
            },
          },
        ]}
      >
        <Input placeholder={t('configuration.restaurants.form.menuUrlPlaceholder')} />
      </Form.Item>
    </Form>
  );
};

export default RestaurantForm;
