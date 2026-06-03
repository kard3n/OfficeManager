import React from 'react';
import { type Restaurant, RESTAURANT_ICON_KEYS } from '@/features/lunch/types.ts';
import styles from '@/features/lunch/Lunch.module.css';
import IconWithBackground from '@/common/components/IconWithBackground.tsx';
import { Checkbox, Typography } from 'antd';
import { Spacer } from '@/common/components/Spacer.tsx';

interface Props {
  restaurant: Restaurant;
}

/**
 * RestaurantCheckbox
 *
 * A custom checkbox that presents icon, name and category of a restaurant.
 * Used in the Checkbox.Group of the CreateNewLunchEventModal.
 *
 * Props:
 * - `restaurant` the restaurant to be rendered.
 */
const RestaurantCheckbox: React.FC<Props> = ({ restaurant }) => {
  const { Text, Title } = Typography;
  const Icon = RESTAURANT_ICON_KEYS[restaurant.icon];

  return (
    <div className={styles.restaurantCheckbox}>
      <IconWithBackground icon={<Icon />} iconSize={20} boxSize={44} />
      <div>
        <Title level={5} style={{ margin: 0 }}>
          {restaurant.name}
        </Title>
        <Text type="secondary">{restaurant.category}</Text>
      </div>
      <Spacer />
      <Checkbox value={restaurant.id} />
    </div>
  );
};

export default RestaurantCheckbox;
