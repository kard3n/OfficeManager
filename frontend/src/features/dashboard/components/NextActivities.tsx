import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import styles from '@/features/parking/Parking.module.css';
import { Droplets, Sprout, Coffee as CoffeeIcon } from 'lucide-react';
import LabeledCard from '@/common/components/LabeledCard';
import SmallListItem from '@/common/components/SmallListItem';
import {
  fetchPlants,
  createWatering,
  fertilizePlant,
  getPlantSubstitutionRequests,
} from '@/features/plants/api';
import type { Plant, PlantSubstitutionRequestDto } from '@/features/plants/types';
import { getCoffeeTasksInRange } from '@/features/coffee/api';
import dayjs from 'dayjs';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
import { formatDate, toIsoDate } from '@/common/utils/dateUtils';
import logger from '@/common/logger';
import type { ActivityItem } from './types';

dayjs.extend(isSameOrAfter);
dayjs.extend(isSameOrBefore);

/**
 * NextActivities
 *
 * Renders a card showing the users next plant watering and fertilizing and coffee machine tasks ordered by date.
 */
interface TilesProps {
  currentUserId?: number;
}

const NextActivities: React.FC<TilesProps> = ({ currentUserId }) => {
  const { t, i18n } = useTranslation();

  const [items, setItems] = useState<Array<ActivityItem>>([]);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        const today = dayjs().startOf('day');
        const start = toIsoDate(today.toDate());
        const endDate = today.add(7, 'day');
        const end = toIsoDate(endDate.toDate());

        // fetch plants and substitutions
        const [plants, subsData] = await Promise.all([
          fetchPlants(),
          getPlantSubstitutionRequests(),
        ]);

        // Check if user is responsible for a plant on a given date
        // For overdue tasks (date in the past), check if user is substitute today
        const isResponsibleForPlantOnDate = (
          plant: Plant,
          dateStr: string,
          substitutes: PlantSubstitutionRequestDto[],
        ): boolean => {
          if (!currentUserId) return false;

          // User is primary caretaker
          if (Number(plant.primaryCaretakerId) === Number(currentUserId)) {
            return true;
          }

          // Check substitution
          const taskDate = dayjs(dateStr).startOf('day');
          // For overdue tasks, check if user is substitute today
          const checkDate = taskDate.isBefore(today) ? today : taskDate;

          return substitutes.some((s) => {
            if (s.plantId !== Number(plant.id)) return false;
            if (s.substituteId !== Number(currentUserId)) return false;
            const startSub = dayjs(s.startDate).startOf('day');
            const endSub = dayjs(s.endDate).startOf('day');
            return checkDate.isSameOrAfter(startSub) && checkDate.isSameOrBefore(endSub);
          });
        };

        // Check if user is primary caretaker
        const isPrimaryCaretaker = (plant: Plant): boolean => {
          return Number(plant.primaryCaretakerId) === Number(currentUserId);
        };

        // fetch plants and derive nextWater / nextFertilize items
        const plantItems = [] as Array<ActivityItem>;
        plants.forEach((p) => {
          if (p.nextWater) {
            if (
              p.nextWater <= end &&
              isResponsibleForPlantOnDate(p, p.nextWater, subsData.substitutes)
            ) {
              const dateObj = dayjs(p.nextWater);
              const diffDays = dateObj.startOf('day').diff(today, 'day');
              const isDue = diffDays <= 0;
              const isSubstitute = !isPrimaryCaretaker(p);
              plantItems.push({
                id: `plant-water-${p.id}`,
                date: p.nextWater,
                type: 'water',
                variant: 'orange',
                plantId: Number(p.id),
                title: p.name,
                subtitle: isSubstitute
                  ? t('dashboard.nextActivitiesWateringSubstituteSubtitle')
                  : t('dashboard.nextActivitiesWateringSubtitle'),
                icon: <Droplets />,
                actionButtonText: isDue
                  ? t('plants.action.watered')
                  : t('plants.inDays', { count: Math.abs(diffDays) }),
                actionButtonVariant: isDue ? 'blue' : 'gray',
                actionButtonIcon: isDue ? <Droplets /> : undefined,
                actionSubText: formatDate(p.nextWater, i18n.language, {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                }),
                actionButtonOnClick: isDue
                  ? async () => {
                      try {
                        await createWatering(p.id);
                        if (mounted) await load();
                      } catch (e) {
                        logger.error('NextActivities: createWatering failed', e);
                      }
                    }
                  : undefined,
              });
            }
          }
          if (p.nextFertilize) {
            if (
              p.nextFertilize <= end &&
              isResponsibleForPlantOnDate(p, p.nextFertilize, subsData.substitutes)
            ) {
              const dateObj = dayjs(p.nextFertilize);
              const diffDays = dateObj.startOf('day').diff(today, 'day');
              const isDue = diffDays <= 0;
              const isSubstitute = !isPrimaryCaretaker(p);
              plantItems.push({
                id: `plant-fert-${p.id}`,
                date: p.nextFertilize,
                type: 'fertilize',
                variant: 'purple',
                plantId: Number(p.id),
                title: p.name,
                subtitle: isSubstitute
                  ? t('dashboard.nextActivitiesFertilizingSubstituteSubtitle')
                  : t('dashboard.nextActivitiesFertilizingSubtitle'),
                icon: <Sprout />,
                actionButtonText: isDue
                  ? t('plants.action.fertilized')
                  : t('plants.inDays', { count: Math.abs(diffDays) }),
                actionButtonVariant: isDue ? 'blue' : 'gray',
                actionButtonIcon: isDue ? <Sprout /> : undefined,
                actionSubText: formatDate(p.nextFertilize, i18n.language, {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                }),
                actionButtonOnClick: isDue
                  ? async () => {
                      try {
                        await fertilizePlant(p.id);
                        if (mounted) await load();
                      } catch (e) {
                        logger.error('NextActivities: fertilizePlant failed', e);
                      }
                    }
                  : undefined,
              });
            }
          }
        });

        // fetch coffee tasks - only include tasks assigned to the current user
        const coffeeTasks = await getCoffeeTasksInRange(start, end);
        const coffeeItems = [] as Array<ActivityItem>;
        coffeeTasks?.forEach((task) => {
          if (task.userId === currentUserId) {
            const dateObj = dayjs(task.date);
            const diffDays = dateObj.startOf('day').diff(dayjs().startOf('day'), 'day');
            const isDue = diffDays <= 0;
            coffeeItems.push({
              id: `coffee-${task.date}`,
              date: task.date,
              type: 'coffee',
              variant: 'green',
              title: t('dashboard.nextActivitiesCoffeeTitle'),
              subtitle: t('dashboard.nextActivitiesCoffeeSubtitle'),
              icon: <CoffeeIcon />,
              actionButtonText: isDue
                ? t('common.today')
                : t('plants.inDays', { count: Math.abs(diffDays) }),
              actionButtonVariant: 'gray',
              actionButtonIcon: isDue ? <CoffeeIcon /> : undefined,
              actionSubText: formatDate(task.date, i18n.language, {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              }),
            });
          }
        });

        const merged = [...plantItems, ...coffeeItems];
        merged.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

        if (mounted) setItems(merged);
      } catch (e) {
        logger.error('NextActivities: Error loading activities', e);
      }
    };

    void load();

    return () => {
      mounted = false;
    };
  }, [t, currentUserId, i18n.language]);

  return (
    <LabeledCard
      title={t('dashboard.nextActivitiesTitle')}
      subtitle={t('dashboard.nextActivitiesSubtitle')}
    >
      {/* List of plant and coffee tasks */}
      <div className={styles.cardList}>
        {items.map((it) => {
          // highlight current items
          const isPastOrToday = toIsoDate(new Date(it.date)) <= toIsoDate(new Date());
          return (
            <SmallListItem
              key={it.id}
              icon={it.icon}
              variant={it.variant ?? 'default'}
              isHighlighted={isPastOrToday}
              title={it.title}
              subtitle={`${it.subtitle}`}
              actionButtonText={it.actionButtonText}
              actionButtonVariant={it.actionButtonVariant}
              actionButtonIcon={it.actionButtonIcon}
              actionSubText={it.actionSubText}
              actionButtonOnClick={it.actionButtonOnClick}
            />
          );
        })}
      </div>
    </LabeledCard>
  );
};

export default NextActivities;
