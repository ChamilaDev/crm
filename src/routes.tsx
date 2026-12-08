import { createBrowserRouter, Navigate } from "react-router-dom"
import { AppShell } from "@/components/layout/AppShell"
import { NotFoundPage } from "@/components/layout/NotFoundPage"
import { RequireSession } from "@/components/layout/RequireSession"
import { workflow } from "@/data/mock-data"
import { ActivitiesPage } from "@/features/activities/ActivitiesPage"
import { AnalyticsPage } from "@/features/analytics/AnalyticsPage"
import { AssistantPage } from "@/features/assistant/AssistantPage"
import { LoginPage } from "@/features/auth/LoginPage"
import { CompaniesPage } from "@/features/companies/CompaniesPage"
import { ContactDetailPage } from "@/features/contacts/ContactDetailPage"
import { ContactsPage } from "@/features/contacts/ContactsPage"
import { DealsPage } from "@/features/deals/DealsPage"
import { HomePage } from "@/features/home/HomePage"
import { InboxPage } from "@/features/inbox/InboxPage"
import { KitPage } from "@/features/kit/KitPage"
import { MeetingsPage } from "@/features/meetings/MeetingsPage"
import { DataSettingsPage } from "@/features/settings/DataSettingsPage"
import { TasksPage } from "@/features/tasks/TasksPage"
import { WorkflowPage } from "@/features/workflows/WorkflowPage"

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  // Developer page: every common component in light and dark. Outside the shell.
  { path: "/kit", element: <KitPage /> },
  {
    // The workspace opens on /login until you sign in (a browser flag, not real auth).
    element: <RequireSession />,
    children: [
      {
        element: <AppShell />,
        children: [
          { path: "/", element: <HomePage /> },
          { path: "/contacts", element: <ContactsPage /> },
          { path: "/contacts/:id", element: <ContactDetailPage /> },
          { path: "/companies", element: <CompaniesPage /> },
          { path: "/deals", element: <DealsPage /> },
          { path: "/tasks", element: <TasksPage /> },
          { path: "/inbox", element: <InboxPage /> },
          { path: "/meetings", element: <MeetingsPage /> },
          { path: "/activities", element: <ActivitiesPage /> },
          { path: "/workflows", element: <Navigate to={`/workflows/${workflow.id}`} replace /> },
          { path: "/workflows/:id", element: <WorkflowPage /> },
          { path: "/analytics", element: <AnalyticsPage /> },
          { path: "/assistant", element: <AssistantPage /> },
          { path: "/settings", element: <Navigate to="/settings/data" replace /> },
          { path: "/settings/:section", element: <DataSettingsPage /> },
          { path: "*", element: <NotFoundPage /> },
        ],
      },
    ],
  },
])
