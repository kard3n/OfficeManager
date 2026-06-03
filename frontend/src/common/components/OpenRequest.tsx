import React from 'react';
import { Button } from 'antd';
import { useTranslation } from 'react-i18next';
import styles from '@/common/components/CommonComponents.module.css';
import IconWithBackground from '@/common/components/IconWithBackground';
import { X, Check } from 'lucide-react';

interface Props {
  icon?: React.ReactNode;
  variant?: 'default' | 'green' | 'orange' | 'purple';
  title: React.ReactNode;
  descriptionTitle?: React.ReactNode;
  description?: React.ReactNode;
  className?: string;
  onAccept?: () => void;
  onDecline?: () => void;
  declineLabel?: string;
}

const OpenRequest: React.FC<Props> = ({
  icon,
  variant = 'default',
  title,
  className,
  descriptionTitle,
  description,
  onAccept,
  onDecline,
  declineLabel,
}) => {
  const { t } = useTranslation();

  return (
    <div className={`${styles.listCardItem} ${className ?? ''}`}>
      <div className={styles.listItemRow}>
        <IconWithBackground icon={icon} variant={variant} />

        <div className={styles.textContent}>
          <div className={styles.listItemTitle}>{title}</div>
          <div className={styles.descriptionLine}>
            {descriptionTitle && (
              <span className={styles.tileSubText}>
                {descriptionTitle}
                {': '}
              </span>
            )}
            {description && <span className={styles.prominentTileSubText}>{description}</span>}
          </div>
        </div>
      </div>

      {(onAccept || onDecline) && (
        <div className={styles.declineAcceptRow}>
          {onDecline && (
            <Button onClick={onDecline} className={styles.mutedButton} icon={<X size={14} />}>
              {declineLabel ?? t('requests.decline')}
            </Button>
          )}
          {onAccept && (
            <Button
              onClick={onAccept}
              className={styles.actionButtonBlue}
              icon={<Check size={14} />}
            >
              {t('requests.accept')}
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

export default OpenRequest;
