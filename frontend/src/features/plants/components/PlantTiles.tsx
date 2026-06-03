import React from 'react';
import { useTranslation } from 'react-i18next';
import InfoTile from '@/common/components/InfoTile';
import TilesGrid from '@/common/components/InfoTilesGrid';
import { User, Droplets, Sprout, Clock } from 'lucide-react';
import type { PlantsOverview } from '@/features/plants/types';

interface TilesProps {
  overview?: PlantsOverview | null;
}

const PlantTiles: React.FC<TilesProps> = ({ overview }) => {
  const { t } = useTranslation();

  return (
    <TilesGrid columns={4}>
      <InfoTile
        topText={t('plants.myPlants')}
        mainText={overview ? `${overview.myPlantsCount}` : '–'}
        subText={t('plants.myPlantsSubtitle')}
        icon={<User />}
        variant={'default'}
      />

      <InfoTile
        topText={t('plants.waterToday')}
        mainText={overview ? `${overview.waterTodayCount}` : '–'}
        subText={t('plants.waterTodaySubtitle')}
        icon={<Droplets />}
        variant={'orange'}
      />

      <InfoTile
        topText={t('plants.fertilizeSoon')}
        mainText={overview ? `${overview.fertilizeSoonCount}` : '–'}
        subText={t('plants.fertilizeSoonSubtitle')}
        icon={<Sprout />}
        variant={'purple'}
      />

      <InfoTile
        topText={t('plants.waterSoon')}
        mainText={overview ? `${overview.waterSoonCount}` : '–'}
        subText={t('plants.waterSoonSubtitle')}
        icon={<Clock />}
        variant={'yellow'}
      />
    </TilesGrid>
  );
};

export default PlantTiles;
