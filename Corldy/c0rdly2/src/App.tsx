/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Layout } from './components/Layout';
import { LandingPage } from './pages/LandingPage';
import { ClientPortal } from './pages/ClientPortal';
import { ClientForm } from './pages/ClientForm';
import { AdminDashboard } from './pages/AdminDashboard';
import { AdminFormBuilder } from './pages/AdminFormBuilder';
import { AdminSubmissions } from './pages/AdminSubmissions';

const queryClient = new QueryClient();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<LandingPage />} />
            <Route path="portal" element={<ClientPortal />} />
            <Route path="portal/form/:formId" element={<ClientForm />} />
            <Route path="admin" element={<AdminDashboard />} />
            <Route path="admin/forms/new" element={<AdminFormBuilder />} />
            <Route path="admin/forms/:formId" element={<AdminFormBuilder />} />
            <Route path="admin/submissions" element={<AdminSubmissions />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
