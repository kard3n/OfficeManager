import React from 'react';
import { useTranslation } from 'react-i18next';
import InfoTile from '@/common/components/InfoTile';
import TilesGrid from '@/common/components/InfoTilesGrid';
import { Coffee, Calendar, User } from 'lucide-react';
import { formatUserDisplayName } from '@/common/utils/userUtils';
import { useUsers } from '@/common/hooks/useUsers';

interface TilesProps {
  todaysCoffeeTaskResponsibleId?: number | null;
  currentUserId?: number;
  nextCoffeeTask: number | null;
  numCoffeeDrinkers: number;
}

const CoffeeTiles: React.FC<TilesProps> = ({
  todaysCoffeeTaskResponsibleId,
  currentUserId,
  nextCoffeeTask,
  numCoffeeDrinkers,
}) => {
  const { t } = useTranslation();
  const { userMap } = useUsers();

  // Today's responsible person's name
  let todaysName: string | undefined;
  if (todaysCoffeeTaskResponsibleId) {
    todaysName = formatUserDisplayName(userMap, todaysCoffeeTaskResponsibleId);
  }
  // colored in green if it's the current user
  const isOwnToday =
    todaysCoffeeTaskResponsibleId != null &&
    currentUserId != null &&
    todaysCoffeeTaskResponsibleId === currentUserId;

  // Text to show for next own coffee task
  let nextOwnText: string;
  if (typeof nextCoffeeTask === 'number') {
    if (nextCoffeeTask === 0) nextOwnText = t('common.today');
    else if (nextCoffeeTask === 1) nextOwnText = t('common.tomorrow');
    else nextOwnText = t('coffee.tiles.nextOwnInDays', { count: nextCoffeeTask });
  } else {
    nextOwnText = t('coffee.tiles.nextOwnNone');
  }

  return (
    <TilesGrid columns={3}>
      <InfoTile
        topText={t('coffee.tiles.todayLabel')}
        mainText={todaysName ?? t('coffee.tiles.noOne')}
        subText={isOwnToday ? t('coffee.tiles.todayYou') : t('coffee.tiles.todaySomeone')}
        icon={<User />}
        variant={isOwnToday ? 'green' : 'default'}
      />

      <InfoTile
        topText={t('coffee.tiles.nextOwnLabel')}
        mainText={nextOwnText}
        subText={t('coffee.tiles.nextOwnHint')}
        icon={<Calendar />}
      />

      <InfoTile
        topText={t('coffee.tiles.numDrinkersLabel')}
        mainText={`${numCoffeeDrinkers}`}
        subText={t('coffee.tiles.numDrinkersHint')}
        icon={<Coffee />}
      />
    </TilesGrid>
  );
};

export default CoffeeTiles;
