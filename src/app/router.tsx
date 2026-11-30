import { createBrowserRouter, Navigate } from 'react-router-dom'
import { lazy } from 'react'
import { AppLayout } from '@/components/layout/AppLayout'
import { RequireAuth } from './RequireAuth'
import { NotFoundPage } from './NotFoundPage'
import { RequireRoute } from './RequireRoute'
import { RouteError } from './RouteError'

const AccessPage = lazy(() => import('@/features/auth/AccessPage'))
const RegisterPage = lazy(() => import('@/features/auth/RegisterPage'))
const ForgotPasswordPage = lazy(
  () => import('@/features/auth/ForgotPasswordPage'),
)
const VerifyPinPage = lazy(() => import('@/features/auth/VerifyPinPage'))
const ResetPasswordPage = lazy(
  () => import('@/features/auth/ResetPasswordPage'),
)
const DashboardPage = lazy(() => import('@/features/dashboard/DashboardPage'))
const BoardPage = lazy(() => import('@/features/board/BoardPage'))
const IncidentsPage = lazy(() => import('@/features/incidents/IncidentsPage'))
const StockPage = lazy(() => import('@/features/settings/StockPage'))
const AvisosPage = lazy(() => import('@/features/messaging/AvisosPage'))
const ProfilePage = lazy(() => import('@/features/profile/ProfilePage'))
const PropertiesPage = lazy(() => import('@/features/settings/PropertiesPage'))
const BranchesPage = lazy(() => import('@/features/branches/BranchesPage'))
const ChipsPage = lazy(() => import('@/features/dev/ChipsPage'))
const PatientsPage = lazy(() => import('@/features/patients/PatientsPage'))
const PatientDetailPage = lazy(
  () => import('@/features/patients/PatientDetailPage'),
)
const MedicationsPage = lazy(
  () => import('@/features/medications/MedicationsPage'),
)
const TreatmentsPage = lazy(
  () => import('@/features/treatments/TreatmentsPage'),
)
const ClientRegistrationPage = lazy(
  () => import('@/features/client-registration/ClientRegistrationPage'),
)
const UsersPage = lazy(() => import('@/features/users/UsersPage'))
const CompaniesPage = lazy(() => import('@/features/companies/CompaniesPage'))
const CompanyDetailPage = lazy(
  () => import('@/features/companies/CompanyDetailPage'),
)
const ThresholdsPage = lazy(() => import('@/features/settings/ThresholdsPage'))
const TemplatesPage = lazy(() => import('@/features/settings/TemplatesPage'))
const TasksPage = lazy(() => import('@/features/tasks/TasksPage'))
const MenuPage = lazy(() => import('@/features/menu/MenuPage'))
const RolesPage = lazy(() => import('@/features/roles/RolesPage'))
const AutomationSettingsPage = lazy(
  () => import('@/features/automation/AutomationSettingsPage'),
)
const ConsolidatedDashboardPage = lazy(
  () => import('@/features/consolidated/ConsolidatedDashboardPage'),
)
const TransfersPage = lazy(() => import('@/features/transfers/TransfersPage'))
const TreatmentDetailPage = lazy(
  () => import('@/features/treatments/TreatmentDetailPage'),
)
const ReportsIndexPage = lazy(
  () => import('@/features/reports/ReportsIndexPage'),
)
const ReportPage = lazy(() => import('@/features/reports/ReportPage'))
const DoctorsPage = lazy(() => import('@/features/doctors/DoctorsPage'))
const DoctorDetailPage = lazy(
  () => import('@/features/doctors/DoctorDetailPage'),
)
const MedicalSpecialtiesPage = lazy(
  () => import('@/features/medical-specialties/MedicalSpecialtiesPage'),
)
const MedicalCentersPage = lazy(
  () => import('@/features/medical-centers/MedicalCentersPage'),
)
const HealthConditionsPage = lazy(
  () => import('@/features/health-conditions/HealthConditionsPage'),
)

export const router = createBrowserRouter([
  {
    errorElement: <RouteError />,
    children: [
      { path: '/', element: <Navigate to="/inicio" replace /> },
      { path: '/acceso', element: <AccessPage /> },
      { path: '/registro', element: <RegisterPage /> },
      { path: '/recuperar', element: <ForgotPasswordPage /> },
      { path: '/recuperar/pin', element: <VerifyPinPage /> },
      { path: '/recuperar/nueva-contrasena', element: <ResetPasswordPage /> },
      {
        element: <RequireAuth />,
        children: [
          {
            element: <AppLayout />,
            children: [
              {
                // Only routes the user's role grants (see /me `menu`).
                element: <RequireRoute />,
                children: [
                  { path: '/inicio', element: <DashboardPage /> },
                  {
                    path: '/panel-global',
                    element: <ConsolidatedDashboardPage />,
                  },
                  { path: '/tablero', element: <BoardPage /> },
                  { path: '/traspasos', element: <TransfersPage /> },
                  { path: '/informes', element: <ReportsIndexPage /> },
                  { path: '/informes/:tipo', element: <ReportPage /> },
                  { path: '/incidencias', element: <IncidentsPage /> },
                  { path: '/avisos', element: <AvisosPage /> },
                  { path: '/perfil', element: <ProfilePage /> },
                  { path: '/tareas', element: <TasksPage /> },
                  { path: '/companias', element: <CompaniesPage /> },
                  { path: '/companias/:id', element: <CompanyDetailPage /> },
                  { path: '/pacientes', element: <PatientsPage /> },
                  { path: '/pacientes/:id', element: <PatientDetailPage /> },
                  {
                    path: '/pacientes/:patientId/tratamientos/:id',
                    element: <TreatmentDetailPage />,
                  },
                  { path: '/tratamientos', element: <TreatmentsPage /> },
                  {
                    path: '/registro-cliente',
                    element: <ClientRegistrationPage />,
                  },
                  { path: '/medicamentos', element: <MedicationsPage /> },
                  { path: '/medicos', element: <DoctorsPage /> },
                  { path: '/medicos/:id', element: <DoctorDetailPage /> },
                  {
                    path: '/especialidades',
                    element: <MedicalSpecialtiesPage />,
                  },
                  {
                    path: '/centros-medicos',
                    element: <MedicalCentersPage />,
                  },
                  {
                    path: '/condiciones-salud',
                    element: <HealthConditionsPage />,
                  },
                  { path: '/ajustes/usuarios', element: <UsersPage /> },
                  { path: '/ajustes/sucursales', element: <BranchesPage /> },
                  { path: '/ajustes/umbrales', element: <ThresholdsPage /> },
                  {
                    path: '/ajustes/automatizacion',
                    element: <AutomationSettingsPage />,
                  },
                  { path: '/ajustes/plantillas', element: <TemplatesPage /> },
                  { path: '/ajustes/existencias', element: <StockPage /> },
                  { path: '/ajustes/propiedades', element: <PropertiesPage /> },
                  { path: '/ajustes/roles', element: <RolesPage /> },
                  { path: '/ajustes/menu', element: <MenuPage /> },
                  { path: '/dev/chips', element: <ChipsPage /> },
                ],
              },
            ],
          },
        ],
      },
      { path: '*', element: <NotFoundPage fullScreen /> },
    ],
  },
])
