import React from 'react';
import styles from '@/features/rooms/Rooms.module.css';

/**
 * FreeCell
 *
 * A cell of an OccupancyTable that indicates there is no reservation for the corresponding slot.
 *
 * - `rest`: all HTML attributes
 */
const FreeCell: React.FC<React.HtmlHTMLAttributes<HTMLDivElement>> = ({ ...rest }) => {
  return (
    <div className={styles.freeCell} {...rest}>
      -
    </div>
  );
};

export default FreeCell;
