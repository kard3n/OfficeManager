import React, { useEffect, useState } from 'react';
import PlantsHeader from '@/features/plants/components/PlantsHeader';
import PlantTiles from '@/features/plants/components/PlantTiles';
import { Tabs } from 'antd';
import styles from '@/features/plants/Plants.module.css';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/auth/useAuth';
import MyPlantsTab from '@/features/plants/components/MyPlantsTab';
import AllPlantsTab from '@/features/plants/components/AllPlantsTab';
import CarePlanTab from '@/features/plants/components/CarePlanTab';
import PlantCreateEditModal from '@/features/plants/components/PlantCreateEditModal';
import PlantSubstituteModal from '@/features/plants/components/PlantSubstituteModal';
import { fetchPlantsOverview } from '@/features/plants/api.ts';
import type { Plant, PlantsOverview } from '@/features/plants/types.ts';

const PlantsPage: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [overview, setOverview] = useState<PlantsOverview | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [plantToEdit, setPlantToEdit] = useState<Plant | null>(null);
  const [substituteOpen, setSubstituteOpen] = useState(false);
  const [plantForSubstitute, setPlantForSubstitute] = useState<Plant | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const loadOverview = () => {
    let mounted = true;
    (async () => {
      const data = await fetchPlantsOverview();
      if (mounted) setOverview(data);
    })();
    return () => {
      mounted = false;
    };
  };

  useEffect(() => {
    return loadOverview();
  }, [refreshKey]);

  return (
    <div>
      <PlantsHeader onOpenAddPlant={() => setEditOpen(true)} />

      <PlantCreateEditModal
        open={editOpen}
        plantToEdit={plantToEdit}
        onClose={() => {
          setEditOpen(false);
          setPlantToEdit(null);
        }}
        onCreated={() => {
          // reload overview after a new plant was created/updated
          (async () => {
            const d = await fetchPlantsOverview();
            setOverview(d);
            setPlantToEdit(null);
          })();
          setEditOpen(false);
          setRefreshKey((k) => k + 1);
        }}
      />

      <PlantSubstituteModal
        open={substituteOpen}
        plant={plantForSubstitute}
        onClose={() => {
          setSubstituteOpen(false);
          setPlantForSubstitute(null);
        }}
        onSuccess={() => {
          setRefreshKey((k) => k + 1);
        }}
      />

      <div style={{ marginTop: 16 }}>
        <PlantTiles overview={overview} />

        <div className={styles.tabsRow}>
          <Tabs
            defaultActiveKey="mine"
            items={[
              {
                key: 'mine',
                label: t('plants.tabs.myPlants'),
                children: (
                  <MyPlantsTab
                    currentUserId={user?.id}
                    refreshKey={refreshKey}
                    onEditPlant={(p) => {
                      setPlantToEdit(p);
                      setEditOpen(true);
                    }}
                    onDeputyPlant={(p) => {
                      setPlantForSubstitute(p);
                      setSubstituteOpen(true);
                    }}
                    onActionDone={() => {
                      setRefreshKey((k) => k + 1);
                    }}
                  />
                ),
              },
              {
                key: 'all',
                label: t('plants.tabs.allPlants'),
                children: (
                  <AllPlantsTab
                    refreshKey={refreshKey}
                    onEditPlant={(p) => {
                      setPlantToEdit(p);
                      setEditOpen(true);
                    }}
                    onDeputyPlant={(p) => {
                      setPlantForSubstitute(p);
                      setSubstituteOpen(true);
                    }}
                    onActionDone={() => {
                      setRefreshKey((k) => k + 1);
                    }}
                  />
                ),
              },
              {
                key: 'plan',
                label: t('plants.tabs.carePlan'),
                children: (
                  <CarePlanTab
                    refreshKey={refreshKey}
                    onActionDone={() => {
                      setRefreshKey((k) => k + 1);
                    }}
                  />
                ),
              },
            ]}
          />
        </div>
      </div>
    </div>
  );
};

export default PlantsPage;
