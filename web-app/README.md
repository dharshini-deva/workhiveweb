# WorkHive Web Application (`web-app`)

A responsive React + Vite + TypeScript web application replicating the WorkHive iOS (`MyFirstProject`) application, connected directly to the existing PHP REST backend (`Workhive_backend-main`) and shared MySQL database (`workhive`).

> **Zero changes** were made to the existing iOS application, PHP backend, or MySQL schema.

---

## 1. Project Overview

WorkHive is a multi-role workforce, project, team, daily-task, leave, and schedule management platform supporting five roles:

- **Admin** — Manage user accounts (create with photo/resume upload, edit, filter, delete) and view role distribution analytics.
- **Director** — Oversee all organization projects, inspect team structures (managers + members), and approve/reject manager requests with comments.
- **Manager** — Create projects, upload project documents, create teams, send budget/resource/timeline requests to Directors, and review employee daily task submissions.
- **HR** — Browse the employee/manager directory, inspect individual profiles, and approve/reject/delete employee leave requests.
- **Employee** — View assigned projects and daily task logs, submit daily task updates, manage one-time/repeating reminders, apply for leave, and chat with the WorkHive AI Assistant.

---

## 2. Technology Stack

- **Frontend**: React 19, TypeScript, Vite
- **Routing**: `react-router-dom` with `React.lazy()` + `Suspense` route-based code splitting
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`), WorkHive brand tokens (`#FDB913` amber accent, `#F8F9FA` surface, `Inter` typography)
- **HTTP Client**: Axios (centralized client with JSON / `FormData` / multipart helpers & error normalization)
- **Charts**: Recharts (Admin user role distribution)
- **Icons**: Lucide React

---

## 3. System Architecture

```text
Existing iOS App (SwiftUI) ──┐
                             ├──► Existing PHP REST APIs (Workhive_backend-main) ──► Shared MySQL (`workhive`)
New React + Vite Web App  ───┘
```

During local development, Vite proxies `/api/*` and `/uploads/*` to `VITE_BACKEND_ORIGIN` (default `http://localhost/Workhive_backend-main`) so the browser avoids CORS blocks without modifying the PHP scripts.

---

## 4. Folder Structure

```text
web-app/
├── .env / .env.example
├── index.html
├── vite.config.ts
└── src/
    ├── components/ui/      # Reusable Button, FormFields, Card/Badge/StatCard, Avatar, Modal, FilePicker, Logo, States
    ├── hooks/              # useDebounce
    ├── layouts/            # AppLayout (responsive sidebar + header + mobile drawer + mobile bottom tabs)
    ├── pages/
    │   ├── public/         # LandingPage, LoginPage
    │   ├── shared/         # NotificationsPage, ProfilePage
    │   ├── admin/          # AdminDashboardPage, CreateAccountPage, EditUserPage
    │   ├── director/       # DirectorDashboardPage, DirectorProjectsPage, DirectorTeamsPage
    │   ├── manager/        # ManagerDashboardPage, ManagerProjectsPage, CreateProjectPage, ManagerTeamsPage, CreateTeamPage, ManagerSendRequestPage, ManagerTaskReviewPage
    │   ├── hr/             # HrDashboardPage, HrEmployeesPage, HrEmployeeDetailPage, HrLeavesPage
    │   └── employee/       # EmployeeDashboardPage, EmployeeProjectsPage, UpdateTaskPage, EmployeeSchedulePage, EmployeeLeavePage, EmployeeChatbotPage
    ├── routes/             # ProtectedRoute
    ├── services/           # apiClient, authService, adminService, directorService, managerService, hrService, employeeService, notificationService, aiService
    ├── store/              # AuthContext, ToastContext
    ├── types/              # TypeScript interfaces matching PHP JSON contracts
    └── utils/              # format.ts (validation, media URL normalization, date/currency/status helpers)
```

---

## 5. iOS vs Web Feature Comparison

