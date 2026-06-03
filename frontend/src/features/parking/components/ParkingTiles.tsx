import React from 'react';
import { useTranslation } from 'react-i18next';
import InfoTile from '@/common/components/InfoTile';
import TilesGrid from '@/common/components/InfoTilesGrid';
import { Check, Car, X } from 'lucide-react';

interface TilesProps {
  hasReservationToday: boolean;
  total: number;
  available: number;
}

// Parking info tiles
const ParkingTiles: React.FC<TilesProps> = ({ hasReservationToday, total, available }) => {
  const { t } = useTranslation();

  return (
    <TilesGrid columns={3}>
      {/* Today's reservation status, showing whether the user has a reservation */}
      <InfoTile
        topText={t('common.today')}
        mainText={hasReservationToday ? t('parking.mySpotMainYes') : t('parking.mySpotMainNo')}
        subText={hasReservationToday ? t('parking.mySpotSubYes') : t('parking.mySpotSubNo')}
        icon={hasReservationToday ? <Check /> : <X />}
        variant={hasReservationToday ? 'green' : 'red'}
      />

      {/* Total parking spots */}
      <InfoTile
        topText={t('parking.totalSpotsTitle')}
        mainText={`${total}`}
        subText={t('parking.totalSpotsHint')}
        icon={<Car />}
      />

      {/* Number of available spots today */}
      <InfoTile
        topText={t('parking.availableTodayTitle')}
        mainText={`${available}`}
        subText={t('parking.availableTodayHint')}
        icon={<Car />}
        variant={available > 0 ? 'green' : 'red'}
      />
    </TilesGrid>
  );
};

export default ParkingTiles;
