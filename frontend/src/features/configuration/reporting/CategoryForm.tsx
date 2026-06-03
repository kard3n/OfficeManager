import React, { useEffect } from 'react';
import { Form, Input } from 'antd';
import { useTranslation } from 'react-i18next';
import type { ReportCategory } from '@/features/reporting/types';
import ReportIconSelect from './ReportIconSelect';

interface Props {
  initialValues?: Partial<ReportCategory>;
  onSubmit: (values: Partial<ReportCategory>) => void;
  formId: string;
}

const CategoryForm: React.FC<Props> = ({ initialValues, onSubmit, formId }) => {
  const { t } = useTranslation();
  const [form] = Form.useForm();

  useEffect(() => {
    if (initialValues) {
      form.setFieldsValue(initialValues);
    } else {
      form.resetFields();
    }
  }, [initialValues, form]);

  const handleFinish = (values: Partial<ReportCategory>) => {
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

      <Form.Item name="icon" label={t('configuration.reporting.icon')}>
        <ReportIconSelect />
      </Form.Item>
    </Form>
  );
};

export default CategoryForm;
