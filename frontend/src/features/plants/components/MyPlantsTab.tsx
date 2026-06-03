import React, { useEffect, useState } from 'react';

import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
import logger from '@/common/logger';
import LabeledCard from '@/common/components/LabeledCard';
import { fetchPlants, getPlantSubstitutionRequests } from '@/features/plants/api';
import type { Plant, PlantSubstitutionRequestDto } from '@/features/plants/types';
import PlantList from '@/features/plants/components/PlantList';

dayjs.extend(isSameOrAfter);
dayjs.extend(isSameOrBefore);

type Props = {
  currentUserId?: number | null;
  onEditPlant?: (p: Plant) => void;
  onDeputyPlant?: (p: Plant) => void;
  refreshKey?: number;
  onActionDone?: () => void;
};

const MyPlantsTab: React.FC<Props> = ({
  currentUserId,
  onEditPlant,
  onDeputyPlant,
  refreshKey,
  onActionDone,
}) => {
  const { t } = useTranslation();
  const [plants, setPlants] = useState<Plant[]>([]);
  const [substitutePlants, setSubstitutePlants] = useState<Plant[]>([]);
  const [substitutes, setSubstitutes] = useState<PlantSubstitutionRequestDto[]>([]);

  // Load plants and substitutions
  useEffect(() => {
    let mounted = true;
    (async () => {
      const [allPlants, subsData] = await Promise.all([
        fetchPlants(),
        getPlantSubstitutionRequests(),
      ]);
      if (!mounted) return;
      try {
        // check if plant's primaryCaretakerId matches current user id
        const myPlants = currentUserId
          ? allPlants.filter((pl) => Number(pl.primaryCaretakerId) === Number(currentUserId))
          : [];
        setPlants(myPlants);

        // Filter substitutes to only include those active today
        const today = dayjs().startOf('day');
        const activeSubstitutes = subsData.substitutes.filter((s) => {
          const start = dayjs(s.startDate).startOf('day');
          const end = dayjs(s.endDate).startOf('day');
          return today.isSameOrAfter(start) && today.isSameOrBefore(end);
        });

        // Plants where user is substitute (only active ones)
        const subPlantIds = activeSubstitutes.map((s) => s.plantId);
        const subPlants = allPlants.filter((pl) => subPlantIds.includes(Number(pl.id)));
        setSubstitutePlants(subPlants);
        setSubstitutes(activeSubstitutes);
      } catch (e) {
        logger.error('MyPlantsTab: current user not found', e);
        setPlants([]);
        setSubstitutePlants([]);
        setSubstitutes([]);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [currentUserId, refreshKey]);

  // Combine owned plants with substitute plants for display
  const allMyPlants = [
    ...plants,
    ...substitutePlants.filter((sp) => !plants.some((p) => p.id === sp.id)),
  ];

  return (
    <LabeledCard
      title={`${t('plants.myPlants')} (${allMyPlants.length})`}
      subtitle={t('plants.myPlantsSubtitle')}
    >
      <PlantList
        plants={allMyPlants}
        onEdit={onEditPlant}
        onDeputy={onDeputyPlant}
        onActionDone={onActionDone}
        substitutes={substitutes}
        currentUserId={currentUserId}
      />
    </LabeledCard>
  );
};

export default MyPlantsTab;
