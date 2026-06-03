import React, { useEffect } from 'react';
import { Form, Input, Select } from 'antd';
import { useTranslation } from 'react-i18next';
import type { ReportCategory, ReportItem } from '@/features/reporting/types';
interface Props {
  initialValues?: Partial<ReportItem>;
  onSubmit: (values: Partial<ReportItem>) => void;
  formId: string;
  categories: ReportCategory[];
}

const ItemForm: React.FC<Props> = ({ initialValues, onSubmit, formId, categories }) => {
  const { t } = useTranslation();
  const [form] = Form.useForm();

  useEffect(() => {
    if (initialValues) {
      form.setFieldsValue(initialValues);
    } else {
      form.resetFields();
    }
  }, [initialValues, form]);

  const handleFinish = (values: Partial<ReportItem>) => {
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
        label={t('configuration.reporting.displayName')}
        rules={[{ required: true, message: t('configuration.reporting.displayNameRequired') }]}
      >
        <Input />
      </Form.Item>

      <Form.Item
        name="categoryId"
        label={t('configuration.reporting.category')}
        rules={[{ required: true, message: t('configuration.reporting.categoryRequired') }]}
      >
        <Select>
          {categories.map((cat) => (
            <Select.Option key={cat.id} value={cat.id}>
              {cat.name}
            </Select.Option>
          ))}
        </Select>
      </Form.Item>
    </Form>
  );
};

export default ItemForm;
