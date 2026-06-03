import React, { useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
import LabeledCard from '@/common/components/LabeledCard';
import styles from '@/features/plants/Plants.module.css';
import { fetchPlants, getPlantSubstitutionRequests } from '@/features/plants/api';
import type { Plant, PlantSubstitutionRequestDto } from '@/features/plants/types';
import PlantList from '@/features/plants/components/PlantList';
import { useAuth } from '@/auth/useAuth';

dayjs.extend(isSameOrAfter);
dayjs.extend(isSameOrBefore);

type Props = {
  onEditPlant?: (p: Plant) => void;
  onDeputyPlant?: (p: Plant) => void;
  refreshKey?: number;
  onActionDone?: () => void;
};

const AllPlantsTab: React.FC<Props> = ({
  onEditPlant,
  onDeputyPlant,
  refreshKey,
  onActionDone,
}) => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [plants, setPlants] = useState<Plant[]>([]);
  const [substitutes, setSubstitutes] = useState<PlantSubstitutionRequestDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [plantsData, subsData] = await Promise.all([
        fetchPlants(),
        getPlantSubstitutionRequests(),
      ]);
      setPlants(plantsData);

      // Filter substitutes to only include those active today
      const today = dayjs().startOf('day');
      const activeSubstitutes = subsData.substitutes.filter((s) => {
        const start = dayjs(s.startDate).startOf('day');
        const end = dayjs(s.endDate).startOf('day');
        return today.isSameOrAfter(start) && today.isSameOrBefore(end);
      });
      setSubstitutes(activeSubstitutes);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : t('plants.loadError');
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!mounted) return;
      await load();
    })();
    return () => {
      mounted = false;
    };
  }, [refreshKey, load]);

  return (
    <LabeledCard
      title={`${t('plants.tabs.allPlants')} (${plants.length})`}
      subtitle={t('plants.allPlantsSubtitle')}
    >
      {error ? <div className={styles.errorMessage}>{error}</div> : null}
      {loading ? <div>{t('common.loading')}</div> : null}

      <PlantList
        plants={plants}
        showResponsible
        onEdit={onEditPlant}
        onDeputy={onDeputyPlant}
        onActionDone={onActionDone}
        substitutes={substitutes}
        currentUserId={user?.id}
      />
    </LabeledCard>
  );
};

export default AllPlantsTab;
