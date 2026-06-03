import React from 'react';
import { Alert, Button } from 'antd';
import { Pen } from 'lucide-react';
import type { LunchEvent } from '@/features/lunch/types.ts';
import { useTranslation } from 'react-i18next';
import styles from '@/features/lunch/Lunch.module.css';

interface Props {
  lunchEvent: LunchEvent;
  canManageLunch: boolean;
  onUpdateNotice: (lunchEvent: LunchEvent) => void;
}

/**
 * LunchEventNotice
 *
 * Alert component that displays the notice to all users and allows to edit the notice to admins/lunch responsible persons.
 *
 * Props
 * - `lunchEvent` the lunch event
 * - `canManageLunch` indicates whether the current user is allowed to perform administrative actions.
 * - `onUpdateNotice` called when admins/lunch responsible persons request to update the notice displayed to the users. Should trigger the modal to open.
 */
const LunchEventNotice: React.FC<Props> = ({ lunchEvent, canManageLunch, onUpdateNotice }) => {
  const { t } = useTranslation();

  return (
    <Alert
      message={lunchEvent.notice ?? t('lunch.noNotice')}
      className={!lunchEvent.notice ? styles.noNotice : ''}
      showIcon
      type="info"
      action={
        canManageLunch && (
          <Button type="link" icon={<Pen size={16} />} onClick={() => onUpdateNotice(lunchEvent)} />
        )
      }
    />
  );
};

export default LunchEventNotice;