| Feature / Module | iOS App (`MyFirstProject`) | React Web App (`web-app`) | Backend Endpoint |
| :--- | :--- | :--- | :--- |
| Welcome / Landing | `AppHomePageView.swift` | `LandingPage.tsx` | — |
| Role-based Login | `LoginPAge.swift` | `LoginPage.tsx` | `POST login.php` (form-data) |
| Admin User List & Filter | `AdminDashboard.swift` | `AdminDashboardPage.tsx` (+ Recharts chart & search) | `GET admin_fetch_users.php` |
| Admin Create Account + Uploads | `AdminCreateProfile.swift` | `CreateAccountPage.tsx` | `POST create_user.php` (multipart) |
| Admin Edit User | `AdminEditUserView.swift` | `EditUserPage.tsx` | `POST admin_update_user.php` (form-data) |
| Admin Delete User | `AdminDashBoardViewModel.swift` | Confirm dialog on Dashboard | `POST admin_delete_user.php` (JSON) |
| Director Projects | `DirProject.swift` | `DirectorProjectsPage.tsx` | `GET get_director_projects.php` |
| Director Teams & Detail | `DirTeam.swift` / `DirTeamView.swift` | `DirectorTeamsPage.tsx` (+ modal detail) | `GET get_director_teams.php`, `get_director_team_detail.php` |
| Director Request Approvals | `DirDashboard.swift` | `DirectorDashboardPage.tsx` (+ comment modal) | `GET get_director_requests.php`, `POST process_manager_request.php` |
| Manager Dashboard & Pending Tasks | `ManDashBoard.swift` | `ManagerDashboardPage.tsx` | `GET get_manager_projects.php`, `manager_get_pending_tasks.php` |
| Manager Review Task | `ManagerTaskDetailView.swift` | `ManagerTaskReviewPage.tsx` | `POST manager_review_task.php` |
| Manager Create Project | `CreateProject.swift` | `CreateProjectPage.tsx` | `POST create_project.php` |
| Manager Upload Project File | Backend available | `ManagerProjectsPage.tsx` modal | `POST upload_project_file.php` (multipart) |
| Manager Teams & Create Team | `ManTeamsOverView.swift`, `CreateTeam.swift` | `ManagerTeamsPage.tsx`, `CreateTeamPage.tsx` | `GET get_manager_teams.php`, `POST get_users.php`, `POST create_team.php` |
| Manager Send Request | `Manrequest.swift` | `ManagerSendRequestPage.tsx` | `POST create_manager_request.php` |
| HR Dashboard & Directory | `HrDashBoard.swift`, `HrEmployee.swift` | `HrDashboardPage.tsx`, `HrEmployeesPage.tsx` (real user name) | `GET get_hr.php` |
| HR Employee Detail | `HrEmployeeDetailView.swift` | `HrEmployeeDetailPage.tsx` | `GET get_hr.php?employee_id=` |
| HR Leave Processing | `HrLeave.swift` | `HrLeavesPage.tsx` | `GET get_pending_leaves.php`, `POST process_leave_request.php` |
| Employee Dashboard | `EmpDashBoard.swift` | `EmployeeDashboardPage.tsx` | `get_employee_projects.php`, `get_employee_daily_tasks.php`, `get_employee_reminders.php` |
| Employee Projects & Task Logs | `EmptasKView.swift` | `EmployeeProjectsPage.tsx` (with date picker) | `GET get_employee_projects.php`, `get_employee_daily_tasks.php` |
| Employee Update Daily Task | `UpdateTask.swift` | `UpdateTaskPage.tsx` | `POST employee_add_daily_task.php` |
| Employee Schedule & Reminders | `EmpSchedule.swift`, `addremainder.swift` | `EmployeeSchedulePage.tsx` (+ Add Reminder modal) | `GET get_employee_reminders.php`, `POST add_reminder.php` (JSON) |
| Employee Leave Request | `Leavereq.swift` (static fields on iOS) | `EmployeeLeavePage.tsx` (interactive dates + auto duration) | `POST create_leave_request.php` |
| Notifications (all roles except Admin) | `*Noti.swift` | `NotificationsPage.tsx` | `GET get_notifications.php` |
| Profile (all roles) | `*Profile.swift` | `ProfilePage.tsx` | `POST get_profile.php`, `POST admin_update_user.php` (Admin) |
| AI Assistant Chatbot | `Employee/chatbot/chatbot.swift` | `EmployeeChatbotPage.tsx` (no hardcoded key!) | OpenRouter API via `VITE_OPENROUTER_API_KEY` |

