import React from 'react';
import { RESTAURANT_ICON_KEYS, type RestaurantIconKey } from '@/features/lunch/types.ts';
import { Button, Col, Row } from 'antd';
import IconWithBackground from '@/common/components/IconWithBackground.tsx';
import styles from '@/features/configuration/Configuration.module.css';

interface Props {
  value?: RestaurantIconKey;
  onChange?: (value: RestaurantIconKey) => void;
}

/**
 * RestaurantIconSelect
 *
 * Component to select an icon of the RESTAURANT_ICON_KEYS set.
 * Props should not be overwritten, as they are passed on automatically if it is the child element of a Form.Item.
 *
 * Props:
 * - `value`: the currently selected value. Used to highlight the selected item.
 * - `onChange`: called when selected item is changed.
 */
export const RestaurantIconSelect: React.FC<Props> = ({ value, onChange }) => {
  return (
    <div className={styles.restaurantIconSelect}>
      <Row gutter={[8, 8]}>
        {(Object.entries(RESTAURANT_ICON_KEYS) as [RestaurantIconKey, React.ComponentType][]).map(
          ([key, Icon]) => (
            <Col key={key}>
              <Button
                type={value === key ? 'primary' : 'default'}
                onClick={() => onChange?.(key)}
                className={styles.restaurantIconSelectButton}
              >
                <IconWithBackground icon={<Icon />} />
              </Button>
            </Col>
          ),
        )}
      </Row>
    </div>
  );
};

export default RestaurantIconSelect;
