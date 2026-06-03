import React from 'react';
import type { LunchOverview } from '@/features/lunch/types.ts';
import { useTranslation } from 'react-i18next';
import InfoTilesGrid from '@/common/components/InfoTilesGrid.tsx';
import InfoTile from '@/common/components/InfoTile.tsx';
import { Calendar, TrendingUp, UtensilsCrossed } from 'lucide-react';

interface Props {
  overview?: LunchOverview | null;
}

const LunchTiles: React.FC<Props> = ({ overview }: Props) => {
  const { t } = useTranslation();

  return (
    <InfoTilesGrid columns={3}>
      <InfoTile
        topText={t('lunch.votingEvents')}
        mainText={overview ? `${overview.nrVotingEvents}` : '-'}
        subText={t('lunch.votingEventsSubtitle')}
        icon={<TrendingUp />}
        variant="default"
      />
      <InfoTile
        topText={t('lunch.orderingEvents')}
        mainText={overview ? `${overview.nrOrderingEvents}` : '-'}
        subText={t('lunch.orderingEventsSubtitle')}
        icon={<UtensilsCrossed />}
        variant="default"
      />
      <InfoTile
        topText={t('lunch.closedEvents')}
        mainText={overview ? `${overview.nrClosedEvents}` : '-'}
        subText={t('lunch.closedEventsSubtitle')}
        icon={<Calendar />}
        variant="gray"
      />
    </InfoTilesGrid>
  );
};

export default LunchTiles;
