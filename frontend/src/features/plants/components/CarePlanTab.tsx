import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import LabeledCard from '@/common/components/LabeledCard';
import SmallListItem from '@/common/components/SmallListItem';
import styles from '@/features/plants/Plants.module.css';
import commonStyles from '@/common/components/CommonComponents.module.css';
import {
  fetchPlants,
  createWatering,
  fertilizePlant,
  getPlantSubstitutionRequests,
} from '@/features/plants/api';
import type { Plant, PlantSubstitutionRequestDto } from '@/features/plants/types';
import dayjs from 'dayjs';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
import { Droplets, Sprout } from 'lucide-react';
import UserDisplay from '@/common/components/UserDisplay';
import logger from '@/common/logger';
import { formatDate } from '@/common/utils/dateUtils';
import { useAuth } from '@/auth/useAuth';

dayjs.extend(isSameOrAfter);
dayjs.extend(isSameOrBefore);

type Props = {
  onActionDone?: () => void;
};

type CarePlanTabProps = Props;

const CarePlanTab: React.FC<CarePlanTabProps & { refreshKey?: number }> = ({
  onActionDone,
  refreshKey,
}) => {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const [plants, setPlants] = useState<Plant[]>([]);
  const [substitutes, setSubstitutes] = useState<PlantSubstitutionRequestDto[]>([]);
  const [, setLoadingPlantId] = useState<string | null>(null);

  // Load plants and substitutes
  useEffect(() => {
    let mounted = true;
    (async () => {
      const [plantsData, subsData] = await Promise.all([
        fetchPlants(),
        getPlantSubstitutionRequests(),
      ]);
      if (!mounted) return;
      setPlants(plantsData);
      setSubstitutes(subsData.substitutes);
    })();
    return () => {
      mounted = false;
    };
  }, [refreshKey]);

  const now = dayjs().startOf('day');
  const withinYear = dayjs().add(365, 'day').endOf('day');

  // Check if user is substitute for a plant on a specific date
  // If the date is in the past, use today's date instead (overdue tasks should check current substitution)
  const getSubstitutionForDate = (
    plantId: string,
    dateStr: string,
  ): PlantSubstitutionRequestDto | undefined => {
    if (!user?.id) return undefined;
    const taskDate = dayjs(dateStr).startOf('day');
    // For overdue tasks, check if user is substitute today
    const checkDate = taskDate.isBefore(now) ? now : taskDate;
    return substitutes.find((s) => {
      if (s.plantId !== Number(plantId)) return false;
      if (s.substituteId !== Number(user.id)) return false;
      const start = dayjs(s.startDate).startOf('day');
      const end = dayjs(s.endDate).startOf('day');
      return checkDate.isSameOrAfter(start) && checkDate.isSameOrBefore(end);
    });
  };

  // Watering schedule
  const water = plants
    .filter((pl) => pl.nextWater)
    .map((pl) => ({
      id: `water-${pl.id}`,
      plantId: pl.id,
      date: pl.nextWater!,
      dateObj: dayjs(pl.nextWater),
      plant: pl,
    }))
    .filter((s) => s.dateObj.isSameOrBefore(withinYear))
    .sort((a, b) => a.dateObj.diff(b.dateObj));
  // Fertilization schedule
  const fertilize = plants
    .filter((pl) => pl.nextFertilize)
    .map((pl) => ({
      id: `fert-${pl.id}`,
      plantId: pl.id,
      date: pl.nextFertilize!,
      dateObj: dayjs(pl.nextFertilize),
      plant: pl,
    }))
    .filter((s) => s.dateObj.isSameOrBefore(withinYear))
    .sort((a, b) => a.dateObj.diff(b.dateObj));

  return (
    <div className={styles.carePlanRow}>
      {/* Watering plan card */}
      <div style={{ flex: 1 }}>
        <LabeledCard
          title={t('plants.plan.waterTitle')}
          subtitle={t('plants.plan.waterSubtitle')}
          icon={<Droplets />}
          iconVariant="orange"
        >
          <div className={commonStyles.cardList}>
            {water.map((s) => {
              const p = s.plant;
              const title = p?.name ?? `Plant ${s.plantId}`;
              const activeSub = getSubstitutionForDate(s.plantId, s.date);
              const subtitle = p ? (
                <>
                  {p.location}{' '}
                  {activeSub ? (
                    <>
                      {' '}
                      •{' '}
                      {t('plants.substituteUntil', {
                        date: formatDate(activeSub.endDate, i18n.language, {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        }),
                      })}
                    </>
                  ) : p.primaryCaretakerId ? (
                    <>
                      {' '}
                      • <UserDisplay userId={p.primaryCaretakerId} />
                    </>
                  ) : null}
                </>
              ) : (
                ''
              );
              const diffDays = s.dateObj.startOf('day').diff(now, 'day');
              const isDue = diffDays <= 0;
              const actionText = isDue
                ? t('plants.action.watered')
                : t('plants.inDays', { count: diffDays });
              const actionVariant = isDue ? 'blue' : 'gray';
              const dateText = formatDate(s.date, i18n.language, {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              });

              // Plant watering item
              return (
                <SmallListItem
                  key={s.id}
                  icon={<Droplets />}
                  variant="orange"
                  title={title}
                  subtitle={subtitle}
                  actionButtonText={actionText}
                  actionButtonVariant={actionVariant}
                  actionButtonIcon={isDue ? <Droplets /> : undefined}
                  actionSubText={dateText}
                  actionButtonOnClick={async () => {
                    try {
                      setLoadingPlantId(s.plantId);
                      const res = await createWatering(s.plantId);
                      setLoadingPlantId(null);
                      if (res) {
                        // reload plants for careplan
                        const p = await fetchPlants();
                        setPlants(p);
                        if (onActionDone) onActionDone();
                      }
                    } catch (e) {
                      logger.error('CarePlan: createWatering failed', e);
                      setLoadingPlantId(null);
                    }
                  }}
                />
              );
            })}
          </div>
        </LabeledCard>
      </div>

      {/* Fertilization plan card */}
      <div style={{ flex: 1 }}>
        <LabeledCard
          title={t('plants.plan.fertilizeTitle')}
          subtitle={t('plants.plan.fertilizeSubtitle')}
          icon={<Sprout />}
          iconVariant="purple"
        >
          <div className={commonStyles.cardList}>
            {fertilize.map((s) => {
              const p = s.plant;
              const title = p?.name ?? `Plant ${s.plantId}`;
              const activeSub = getSubstitutionForDate(s.plantId, s.date);
              const subtitle = p ? (
                <>
                  {p.location}{' '}
                  {activeSub ? (
                    <>
                      {' '}
                      •{' '}
                      {t('plants.substituteUntil', {
                        date: formatDate(activeSub.endDate, i18n.language, {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        }),
                      })}
                    </>
                  ) : p.primaryCaretakerId ? (
                    <>
                      {' '}
                      • <UserDisplay userId={p.primaryCaretakerId} />
                    </>
                  ) : null}
                </>
              ) : (
                ''
              );
              const diffDays = s.dateObj.startOf('day').diff(now, 'day');
              const isDue = diffDays <= 0;
              const actionText = isDue
                ? t('plants.action.fertilized')
                : t('plants.inDays', { count: diffDays });
              const actionVariant = isDue ? 'blue' : 'gray';
              const dateText = formatDate(s.date, i18n.language, {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              });

              // Plant fertilization item
              return (
                <SmallListItem
                  key={s.id}
                  icon={<Sprout />}
                  variant="purple"
                  title={title}
                  subtitle={subtitle}
                  actionButtonText={actionText}
                  actionButtonVariant={actionVariant}
                  actionButtonIcon={isDue ? <Sprout /> : undefined}
                  actionSubText={dateText}
                  actionButtonOnClick={async () => {
                    try {
                      setLoadingPlantId(s.plantId);
                      const res = await fertilizePlant(s.plantId);
                      setLoadingPlantId(null);
                      if (res) {
                        const p = await fetchPlants();
                        setPlants(p);
                        if (onActionDone) onActionDone();
                      }
                    } catch (e) {
                      logger.error('CarePlan: fertilizePlant failed', e);
                      setLoadingPlantId(null);
                    }
                  }}
                />
              );
            })}
          </div>
        </LabeledCard>
      </div>
    </div>
  );
};

export default CarePlanTab;
