import React from 'react';
import { useTranslation } from 'react-i18next';
import InfoTile from '@/common/components/InfoTile';
import TilesGrid from '@/common/components/InfoTilesGrid';
import { CircleAlert, Clock, User } from 'lucide-react';

interface TilesProps {
  numberOpenReports: number;
  numberInProgressReports: number;
  numberResponsible: number;
}

const ReportsTiles: React.FC<TilesProps> = ({
  numberOpenReports,
  numberInProgressReports,
  numberResponsible,
}) => {
  const { t } = useTranslation();

  return (
    <TilesGrid columns={3}>
      <InfoTile
        topText={t('reports.tiles.openReports')}
        mainText={numberOpenReports.toString()}
        subText={t('reports.tiles.openReportsSubtitle')}
        icon={<CircleAlert />}
        variant={'orange'}
      />

      <InfoTile
        topText={t('reports.tiles.inProgressReports')}
        mainText={numberInProgressReports.toString()}
        subText={t('reports.tiles.inProgressReportsSubtitle')}
        icon={<Clock />}
        variant={'default'}
      />

      <InfoTile
        topText={t('reports.tiles.numberResponsible')}
        mainText={numberResponsible.toString()}
        subText={t('reports.tiles.numberResponsibleSubtitle')}
        icon={<User />}
        variant={'purple'}
      />
    </TilesGrid>
  );
};

export default ReportsTiles;