---

## 6. Database Integration Overview

Use the **February 2026** SQL dump inside `Workhive_backend-main/workhive (3).sql` (not the older December 2025 dump, which lacked `daily_tasks`, `reminders`, `admin_profile`, `notifications.sender_id`, and had `'Employe'` misspelled).

Tables: `admin_profile`, `daily_tasks`, `leave_requests`, `manager_requests`, `notifications`, `projects`, `project_assignments`, `project_files`, `reminders`, `teams`, `team_members`, `users`.

---

## 7. AI Assistant Integration (Step 08)

The iOS app calls OpenRouter (`openai/gpt-4o-mini`) directly using the WorkHive Assistant system prompt. The web app preserves the exact system prompt and UX (quick prompts, typing state, retry on error), **without hardcoding the API key** from `openRouter.swift`.

- Set `VITE_OPENROUTER_API_KEY` in `web-app/.env` to enable it locally.
- For production, move the OpenRouter request into a server-side PHP proxy endpoint so no API key is shipped to browsers.
- No separate SLM or RAG pipeline exists in the existing workspace, so none was invented.

---

## 8. Environment Variables

Copy `.env.example` to `.env`:

```env
VITE_API_BASE_URL=/api
VITE_BACKEND_ORIGIN=http://localhost/Workhive_backend-main
VITE_MEDIA_BASE_URL=/uploads
VITE_OPENROUTER_API_KEY=
VITE_OPENROUTER_MODEL=openai/gpt-4o-mini
```

---

## 9. Installation & Execution

```bash
# 1. Start Apache & MySQL (e.g., via XAMPP) and place Workhive_backend-main in htdocs/
# 2. Import Workhive_backend-main/workhive (3).sql into MySQL database `workhive`
# 3. Install dependencies and start the React dev server
cd web-app
npm install
npm run dev
```

Visit `http://localhost:5173`.

---

## 10. Production Build & Deployment

```bash
npm run build
```

Deploy the generated `dist/` folder to any static host (Nginx, Apache, Vercel, Netlify). Set `VITE_API_BASE_URL` and `VITE_MEDIA_BASE_URL` to your deployed PHP backend URL and configure CORS headers (`Access-Control-Allow-Origin`, `Access-Control-Allow-Headers`, `Access-Control-Allow-Methods`) on the PHP backend or serve both from the same domain via reverse proxy.

---

## 11. Testing & Verification Status

- **TypeScript type-check (`npx tsc --noEmit`)**: Verified after build (see final report).
- **Production build (`npm run build`)**: Verified after build (see final report).
- **Live PHP + MySQL cross-platform runtime testing (Step 10)**: **Not executed in this environment** because PHP and MySQL/XAMPP are not installed on this machine. Run cross-platform tests once Apache + MySQL + `Workhive_backend-main` are running locally.

---

## 12. Known Backend & Security Limitations (Unmodified Per Instructions)

1. **No CORS headers** in any PHP script — solved in dev via Vite proxy; must be configured in Apache/Nginx/PHP for cross-origin production deployments.
2. **Hardcoded `$baseUrl`** in `get_notifications.php` (`http://localhost/myworkhive/`) — normalized automatically on the web frontend in `resolveMediaUrl()`.
3. **Plaintext passwords & no JWT/session token** in `login.php` and `create_user.php` — backend stores/compares plaintext passwords and does not return signed tokens.
4. **Hardcoded OpenRouter API key** exists in the iOS source (`Employee/chatbot/openRouter.swift`) — **do not** reuse that key publicly; rotate it and proxy AI requests server-side.
5. **No forgot-password / OTP / self-registration endpoints** exist in the PHP backend (only Admin creates accounts via `create_user.php`).
6. **`create_admin_profile.php`** is an empty file (0 bytes) and unused.
7. **Media upload note**: `upload_project_file.php` works for attaching documents, though there is no `get_project_files.php` endpoint to list uploaded files in the existing backend.
8. **iOS `dirCreateNoti.swift` / `MancreateNoti.swift`** have no corresponding PHP endpoint to send arbitrary custom notifications; notifications are generated automatically by backend actions (leave decisions, manager requests, task reviews).
