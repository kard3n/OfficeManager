import React from 'react';
import { useTranslation } from 'react-i18next';
import PageHeader from '@/common/components/PageHeader';
import { UtensilsCrossed } from 'lucide-react';

interface Props {
  openCreatePoll?: () => void;
  canManageLunch: boolean;
}

// Lunch page header
const LunchHeader: React.FC<Props> = ({ openCreatePoll, canManageLunch }) => {
  const { t } = useTranslation();

  return (
    <PageHeader
      title={t('lunch.title')}
      subtitle={t('lunch.subtitle')}
      onAction={canManageLunch ? openCreatePoll : undefined}
      actionLabel={t('lunch.newLunchEventAction')}
      actionIcon={<UtensilsCrossed />}
    />
  );
};

export default LunchHeader;
