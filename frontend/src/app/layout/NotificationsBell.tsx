import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { message } from 'antd';
import { useTranslation } from 'react-i18next';
import logger from '@/common/logger';
import styles from '@/app/layout/NotificationsBell.module.css';
import commonStyles from '@/common/components/CommonComponents.module.css';
import { Bell, Leaf, Coffee } from 'lucide-react';
import OpenRequest from '@/common/components/OpenRequest';
import LabeledCard from '@/common/components/LabeledCard';
import {
  getCoffeeSwitchRequests,
  acceptCoffeeSwitchRequest,
  rejectCoffeeSwitchRequest,
} from '@/features/coffee/api';
import {
  acceptSubstitution,
  rejectSubstitution,
  getPlantSubstitutionRequests,
  fetchPlants,
} from '@/features/plants/api';
import { useAuth } from '@/auth/useAuth';
import { useUsers } from '@/common/hooks/useUsers';
import { formatUserDisplayName } from '@/common/utils/userUtils';
import type { RequestItem } from '@/common/types/types';

export const NotificationsBell: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { userMap } = useUsers();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [requests, setRequests] = useState<RequestItem[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);
  const ref = useRef<HTMLDivElement | null>(null);
  const { user } = useAuth();
  const currentUserId = user?.id ?? null;

  const dateFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(i18n.language, {
        dateStyle: 'medium',
      }),
    [i18n.language],
  );

  // close dropdown when clicking outside
  useEffect(() => {
    function handle(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener('click', handle);
    return () => document.removeEventListener('click', handle);
  }, []);

  // load plant and coffee requests, combine them into a common format for display
  const loadRequests = useCallback(async () => {
    setLoading(true);
    try {
      const [coffeeRequests, plantRequestsData, plants] = await Promise.all([
        getCoffeeSwitchRequests(),
        getPlantSubstitutionRequests(),
        fetchPlants(),
      ]);
      const plantRequests = plantRequestsData.requests ?? [];

      const plantNameById = new Map(plants.map((p) => [Number(p.id), p.name]));

      // get information from coffee switch requests
      const coffeeItems: RequestItem[] = (coffeeRequests ?? []).flatMap((req) => {
        const offeredUserId = req.offeredTask?.userId;
        const requestedUserId = req.requestedTask?.userId;

        if (requestedUserId === currentUserId) {
          const title = formatUserDisplayName(userMap, offeredUserId);
          const offeredDate = req.offeredTask?.date;
          const requestedDate = req.requestedTask?.date;
          const offeredLabel = offeredDate ? dateFormatter.format(new Date(offeredDate)) : '';
          const requestedLabel = requestedDate ? dateFormatter.format(new Date(requestedDate)) : '';

          return {
            id: `coffee-${req.id}`,
            title,
            descriptionTitle: t('requests.coffeeSwitch'),
            description: `${offeredLabel} ↔ ${requestedLabel}`.trim(),
            kind: 'coffee',
            icon: <Coffee />,
            variant: 'default',
          };
        }
        return [];
      });

      // get information from plant substitution requests
      const plantItems: RequestItem[] = plantRequests.map((req) => {
        const plantName = plantNameById.get(Number(req.plantId)) ?? t('plants.plant');
        const startLabel = req.startDate ? dateFormatter.format(new Date(req.startDate)) : '';
        const endLabel = req.endDate ? dateFormatter.format(new Date(req.endDate)) : '';

        return {
          id: `plant-${req.id}`,
          title: plantName,
          descriptionTitle: t('requests.plantSubstitute'),
          description: `${startLabel} ${t('common.until')} ${endLabel}`.trim(),
          kind: 'plant',
          icon: <Leaf />,
          variant: 'green',
        };
      });

      setRequests([...coffeeItems, ...plantItems]);
    } finally {
      setLoading(false);
    }
  }, [currentUserId, userMap, dateFormatter, t]);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests, refreshKey]);

  // handle Accepting a request, call the appropriate API based on the type of request (coffee or plant)
  const handleAccept = async (id: string) => {
    const [kind, idStr] = id.split('-');
    const numId = Number(idStr);

    try {
      if (kind === 'coffee') {
        await acceptCoffeeSwitchRequest(numId);
      } else if (kind === 'plant') {
        await acceptSubstitution(numId);
      }
      setRefreshKey((k) => k + 1);
    } catch (err) {
      logger.error('NotificationsBell: handleAccept failed', err);
      void message.error(t('requests.acceptFailed'));
    } finally {
      setOpen(false);
    }
  };

  // handle Declining a request, call the appropriate API based on the type of request (coffee or plant)
  const handleDecline = async (id: string) => {
    const [kind, idStr] = id.split('-');
    const numId = Number(idStr);

    try {
      if (kind === 'coffee') {
        await rejectCoffeeSwitchRequest(numId);
      } else if (kind === 'plant') {
        await rejectSubstitution(numId);
      }
      setRefreshKey((k) => k + 1);
    } catch (err) {
      logger.error('NotificationsBell: handleDecline failed', err);
      void message.error(t('requests.declineFailed'));
    } finally {
      setOpen(false);
    }
  };

  return (
    <div className={styles.container} ref={ref}>
      <button type="button" className={styles.bellButton} onClick={() => setOpen((s) => !s)}>
        <Bell size={23} />
        {requests.length > 0 && <span className={styles.badge}>{requests.length}</span>}
      </button>

      {open && (
        <div className={styles.dropdown}>
          <LabeledCard
            title={t('requests.incomingTitle')}
            subtitle={t('requests.incomingSubtitle')}
            icon={<Bell />}
            iconVariant="default"
          >
            <div className={commonStyles.cardList}>
              {loading ? (
                <div>{t('requests.loading')}</div>
              ) : requests.length === 0 ? (
                <div>{t('requests.noRequests')}</div>
              ) : (
                requests.map((s) => (
                  <OpenRequest
                    key={s.id}
                    icon={s.icon}
                    variant={s.variant}
                    title={s.title}
                    descriptionTitle={s.descriptionTitle}
                    description={s.description}
                    onAccept={() => handleAccept(s.id)}
                    onDecline={() => handleDecline(s.id)}
                  />
                ))
              )}
            </div>
          </LabeledCard>
        </div>
      )}
    </div>
  );
};

export default NotificationsBell;
