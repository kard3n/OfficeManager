import { message, Tabs, Typography } from 'antd';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ColumnsType } from 'antd/es/table';
import { type CrudHandlers, CrudTable } from '@/common/components/CrudTable';
import IconWithBackground from '@/common/components/IconWithBackground';
import {
  type ReportCategory,
  type ReportItem,
  type ReportIconKey,
  REPORT_ICONS,
} from '@/features/reporting/types';
import type {
  ReportCategoryCreateRequest,
  ReportCategoryUpdateRequest,
  ReportItemCreateRequest,
  ReportItemUpdateRequest,
} from '@/features/reporting/types';
import {
  fetchCategoriesList,
  fetchAllItems,
  createCategory,
  updateCategory,
  deleteCategory,
  createItem,
  updateItem,
  deleteItem,
} from '@/features/reporting/api';
import CategoryForm from './CategoryForm';
import ItemForm from './ItemForm';

const { Title } = Typography;

const ReportingConfigurationPage = () => {
  const { t } = useTranslation();
  const [messageApi, contextHolder] = message.useMessage();

  const [categories, setCategories] = useState<ReportCategory[]>([]);
  const [items, setItems] = useState<ReportItem[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [loadingItems, setLoadingItems] = useState(false);

  const loadCategories = useCallback(async () => {
    setLoadingCategories(true);
    try {
      const data = await fetchCategoriesList();
      setCategories(data);
    } finally {
      setLoadingCategories(false);
    }
  }, []);

  const loadItems = useCallback(async () => {
    setLoadingItems(true);
    try {
      const data = await fetchAllItems();
      setItems(data);
    } finally {
      setLoadingItems(false);
    }
  }, []);

  useEffect(() => {
    void loadCategories();
    void loadItems();
  }, [loadCategories, loadItems]);

  const categoryHandlers: CrudHandlers<ReportCategory> = {
    onCreate: async (values) => {
      const created = await createCategory(values as ReportCategoryCreateRequest);
      if (created) {
        setCategories((prev) => [...prev, created]);
        void messageApi.success(t('configuration.reporting.categories.createSuccess'));
      } else {
        void messageApi.error(t('configuration.reporting.categories.createFailed'));
      }
    },
    onUpdate: async (id, values) => {
      const updated = await updateCategory(id, values as ReportCategoryUpdateRequest);
      if (updated) {
        setCategories((prev) => prev.map((c) => (c.id === id ? updated : c)));
        void messageApi.success(t('configuration.reporting.categories.updateSuccess'));
      } else {
        void messageApi.error(t('configuration.reporting.categories.updateFailed'));
      }
    },
    onDelete: async (id) => {
      const ok = await deleteCategory(id);
      if (ok) {
        setCategories((prev) => prev.filter((c) => c.id !== id));
        void messageApi.success(t('configuration.reporting.categories.deleteSuccess'));
      } else {
        void messageApi.error(t('configuration.reporting.categories.deleteFailed'));
      }
    },
  };

  const itemHandlers: CrudHandlers<ReportItem> = {
    onCreate: async (values) => {
      const created = await createItem(values as ReportItemCreateRequest);
      if (created) {
        setItems((prev) => [...prev, created]);
        void messageApi.success(t('configuration.reporting.items.createSuccess'));
      } else {
        void messageApi.error(t('configuration.reporting.items.createFailed'));
      }
    },
    onUpdate: async (id, values) => {
      const updated = await updateItem(id, values as ReportItemUpdateRequest);
      if (updated) {
        setItems((prev) => prev.map((i) => (i.id === id ? updated : i)));
        void messageApi.success(t('configuration.reporting.items.updateSuccess'));
      } else {
        void messageApi.error(t('configuration.reporting.items.updateFailed'));
      }
    },
    onDelete: async (id) => {
      const ok = await deleteItem(id);
      if (ok) {
        setItems((prev) => prev.filter((i) => i.id !== id));
        void messageApi.success(t('configuration.reporting.items.deleteSuccess'));
      } else {
        void messageApi.error(t('configuration.reporting.items.deleteFailed'));
      }
    },
  };

  const categoryColumns: ColumnsType<ReportCategory> = [
    {
      title: t('configuration.reporting.icon'),
      dataIndex: 'icon',
      width: 60,
      render: (iconKey: string | null) => {
        if (!iconKey) return null;
        const iconConfig = REPORT_ICONS[iconKey as ReportIconKey];
        if (!iconConfig) return null;
        const Icon = iconConfig.component;
        return (
          <IconWithBackground
            icon={<Icon />}
            variant={iconConfig.variant}
            boxSize={32}
            iconSize={16}
          />
        );
      },
    },
    {
      title: t('configuration.reporting.displayName'),
      dataIndex: 'name',
    },
  ];

  const categoryMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);

  const itemColumns: ColumnsType<ReportItem> = [
    {
      title: t('configuration.reporting.category'),
      dataIndex: 'categoryId',
      width: 60,
      render: (categoryId: number) => {
        const cat = categoryMap.get(categoryId);
        const iconConfig = cat?.icon ? REPORT_ICONS[cat.icon as ReportIconKey] : undefined;
        if (!iconConfig) return null;
        const Icon = iconConfig.component;
        return (
          <IconWithBackground
            icon={<Icon />}
            variant={iconConfig.variant}
            boxSize={32}
            iconSize={16}
          />
        );
      },
    },
    {
      title: t('configuration.reporting.displayName'),
      dataIndex: 'name',
    },
    {
      title: t('configuration.reporting.category'),
      dataIndex: 'categoryId',
      render: (categoryId: number) => categoryMap.get(categoryId)?.name ?? '-',
    },
  ];

  return (
    <>
      {contextHolder}
      <Title level={1}>{t('configuration.reporting.title')}</Title>
      <Tabs
        defaultActiveKey="categories"
        items={[
          {
            key: 'categories',
            label: t('configuration.reporting.tabs.categories'),
            children: (
              <CrudTable
                data={categories}
                columns={categoryColumns}
                handlers={categoryHandlers}
                renderForm={(initialValues, onSubmit, formId) => (
                  <CategoryForm initialValues={initialValues} onSubmit={onSubmit} formId={formId} />
                )}
                modalTitles={{
                  create: t('configuration.reporting.categories.form.create'),
                  edit: t('configuration.reporting.categories.form.edit'),
                }}
                loading={loadingCategories}
                deleteConfirm={{
                  title: t('configuration.reporting.categories.deleteConfirm.title'),
                  description: (item) =>
                    t('configuration.reporting.categories.deleteConfirm.description', {
                      name: item?.name,
                    }),
                }}
              />
            ),
          },
          {
            key: 'items',
            label: t('configuration.reporting.tabs.items'),
            children: (
              <CrudTable
                data={items}
                columns={itemColumns}
                handlers={itemHandlers}
                renderForm={(initialValues, onSubmit, formId) => (
                  <ItemForm
                    initialValues={initialValues}
                    onSubmit={onSubmit}
                    formId={formId}
                    categories={categories}
                  />
                )}
                modalTitles={{
                  create: t('configuration.reporting.items.form.create'),
                  edit: t('configuration.reporting.items.form.edit'),
                }}
                loading={loadingItems}
                deleteConfirm={{
                  title: t('configuration.reporting.items.deleteConfirm.title'),
                  description: (item) =>
                    t('configuration.reporting.items.deleteConfirm.description', {
                      name: item?.name,
                    }),
                }}
              />
            ),
          },
        ]}
      />
    </>
  );
};

export default ReportingConfigurationPage;
