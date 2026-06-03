import React from 'react';
import { useTranslation } from 'react-i18next';
import PageHeader from '@/common/components/PageHeader';
import { Play } from 'lucide-react';

interface Props {
  hasActiveGame?: boolean;
  onAction?: () => void;
}

const GamesHeader: React.FC<Props> = ({ hasActiveGame, onAction }) => {
  const { t } = useTranslation();

  return (
    <PageHeader
      title={t('games.title')}
      subtitle={t('games.subtitle')}
      onAction={onAction}
      actionLabel={hasActiveGame ? t('games.continueGame') : t('games.startGame')}
      actionIcon={<Play size={16} />}
    />
  );
};

export default GamesHeader;
