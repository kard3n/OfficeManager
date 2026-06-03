import React, { useState } from 'react';
import { Button, message } from 'antd';
import { useTranslation } from 'react-i18next';
import logger from '@/common/logger';
import commonStyles from '@/common/components/CommonComponents.module.css';
import styles from '@/features/plants/Plants.module.css';
import type { Plant, PlantSubstitutionRequestDto } from '@/features/plants/types';
import dayjs from 'dayjs';
import 'dayjs/locale/de';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
import { Edit2, Calendar, Droplets, Sprout, Leaf } from 'lucide-react';
import IconWithBackground from '@/common/components/IconWithBackground';
import UserDisplay from '@/common/components/UserDisplay';
import { createWatering, fertilizePlant } from '@/features/plants/api';
import { formatDate } from '@/common/utils/dateUtils';

dayjs.extend(isSameOrAfter);
dayjs.extend(isSameOrBefore);

type Props = {
  plants: Plant[];
  showResponsible?: boolean;
  onEdit?: (p: Plant) => void;
  onDeputy?: (p: Plant) => void;
  onActionDone?: () => void;
  substitutes?: PlantSubstitutionRequestDto[];
  currentUserId?: number | null;
};

const PlantList: React.FC<Props> = ({
  plants,
  showResponsible = false,
  onEdit,
  onDeputy,
  onActionDone,
  substitutes = [],
  currentUserId,
}) => {
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const { t, i18n } = useTranslation();
  const today = dayjs().startOf('day');

  const isDueOrPast = (iso?: string) => {
    if (!iso) return false;
    return dayjs(iso).startOf('day').isSameOrBefore(today);
  };

  // Find active substitution for a plant where current user is the substitute
  const getActiveSubstitution = (plantId: string): PlantSubstitutionRequestDto | undefined => {
    if (!currentUserId) return undefined;
    return substitutes.find((s) => {
      if (s.plantId !== Number(plantId)) return false;
      if (s.substituteId !== Number(currentUserId)) return false;
      const start = dayjs(s.startDate).startOf('day');
      const end = dayjs(s.endDate).startOf('day');
      return today.isSameOrAfter(start) && today.isSameOrBefore(end);
    });
  };

  return (
    <div className={commonStyles.cardList}>
      {plants.map((p) => (
        <div key={p.id} className={commonStyles.listCardItem}>
          <div className={styles.listItemTop}>
            <div className={styles.listItemLeft}>
              <IconWithBackground icon={<Leaf />} variant="green" />
              <div>
                <div style={{ fontWeight: 700 }}>{p.name}</div>
                {p.location ? (
                  <div className={commonStyles.tileSubText}>
                    {p.location}
                    {(() => {
                      const activeSub = getActiveSubstitution(p.id);
                      if (showResponsible) {
                        // AllPlantsTab: show substitute hint instead of person if user is substitute
                        if (activeSub) {
                          const endDateFormatted = formatDate(activeSub.endDate, i18n.language, {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          });
                          return <> • {t('plants.substituteUntil', { date: endDateFormatted })}</>;
                        }
                        return p.primaryCaretakerId ? (
                          <>
                            {' '}
                            • <UserDisplay userId={p.primaryCaretakerId} />
                          </>
                        ) : null;
                      } else {
                        // MyPlantsTab: show substitute hint behind location if user is substitute
                        if (activeSub) {
                          const endDateFormatted = formatDate(activeSub.endDate, i18n.language, {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          });
                          return <> • {t('plants.substituteUntil', { date: endDateFormatted })}</>;
                        }
                        return null;
                      }
                    })()}
                  </div>
                ) : null}
              </div>
            </div>

            <div className={styles.listItemActions}>
              <div className={styles.actionButtons}>
                <Button
                  className={commonStyles.mutedButton}
                  icon={<Edit2 size={14} />}
                  onClick={() => onEdit && onEdit(p)}
                >
                  {t('common.edit')}
                </Button>
                {currentUserId != null && currentUserId === p.primaryCaretakerId && (
                  <Button
                    className={commonStyles.mutedButton}
                    icon={<Calendar size={14} />}
                    onClick={() => onDeputy && onDeputy(p)}
                  >
                    {t('plants.substitute')}
                  </Button>
                )}
                {isDueOrPast(p.nextWater) && (
                  <Button
                    type="primary"
                    icon={<Droplets size={14} />}
                    loading={loadingAction === `water-${p.id}`}
                    onClick={async () => {
                      try {
                        setLoadingAction(`water-${p.id}`);
                        const res = await createWatering(p.id);
                        setLoadingAction(null);
                        if (res) {
                          message.success(t('plants.action.watered'));
                          if (onActionDone) onActionDone();
                        } else {
                          message.error(t('plants.createError'));
                        }
                      } catch (e) {
                        logger.error('PlantList: createWatering failed', e);
                        setLoadingAction(null);
                        message.error(t('plants.createError'));
                      }
                    }}
                  >
                    {t('plants.gossed')}
                  </Button>
                )}
                {isDueOrPast(p.nextFertilize) && (
                  <Button
                    type="primary"
                    icon={<Sprout size={14} />}
                    loading={loadingAction === `fertilize-${p.id}`}
                    onClick={async () => {
                      try {
                        setLoadingAction(`fertilize-${p.id}`);
                        const res = await fertilizePlant(p.id);
                        setLoadingAction(null);
                        if (res) {
                          message.success(t('plants.action.fertilized'));
                          if (onActionDone) onActionDone();
                        } else {
                          message.error(t('plants.createError'));
                        }
                      } catch (e) {
                        logger.error('PlantList: fertilizePlant failed', e);
                        setLoadingAction(null);
                        message.error(t('plants.createError'));
                      }
                    }}
                  >
                    {t('plants.fertilized')}
                  </Button>
                )}
              </div>
            </div>
          </div>

          <div className={styles.listItemDetails}>
            <div>
              <div className={commonStyles.tileSubText}>{t('plants.lastWatered')}</div>
              <div>{p.lastWatered ? dayjs(p.lastWatered).format('LL') : '—'}</div>
              <div style={{ height: 8 }} />
              <div className={commonStyles.tileSubText}>{t('plants.lastFertilized')}</div>
              <div>{p.lastFertilized ? dayjs(p.lastFertilized).format('LL') : '—'}</div>
            </div>

            <div>
              <div className={commonStyles.tileSubText}>{t('plants.nextWater')}</div>
              <div>
                {p.nextWater
                  ? (() => {
                      const diff = dayjs(p.nextWater).startOf('day').diff(today, 'day');
                      return `${dayjs(p.nextWater).format('LL')} ${t('plants.daysShort', { count: diff })}`;
                    })()
                  : '—'}
              </div>
              <div style={{ height: 8 }} />
              <div className={commonStyles.tileSubText}>{t('plants.nextFertilize')}</div>
              <div>
                {p.nextFertilize
                  ? (() => {
                      const diff = dayjs(p.nextFertilize).startOf('day').diff(today, 'day');
                      return `${dayjs(p.nextFertilize).format('LL')} ${t('plants.daysShort', { count: diff })}`;
                    })()
                  : '—'}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default PlantList;
