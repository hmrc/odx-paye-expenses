import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import i18n from '../../samples/i18n';
import Claim from '../Claim/index';
import ProtectedRoute from '../../components/HOC/ProtectedRoute';
import AppWrapper from '../../components/AppComponents/AppWrapper';
import Accessibility from '../Claim/AccessibilityPage';
import CookiesDetails from '../Claim/Cookies/index';
import AssistantNoAccessPage from '../Claim/AssistantNoAccessPage';
import Signout from '../Signout';

const AppSelector = () => {
  return !i18n.isInitialized ? null : (
    <Routes>
      <Route path='/' element={<Navigate to='/claim' replace />} />

      {/* Private Routes */}
      <Route path='/claim' element={<ProtectedRoute component={Claim} />} />
      <Route path='/claim/:journey' element={<ProtectedRoute component={Claim} />} />
      <Route
        path='/accessibility'
        element={
          <AppWrapper>
            <Accessibility />
          </AppWrapper>
        }
      />
      <Route
        path='/cookies'
        element={
          <AppWrapper>
            <CookiesDetails />
          </AppWrapper>
        }
      />
      <Route
        path='/affinity-assistant'
        element={
          <AppWrapper>
            <AssistantNoAccessPage />
          </AppWrapper>
        }
      />
      <Route
        path='/signout'
        element={
          <AppWrapper>
            <Signout />
          </AppWrapper>
        }
      />
    </Routes>
  );
};

export default AppSelector;
