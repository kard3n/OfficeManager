import React, { useState } from 'react';
import { ConfigProvider, theme } from 'antd';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from '@/app/layout/MainLayout';
import DashboardPage from '@/features/dashboard/DashboardPage.tsx';
import RoomsPage from '@/features/rooms/RoomsPage.tsx';
import ParkingPage from '@/features/parking/ParkingPage.tsx';
import PlantsPage from '@/features/plants/PlantsPage.tsx';
import ReportsPage from '@/features/reporting/ReportsPage.tsx';
import CoffeePage from '@/features/coffee/CoffeePage.tsx';
import LunchPage from '@/features/lunch/LunchPage.tsx';
import GamesPage from '@/features/games/GamesPage.tsx';
import { ProtectedRoute } from '@/auth/ProtectedRoute.tsx';
import { AuthProvider } from '@/auth/AuthProvider.tsx';
import { LoginPage } from '@/auth/LoginPage.tsx';
import { UserProvider } from '@/common/contexts/UserContext';
import RoomsConfigurationPage from '@/features/configuration/rooms/RoomsConfigurationPage.tsx';
import ReportingConfigurationPage from '@/features/configuration/reporting/ReportingConfigurationPage.tsx';
import ProfilePage from '@/features/profile/ProfilePage.tsx';
import RestaurantsConfigurationPage from '@/features/configuration/restaurants/RestaurantsConfigurationPage.tsx';
import GuestOrderPage from '@/features/lunch/GuestOrderPage.tsx';
import RoleGuard from '@/auth/RoleGuard.tsx';
import UserManagementPage from '@/features/usermanagement/UserManagementPage.tsx';

export const App: React.FC = () => {
  const [isDarkMode, setDarkMode] = useState(false);
  const { defaultAlgorithm, darkAlgorithm } = theme;

  return (
    <BrowserRouter>
      <ConfigProvider
        theme={{
          cssVar: true,
          algorithm: isDarkMode ? darkAlgorithm : defaultAlgorithm,
          token: {
            colorPrimary: '#2563eb',
            colorPrimaryBg: '#2563EB1A',
          },
          components: {
            Menu: {
              activeBarBorderWidth: 0,
            },
          },
        }}
      >
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/"
            element={
              <AuthProvider>
                <UserProvider>
                  <ProtectedRoute>
                    <MainLayout
                      isDarkMode={isDarkMode}
                      onToggleDarkMode={() => setDarkMode(!isDarkMode)}
                    />
                  </ProtectedRoute>
                </UserProvider>
              </AuthProvider>
            }
          >
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route
              path="dashboard"
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route path="rooms" element={<RoomsPage />} />
            <Route path="parking" element={<ParkingPage />} />
            <Route path="plants" element={<PlantsPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="coffee" element={<CoffeePage />} />
            <Route path="lunch" element={<LunchPage />} />
            <Route path="games" element={<GamesPage />} />
            <Route path="configuration">
              <Route
                path="rooms"
                element={
                  <RoleGuard allowedRoles={['ROLE_ADMIN']}>
                    <RoomsConfigurationPage />
                  </RoleGuard>
                }
              />
              <Route
                path="restaurants"
                element={
                  <RoleGuard allowedRoles={['ROLE_ADMIN', 'ROLE_LUNCH_RESPONSIBLE']}>
                    <RestaurantsConfigurationPage />
                  </RoleGuard>
                }
              />
              <Route
                path="reporting"
                element={
                  <RoleGuard allowedRoles={['ROLE_ADMIN', 'ROLE_REPORTS_RESPONSIBLE']}>
                    <ReportingConfigurationPage />
                  </RoleGuard>
                }
              />
            </Route>
            <Route
              path="usermanagement"
              element={
                <RoleGuard allowedRoles={['ROLE_ADMIN']}>
                  <UserManagementPage />
                </RoleGuard>
              }
            />
            <Route path="profile" element={<ProfilePage />} />
          </Route>
          <Route path="lunch/guestOrder/:guestToken" element={<GuestOrderPage />} />
        </Routes>
      </ConfigProvider>
    </BrowserRouter>
  );
};

export default App;
