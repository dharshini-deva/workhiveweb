import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './store/AuthContext';
import { ToastProvider } from './store/ToastContext';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { AppLayout } from './layouts/AppLayout';
import { CardsSkeleton, ListSkeleton } from './components/ui/States';

// Lazy-loaded pages for route-based code splitting
const LandingPage = lazy(() => import('./pages/public/LandingPage'));
const LoginPage = lazy(() => import('./pages/public/LoginPage'));

const NotificationsPage = lazy(() => import('./pages/shared/NotificationsPage'));
const ProfilePage = lazy(() => import('./pages/shared/ProfilePage'));

const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'));
const CreateAccountPage = lazy(() => import('./pages/admin/CreateAccountPage'));
const EditUserPage = lazy(() => import('./pages/admin/EditUserPage'));

const DirectorDashboardPage = lazy(() => import('./pages/director/DirectorDashboardPage'));
const DirectorProjectsPage = lazy(() => import('./pages/director/DirectorProjectsPage'));
const DirectorTeamsPage = lazy(() => import('./pages/director/DirectorTeamsPage'));

const ManagerDashboardPage = lazy(() => import('./pages/manager/ManagerDashboardPage'));
const ManagerProjectsPage = lazy(() => import('./pages/manager/ManagerProjectsPage'));
const CreateProjectPage = lazy(() => import('./pages/manager/CreateProjectPage'));
const ManagerTeamsPage = lazy(() => import('./pages/manager/ManagerTeamsPage'));
const CreateTeamPage = lazy(() => import('./pages/manager/CreateTeamPage'));
const ManagerSendRequestPage = lazy(() => import('./pages/manager/ManagerSendRequestPage'));
const ManagerTaskReviewPage = lazy(() => import('./pages/manager/ManagerTaskReviewPage'));

const HrDashboardPage = lazy(() => import('./pages/hr/HrDashboardPage'));
const HrEmployeesPage = lazy(() => import('./pages/hr/HrEmployeesPage'));
const HrEmployeeDetailPage = lazy(() => import('./pages/hr/HrEmployeeDetailPage'));
const HrLeavesPage = lazy(() => import('./pages/hr/HrLeavesPage'));

const EmployeeDashboardPage = lazy(() => import('./pages/employee/EmployeeDashboardPage'));
const EmployeeProjectsPage = lazy(() => import('./pages/employee/EmployeeProjectsPage'));
const UpdateTaskPage = lazy(() => import('./pages/employee/UpdateTaskPage'));
const EmployeeSchedulePage = lazy(() => import('./pages/employee/EmployeeSchedulePage'));
const EmployeeLeavePage = lazy(() => import('./pages/employee/EmployeeLeavePage'));
const EmployeeChatbotPage = lazy(() => import('./pages/employee/EmployeeChatbotPage'));

function RouteFallback() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6">
      <CardsSkeleton count={3} />
      <ListSkeleton rows={3} />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              {/* Public */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />

              {/* Admin */}
              <Route element={<ProtectedRoute allowedRoles={['Admin']} />}>
                <Route path="/admin" element={<AppLayout />}>
                  <Route index element={<AdminDashboardPage />} />
                  <Route path="create-account" element={<CreateAccountPage />} />
                  <Route path="users/:userId/edit" element={<EditUserPage />} />
                  <Route path="profile" element={<ProfilePage />} />
                </Route>
              </Route>

              {/* Director */}
              <Route element={<ProtectedRoute allowedRoles={['Director']} />}>
                <Route path="/director" element={<AppLayout />}>
                  <Route index element={<DirectorDashboardPage />} />
                  <Route path="projects" element={<DirectorProjectsPage />} />
                  <Route path="teams" element={<DirectorTeamsPage />} />
                  <Route path="notifications" element={<NotificationsPage />} />
                  <Route path="profile" element={<ProfilePage />} />
                </Route>
              </Route>

              {/* Manager */}
              <Route element={<ProtectedRoute allowedRoles={['Manager']} />}>
                <Route path="/manager" element={<AppLayout />}>
                  <Route index element={<ManagerDashboardPage />} />
                  <Route path="projects" element={<ManagerProjectsPage />} />
                  <Route path="projects/new" element={<CreateProjectPage />} />
                  <Route path="teams" element={<ManagerTeamsPage />} />
                  <Route path="teams/new" element={<CreateTeamPage />} />
                  <Route path="requests/new" element={<ManagerSendRequestPage />} />
                  <Route path="tasks/:taskId" element={<ManagerTaskReviewPage />} />
                  <Route path="notifications" element={<NotificationsPage />} />
                  <Route path="profile" element={<ProfilePage />} />
                </Route>
              </Route>

              {/* HR */}
              <Route element={<ProtectedRoute allowedRoles={['HR']} />}>
                <Route path="/hr" element={<AppLayout />}>
                  <Route index element={<HrDashboardPage />} />
                  <Route path="employees" element={<HrEmployeesPage />} />
                  <Route path="employees/:employeeId" element={<HrEmployeeDetailPage />} />
                  <Route path="leaves" element={<HrLeavesPage />} />
                  <Route path="notifications" element={<NotificationsPage />} />
                  <Route path="profile" element={<ProfilePage />} />
                </Route>
              </Route>

              {/* Employee */}
              <Route element={<ProtectedRoute allowedRoles={['Employee']} />}>
                <Route path="/employee" element={<AppLayout />}>
                  <Route index element={<EmployeeDashboardPage />} />
                  <Route path="projects" element={<EmployeeProjectsPage />} />
                  <Route path="update-task" element={<UpdateTaskPage />} />
                  <Route path="schedule" element={<EmployeeSchedulePage />} />
                  <Route path="leave" element={<EmployeeLeavePage />} />
                  <Route path="assistant" element={<EmployeeChatbotPage />} />
                  <Route path="notifications" element={<NotificationsPage />} />
                  <Route path="profile" element={<ProfilePage />} />
                </Route>
              </Route>

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
