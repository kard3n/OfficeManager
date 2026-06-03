import React from 'react';
import styles from '@/common/components/CommonComponents.module.css';

/**
 * InfoTilesGrid
 *
 * Generic responsive grid for info tiles on the top of a page.
 *
 * Props:
 * - `columns` (number | undefined): Number of columns in the grid (used for wrapping children on small displays). Defaults to 3.
 * - `className` (string | undefined): Optional additional CSS class for custom styling.
 * - `children` (React.ReactNode | undefined): Child nodes, typically InfoTile components.
 */
interface Props {
  columns?: number;
  className?: string;
  children?: React.ReactNode;
}

const InfoTilesGrid: React.FC<Props> = ({ columns = 3, className = '', children }) => {
  return (
    <div
      className={`${styles.tilesGrid} ${className}`}
      style={
        {
          gridTemplateColumns: `repeat(${columns}, 1fr)`,
        } as React.CSSProperties
      }
    >
      {children}
    </div>
  );
};

export default InfoTilesGrid;
