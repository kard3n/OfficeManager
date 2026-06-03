import React from 'react';
import styles from '@/common/components/CommonComponents.module.css';

export const Spacer: React.FC<React.HTMLAttributes<HTMLDivElement>> = () => {
  return <div className={styles.spacer} />;
};
