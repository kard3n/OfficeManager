import React from 'react';
import { useTranslation } from 'react-i18next';
import PageHeader from '@/common/components/PageHeader';
import { Plus } from 'lucide-react';

interface Props {
  onOpenAddPlant?: () => void;
}

// Plants page header
const PlantsHeader: React.FC<Props> = ({ onOpenAddPlant }) => {
  const { t } = useTranslation();

  return (
    <PageHeader
      title={t('plants.title')}
      subtitle={t('plants.subtitle')}
      onAction={onOpenAddPlant}
      actionLabel={t('plants.newPlant')}
      actionIcon={<Plus />}
    />
  );
};

export default PlantsHeader;
