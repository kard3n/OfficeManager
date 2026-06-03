import React, { useEffect, useState } from 'react';
import styles from '@/app/layout/MainLayout.module.css';
import { SunOutlined, MoonOutlined } from '@ant-design/icons';
import { Button, Layout, Menu, Switch } from 'antd';
import {
  Building2,
  Car,
  Coffee,
  LayoutDashboard,
  Leaf,
  ClipboardList,
  PanelLeft,
  Settings,
  Trophy,
  UtensilsCrossed,
  Users,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { SiderHeader } from '@/app/layout/SiderHeader';
import { MainHeader } from '@/app/layout/MainHeader';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useIsMobile } from '@/common/hooks/useIsMobile.tsx';
import { usePermissions } from '@/common/hooks/usePermissions.ts';

const { Header, Sider, Content } = Layout;

interface MainLayoutProps {
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
}

const MainLayout: React.FC<MainLayoutProps> = ({ isDarkMode, onToggleDarkMode }) => {
  const { t } = useTranslation();
  const { canManageLunch, canManageReports, isAdmin, hasAnyRole } = usePermissions();

  const [collapsed, setCollapsed] = useState(false);

  const isMobile = useIsMobile();
  const navigate = useNavigate();
  const location = useLocation();

  const selectedKey = location.pathname == '/' ? '/dashboard' : location.pathname;

  useEffect(() => {
    if (isMobile) {
      setCollapsed(true);
    } else {
      setCollapsed(false);
    }
  }, [isMobile]);

  useEffect(() => {
    document.body.style.backgroundColor =
      isMobile && !collapsed
        ? isDarkMode
          ? '#141414'
          : '#ffffff'
        : isDarkMode
          ? '#000000'
          : '#f5f5f5';
  });

  return (
    <Layout>
      <Sider
        collapsedWidth={0}
        trigger={null}
        collapsible
        collapsed={collapsed}
        style={{ minHeight: '100dvh' }}
        theme={'light'}
        className={`${styles.sider} ${collapsed ? styles.siderCollapsed : ''}`}
        width={isMobile && !collapsed ? '100%' : 256}
      >
        <div className={styles.siderContent}>
          <SiderHeader collapsed={collapsed} setCollapsed={setCollapsed} />
          <Menu
            className={styles.menu}
            theme="light"
            mode="inline"
            onClick={({ key }) => {
              navigate(key);
              if (isMobile) setCollapsed(true);
            }}
            defaultSelectedKeys={[selectedKey]}
            items={[
              {
                key: 'mainMenu',
                label: `${t('layout.menu.mainMenu')}`,
                type: 'group',
                children: [
                  {
                    key: '/dashboard',
                    icon: <LayoutDashboard size={16} />,
                    label: `${t('layout.menu.dashboard')}`,
                  },
                ],
              },
              {
                key: 'management',
                label: `${t('layout.menu.management')}`,
                type: 'group',
                children: [
                  {
                    key: '/rooms',
                    icon: <Building2 size={16} />,
                    label: `${t('layout.menu.rooms')}`,
                  },
                  {
                    key: '/parking',
                    icon: <Car size={16} />,
                    label: `${t('layout.menu.parking')}`,
                  },
                  {
                    key: '/plants',
                    icon: <Leaf size={16} />,
                    label: `${t('layout.menu.plants')}`,
                  },
                  {
                    key: '/reports',
                    icon: <ClipboardList size={16} />,
                    label: `${t('layout.menu.reports')}`,
                  },
                ],
              },
              {
                key: 'services',
                label: `${t('layout.menu.services')}`,
                type: 'group',
                children: [
                  {
                    key: '/coffee',
                    icon: <Coffee size={16} />,
                    label: `${t('layout.menu.coffee')}`,
                  },
                  {
                    key: '/lunch',
                    icon: <UtensilsCrossed size={16} />,
                    label: `${t('layout.menu.lunch')}`,
                  },
                  {
                    key: '/games',
                    icon: <Trophy size={16} />,
                    label: `${t('layout.menu.games')}`,
                  },
                ],
              },
              hasAnyRole(['ROLE_ADMIN', 'ROLE_LUNCH_RESPONSIBLE', 'ROLE_REPORTS_RESPONSIBLE'])
                ? {
                    key: 'system',
                    label: `${t('layout.menu.system')}`,
                    type: 'group',
                    children: [
                      {
                        key: '/configuration',
                        icon: <Settings size={16} />,
                        label: `${t('layout.menu.configuration.title')}`,
                        children: [
                          isAdmin
                            ? {
                                key: '/configuration/rooms',
                                icon: <Building2 size={16} />,
                                label: t('layout.menu.configuration.rooms'),
                              }
                            : null,
                          canManageLunch
                            ? {
                                key: '/configuration/restaurants',
                                icon: <UtensilsCrossed size={16} />,
                                label: t('layout.menu.configuration.restaurants'),
                              }
                            : null,
                          canManageReports
                            ? {
                                key: '/configuration/reporting',
                                icon: <ClipboardList size={16} />,
                                label: t('layout.menu.configuration.reporting'),
                              }
                            : null,
                        ],
                      },
                      isAdmin
                        ? {
                            key: '/usermanagement',
                            icon: <Users size={16} />,
                            label: `${t('layout.menu.usermanagement')}`,
                          }
                        : null,
                    ],
                  }
                : null,
            ]}
          />
          <div className={styles.darkModeSwitchContainer}>
            <Switch
              checked={isDarkMode}
              onChange={onToggleDarkMode}
              checkedChildren={<MoonOutlined />}
              unCheckedChildren={<SunOutlined />}
            />
          </div>
        </div>
      </Sider>
      {!(isMobile && !collapsed) && (
        <Layout>
          <Header className={styles.header}>
            <Button
              type="text"
              icon={<PanelLeft size={16} />}
              onClick={() => setCollapsed(!collapsed)}
              style={{
                fontSize: '16px',
                width: 64,
                height: 64,
              }}
            />
            <MainHeader />
          </Header>
          <Content
            style={{
              padding: 24,
            }}
          >
            <Outlet />
          </Content>
        </Layout>
      )}
    </Layout>
  );
};

export default MainLayout;
