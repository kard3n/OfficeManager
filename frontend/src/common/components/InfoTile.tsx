import React from 'react';
import { Card } from 'antd';
import styles from '@/common/components/CommonComponents.module.css';
import IconWithBackground from '@/common/components/IconWithBackground';

/**
 * InfoTile
 *
 * Reusable small card used for top summary tiles across pages
 *
 * Props:
 * - topText: small label shown above the main value
 * - mainText: main content (string or JSX) shown prominently
 * - subText: optional helper text below the main value
 * - icon: optional icon node rendered in the top-right box
 * - variant: visual variant controlling the icon background color (default, green, orange, purple, yellow, red)
 * - iconSize: optional size override for the icon (default depends on the icon component used)
 */
interface Props {
  topText?: string;
  mainText: string;
  subText?: string;
  icon?: React.ReactNode;
  variant?: 'default' | 'green' | 'orange' | 'purple' | 'yellow' | 'red' | 'gray';
}
const InfoTile: React.FC<Props> = ({ topText, mainText, subText, icon, variant = 'default' }) => {
  const rootClass = `${styles.infoTileCard} ${variant === 'green' ? styles.infoTileGreen : ''}`;

  return (
    <Card styles={{ body: { padding: 12 } }} className={rootClass}>
      <div className={styles.cardInner}>
        <div className={styles.cardTopRow}>
          <div>{topText ? <div className={styles.tileTopText}>{topText}</div> : null}</div>
          <div>
            <IconWithBackground icon={icon} variant={variant} iconSize={22} boxSize={32} />
          </div>
        </div>

        <div style={{ marginTop: 8 }} className={styles.tileMainText}>
          {mainText}
        </div>
        {subText ? (
          <div className={styles.tileSubText} style={{ marginTop: 6 }}>
            {subText}
          </div>
        ) : null}
      </div>
    </Card>
  );
};

export default InfoTile;
