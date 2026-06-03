import React, { useState } from 'react';
import type { ArchivedLunchEvent } from '@/features/lunch/types.ts';
import SectionHeaderCard from '@/features/lunch/components/SectionHeaderCard.tsx';
import { useTranslation } from 'react-i18next';
import { CircleCheck } from 'lucide-react';
import styles from '@/features/lunch/Lunch.module.css';
import ArchivedLunchEventCard from '@/features/lunch/components/ArchivedLunchEventCard.tsx';

interface Props {
  archivedEvents: ArchivedLunchEvent[];
}

/**
 * ArchivedEventsList
 *
 * Component that displays all archived lunch events.
 *
 * Props:
 * - `archivedEvents` list of all archived lunch events (status = ARCHIVED)
 * - `loading` loading state
 */
const ArchivedEventsList: React.FC<Props> = ({ archivedEvents }) => {
  const { t } = useTranslation();

  const [expanded, setExpanded] = useState(false);

  return (
    <div className={styles.eventsListContainer}>
      <SectionHeaderCard
        title={t('lunch.archivedSectionTitle')}
        subtitle={t('lunch.archivedSectionSubtitle', { nrArchivedEvents: archivedEvents.length })}
        icon={<CircleCheck />}
        variant="gray"
        expandable={true}
        onExpandedChanged={() => setExpanded(!expanded)}
        expanded={expanded}
      />
      {expanded &&
        archivedEvents.map((event, idx) => <ArchivedLunchEventCard lunchEvent={event} key={idx} />)}
    </div>
  );
};

export default ArchivedEventsList;
