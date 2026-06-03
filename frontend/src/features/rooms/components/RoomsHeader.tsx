import React from 'react';
import { useTranslation } from 'react-i18next';
import PageHeader from '@/common/components/PageHeader';
import { Building2 } from 'lucide-react';

interface Props {
  onOpenReserve?: () => void;
}

// Rooms page header
const RoomsHeader: React.FC<Props> = ({ onOpenReserve }) => {
  const { t } = useTranslation();

  return (
    <PageHeader
      title={t('rooms.title')}
      subtitle={t('rooms.subtitle')}
      onAction={onOpenReserve}
      actionLabel={t('rooms.primaryButton')}
      actionIcon={<Building2 size={16} />}
    />
  );
};

export default RoomsHeader;
