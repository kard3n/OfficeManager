import React from 'react';
import { useTranslation } from 'react-i18next';
import PageHeader from '@/common/components/PageHeader';
import { Car } from 'lucide-react';

interface Props {
  onOpenReserve?: () => void;
}

// Parking page header
const ParkingHeader: React.FC<Props> = ({ onOpenReserve }) => {
  const { t } = useTranslation();

  return (
    <PageHeader
      title={t('parking.title')}
      subtitle={t('parking.subtitle')}
      onAction={onOpenReserve}
      actionLabel={t('parking.primaryButton')}
      actionIcon={<Car size={16} />}
    />
  );
};

export default ParkingHeader;
