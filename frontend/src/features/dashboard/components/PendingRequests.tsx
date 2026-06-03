import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Coffee, Leaf } from 'lucide-react';
import logger from '@/common/logger';
import LabeledCard from '@/common/components/LabeledCard';
import OpenRequest from '@/common/components/OpenRequest';
import commonStyles from '@/common/components/CommonComponents.module.css';
import { useIsMobile } from '@/common/hooks/useIsMobile';
import { useUsers } from '@/common/hooks/useUsers';
import { formatUserDisplayName } from '@/common/utils/userUtils';
import {
  getCoffeeSwitchRequests,
  acceptCoffeeSwitchRequest,
  rejectCoffeeSwitchRequest,
} from '@/features/coffee/api';
import {
  getPlantSubstitutionRequests,
  getOutgoingSubstitutionRequests,
  fetchPlants,
  acceptSubstitution,
  rejectSubstitution,
} from '@/features/plants/api';
import type { RequestItem } from '@/common/types/types';

/**
 * PendingRequests
 *
 * Dashboard component showing:
 * - Outgoing requests (user's own requests waiting for response) - always shown
 * - Incoming requests (requests user needs to respond to) - only on desktop
 */

interface Props {
  currentUserId?: number;
}

const PendingRequests: React.FC<Props> = ({ currentUserId }) => {
  const { t, i18n } = useTranslation();
  const { userMap } = useUsers();
  const isMobile = useIsMobile();

  const [loading, setLoading] = useState(false);
  const [outgoingRequests, setOutgoingRequests] = useState<RequestItem[]>([]);
  const [incomingRequests, setIncomingRequests] = useState<RequestItem[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);

  const dateFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(i18n.language, {
        dateStyle: 'medium',
      }),
    [i18n.language],
  );

  const loadRequests = useCallback(async () => {
    if (currentUserId == null) return;

    setLoading(true);
    try {
      const [coffeeRequests, plantRequestsData, outgoingSubstitutionRequests, plants] =
        await Promise.all([
          getCoffeeSwitchRequests(),
          getPlantSubstitutionRequests(),
          getOutgoingSubstitutionRequests(),
          fetchPlants(),
        ]);

      const plantNameById = new Map(plants.map((p) => [Number(p.id), p.name]));

      const outgoing: RequestItem[] = [];
      const incoming: RequestItem[] = [];

      // Process coffee switch requests
      (coffeeRequests ?? []).forEach((req) => {
        const offeredUserId = req.offeredTask?.userId;
        const requestedUserId = req.requestedTask?.userId;
        const offeredDate = req.offeredTask?.date;
        const requestedDate = req.requestedTask?.date;
        const offeredLabel = offeredDate ? dateFormatter.format(new Date(offeredDate)) : '';
        const requestedLabel = requestedDate ? dateFormatter.format(new Date(requestedDate)) : '';

        if (offeredUserId === currentUserId) {
          // Outgoing: user offered their task
          outgoing.push({
            id: `coffee-${req.id}`,
            title: formatUserDisplayName(userMap, requestedUserId),
            descriptionTitle: t('requests.coffeeSwitch'),
            description: `${offeredLabel} ↔ ${requestedLabel}`.trim(),
            kind: 'coffee',
            icon: <Coffee />,
            variant: 'default',
          });
        } else if (requestedUserId === currentUserId) {
          // Incoming: someone requested the user's task
          incoming.push({
            id: `coffee-${req.id}`,
            title: formatUserDisplayName(userMap, offeredUserId),
            descriptionTitle: t('requests.coffeeSwitch'),
            description: `${offeredLabel} ↔ ${requestedLabel}`.trim(),
            kind: 'coffee',
            icon: <Coffee />,
            variant: 'default',
          });
        }
      });

      // Process plant substitution requests
      // substitutes = requests where user is asked to be substitute (incoming)
      // We need to check the substituteId to determine outgoing vs incoming
      const plantRequests = plantRequestsData.requests ?? [];
      const plantSubstitutes = outgoingSubstitutionRequests ?? [];

      // Incoming plant requests (user is asked to be substitute)
      plantRequests.forEach((req) => {
        const plantName = plantNameById.get(Number(req.plantId)) ?? t('plants.plant');
        const startLabel = req.startDate ? dateFormatter.format(new Date(req.startDate)) : '';
        const endLabel = req.endDate ? dateFormatter.format(new Date(req.endDate)) : '';

        incoming.push({
          id: `plant-${req.id}`,
          title: plantName,
          descriptionTitle: t('requests.plantSubstitute'),
          description: `${startLabel} - ${endLabel}`.trim(),
          kind: 'plant',
          icon: <Leaf />,
          variant: 'green',
        });
      });

      // Outgoing plant requests (user requested a substitute)
      plantSubstitutes.forEach((req) => {
        const plantName = plantNameById.get(Number(req.plantId)) ?? t('plants.plant');
        const substituteName = formatUserDisplayName(userMap, req.substituteId);
        const startLabel = req.startDate ? dateFormatter.format(new Date(req.startDate)) : '';
        const endLabel = req.endDate ? dateFormatter.format(new Date(req.endDate)) : '';

        outgoing.push({
          id: `plant-out-${req.id}`,
          title: substituteName,
          descriptionTitle: `${t('requests.plantSubstitute')} ${plantName}`,
          description: `${startLabel} - ${endLabel}`.trim(),
          kind: 'plant',
          icon: <Leaf />,
          variant: 'green',
        });
      });

      setOutgoingRequests(outgoing);
      setIncomingRequests(incoming);
    } catch (err) {
      logger.error('PendingRequests: loadRequests failed', err);
    } finally {
      setLoading(false);
    }
  }, [currentUserId, userMap, dateFormatter, t]);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests, refreshKey]);

  const handleAccept = async (id: string) => {
    const lastDash = id.lastIndexOf('-');
    const numId = Number(id.slice(lastDash + 1));
    const kind = id.startsWith('coffee') ? 'coffee' : 'plant';

    try {
      if (kind === 'coffee') {
        await acceptCoffeeSwitchRequest(numId);
      } else if (kind === 'plant') {
        await acceptSubstitution(numId);
      }
      setRefreshKey((k) => k + 1);
    } catch (err) {
      logger.error('PendingRequests: handleAccept failed', err);
    }
  };

  const handleDecline = async (id: string) => {
    const lastDash = id.lastIndexOf('-');
    const numId = Number(id.slice(lastDash + 1));
    const kind = id.startsWith('coffee') ? 'coffee' : 'plant';

    try {
      if (kind === 'coffee') {
        await rejectCoffeeSwitchRequest(numId);
      } else if (kind === 'plant') {
        await rejectSubstitution(numId);
      }
      setRefreshKey((k) => k + 1);
    } catch (err) {
      logger.error('PendingRequests: handleDecline failed', err);
    }
  };

  const withdrawLabel = t('requests.withdraw');

  return (
    <>
      <LabeledCard title={t('requests.pendingTitle')} subtitle={t('requests.pendingSubtitle')}>
        <div className={commonStyles.cardList}>
          {loading ? (
            <div>{t('requests.loading')}</div>
          ) : outgoingRequests.length === 0 ? (
            <div>{t('requests.noPending')}</div>
          ) : (
            outgoingRequests.map((r) => (
              <OpenRequest
                key={r.id}
                icon={r.icon}
                variant={r.variant}
                title={r.title}
                descriptionTitle={r.descriptionTitle}
                description={r.description}
                onDecline={() => handleDecline(r.id)}
                declineLabel={withdrawLabel}
              />
            ))
          )}
        </div>
      </LabeledCard>

      {!isMobile && (
        <LabeledCard title={t('requests.incomingTitle')} subtitle={t('requests.incomingSubtitle')}>
          <div className={commonStyles.cardList}>
            {loading ? (
              <div>{t('requests.loading')}</div>
            ) : incomingRequests.length === 0 ? (
              <div>{t('requests.noIncoming')}</div>
            ) : (
              incomingRequests.map((r) => (
                <OpenRequest
                  key={r.id}
                  icon={r.icon}
                  variant={r.variant}
                  title={r.title}
                  descriptionTitle={r.descriptionTitle}
                  description={r.description}
                  onAccept={() => handleAccept(r.id)}
                  onDecline={() => handleDecline(r.id)}
                />
              ))
            )}
          </div>
        </LabeledCard>
      )}
    </>
  );
};

export default PendingRequests;
