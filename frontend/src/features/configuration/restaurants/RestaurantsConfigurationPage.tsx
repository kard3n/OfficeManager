import React, { useCallback, useEffect, useState } from 'react';
import { message, Typography } from 'antd';
import { useTranslation } from 'react-i18next';
import {
  type Restaurant,
  RESTAURANT_ICON_KEYS,
  type RestaurantCreateDto,
} from '@/features/lunch/types.ts';
import type { ColumnsType } from 'antd/es/table';
import IconWithBackground from '@/common/components/IconWithBackground.tsx';
import { type CrudHandlers, CrudTable } from '@/common/components/CrudTable.tsx';
import RestaurantForm from '@/features/configuration/restaurants/RestaurantForm.tsx';
import {
  createRestaurant,
  deleteRestaurant,
  fetchRestaurants,
  updateRestaurant,
} from '@/features/lunch/api.ts';

/**
 * RestaurantsConfigurationPage
 *
 * Top-level page component that presents an editable table of all restaurants that are in the system.
 *
 */
const RestaurantsConfigurationPage: React.FC = () => {
  const { t } = useTranslation();
  const [messageApi, contextHolder] = message.useMessage();
  const { Title } = Typography;

  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(false);

  const loadRestaurants = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchRestaurants();
      setRestaurants(data);
    } catch {
      messageApi.error(t('configuration.restaurants.loadFailed'));
    } finally {
      setLoading(false);
    }
  }, [messageApi, t]);

  useEffect(() => {
    void loadRestaurants();
  }, [loadRestaurants]);

  const columns: ColumnsType<Restaurant> = [
    {
      title: t('configuration.restaurants.restaurant.name'),
      dataIndex: 'name',
    },
    {
      title: t('configuration.restaurants.restaurant.category'),
      dataIndex: 'category',
    },
    {
      title: t('configuration.restaurants.restaurant.icon'),
      dataIndex: 'icon',
      render: (iconKey: string) => {
        const Icon = RESTAURANT_ICON_KEYS[iconKey as keyof typeof RESTAURANT_ICON_KEYS];
        return Icon ? <IconWithBackground icon={<Icon />} /> : null;
      },
    },
    {
      title: t('configuration.restaurants.restaurant.menuUrl'),
      dataIndex: 'menuUrl',
    },
  ];

  const restaurantCrudHandlers: CrudHandlers<Restaurant> = {
    onCreate: async (restaurant: Partial<Restaurant>) => {
      try {
        const created = await createRestaurant(restaurant as RestaurantCreateDto);
        setRestaurants((prev) => [...prev, created]);
        messageApi.success(t('configuration.restaurants.createSuccess'));
      } catch {
        messageApi.error(t('configuration.restaurants.createFailed'));
      }
    },

    onUpdate: async (id: number, restaurant: Partial<Restaurant>) => {
      try {
        const updated = await updateRestaurant(id, restaurant as RestaurantCreateDto);
        setRestaurants((prev) =>
          prev.map((restaurant) => (restaurant.id === id ? updated : restaurant)),
        );
        messageApi.success(t('configuration.restaurants.updateSuccess'));
      } catch {
        messageApi.error(t('configuration.restaurants.updateFailed'));
      }
    },

    onDelete: async (id: number) => {
      try {
        const result = await deleteRestaurant(id);
        setRestaurants((prev) => prev.filter((restaurant) => restaurant.id !== result.id));
        messageApi.success(t('configuration.restaurants.deleteSuccess'));
      } catch {
        messageApi.error(t('configuration.restaurants.deleteFailed'));
      }
    },
  };

  return (
    <>
      {contextHolder}
      <Title level={1}>{t('configuration.restaurants.title')}</Title>
      <CrudTable
        data={restaurants}
        columns={columns}
        handlers={restaurantCrudHandlers}
        loading={loading}
        renderForm={(initialValues, onSubmit, formId) => (
          <RestaurantForm initialValues={initialValues} onSubmit={onSubmit} formId={formId} />
        )}
        modalTitles={{
          create: t('configuration.restaurants.form.create'),
          edit: t('configuration.restaurants.form.edit'),
        }}
        deleteConfirm={{
          title: t('configuration.restaurants.deleteConfirm.title'),
          description: (itemToDelete) =>
            t('configuration.restaurants.deleteConfirm.description', {
              restaurantName: itemToDelete?.name,
            }),
        }}
      />
    </>
  );
};

export default RestaurantsConfigurationPage;
