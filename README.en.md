# TaskFlow

[English](README.en.md) | [မြန်မာဘာသာ](README.md)

A modern, responsive task management application built with **Angular 21**, featuring a sleek two-column master-detail interface, real-time reactive state management with Signals, skeleton loading UI, and full offline persistence via `localStorage`.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
  - [Component Tree](#component-tree)
  - [State Management](#state-management)
  - [Data Flow](#data-flow)
- [Project Structure](#project-structure)
- [Key Design Patterns](#key-design-patterns)
- [Getting Started](#getting-started)
- [Development](#development)
- [Build](#build)
- [Running Tests](#running-tests)
- [Storage & Persistence](#storage--persistence)
- [Keyboard Shortcuts](#keyboard-shortcuts)
- [API Integration (Reserved)](#api-integration-reserved)
- [Future Enhancements](#future-enhancements)

---

## Features

- **Two-Column Master-Detail Layout** — Task list on the left, detail view on the right; fully responsive with list/detail toggle on mobile
- **Real-Time Reactive UI** — Powered entirely by Angular Signals for zero-subscription reactivity
- **Skeleton Loading UI** — Animated shimmer skeleton displayed during initial data load
- **Offline-First Persistence** — All CRUD operations persist to `localStorage`; no API dependency required
- **Advanced Filtering** — Filter by category (All / Starred / Completed), priority, and status simultaneously
- **Full-Text Search** — Instant search overlay with keyboard navigation (`Ctrl+K` / `Cmd+K`)
- **Undo Delete** — 5-second grace period with toast notification "UNDO" button before permanent deletion
- **Toast Notifications** — Contextual feedback for every action with auto-dismiss
- **Create / Edit Tasks** — Modal-based form with reactive form validation
- **Priority Badges** — Dynamic color-coded badges via custom directive
- **Responsive Design** — Bootstrap 5 grid with mobile-optimized sidebar drawer

---

## Tech Stack

| Layer         | Technology                    | Version  |
|---------------|-------------------------------|----------|
| Framework     | Angular (Standalone)          | 21.1.0   |
| Language      | TypeScript                    | 5.9.2    |
| Build System  | @angular/build (ESBuild)      | 21.1.1   |
| State         | Angular Signals               | Native   |
| Forms         | Reactive Forms                | Native   |
| UI Framework  | Bootstrap                     | 5.3.8    |
| Icons         | Bootstrap Icons               | 1.13.1   |
| HTTP          | Angular HttpClient + RxJS     | 7.8.0    |
| Testing       | Vitest + jsdom                | 4.0.8    |

---

## Architecture

### Component Tree

```
App (app-root)
├── Navbar (inline in app.html)
│   ├── Brand
│   ├── Filter Tabs (All / Starred / Completed)
│   ├── Search Button
│   └── New Task FAB Button
├── Sidebar Drawer (mobile)
├── TaskListComponent
│   ├── Filter Dropdowns (Priority / Status)
│   ├── SkeletonLoader (shown during isLoadingTasks)
│   ├── TaskItemComponent × N
│   └── Detail Panel
│       ├── Task Info
│       ├── Edit / Delete Buttons
│       └── ConfirmModalComponent (on delete)
├── TaskFormComponent (modal overlay)
├── SearchOverlayComponent (full-screen overlay)
└── ToastContainerComponent (fixed bottom-right)
```

### State Management

The application uses a **singleton service-based signal architecture**. All state lives in `TaskService` (`providedIn: 'root'`) and components read signals directly — no `async` pipes, no `subscribe()`, no boilerplate.

| Signal               | Type              | Purpose                              |
|----------------------|-------------------|--------------------------------------|
| `tasksSignal`        | `signal<Task[]>`  | Source of truth for all tasks        |
| `isLoadingTasks`     | `signal<boolean>` | Drives skeleton loading visibility   |
| `filteredTasks`      | `computed<Task[]>`| Reactive filter computation          |
| `searchQuery`        | `signal<string>`  | Search text                          |
| `isSearchOpen`       | `signal<boolean>` | Search overlay visibility            |
| `isDrawerOpen`       | `signal<boolean>` | Mobile sidebar visibility            |
| `currentFilter`      | `signal<FilterType>` | ALL / STARRED / COMPLETED        |
| `selectedTask`       | `signal<Task \| null>` | Detail view selection           |
| `priorityFilter`     | `signal<PriorityFilter>` | Priority dropdown state        |
| `statusFilter`       | `signal<StatusFilter>` | Status dropdown state            |
| `isModalOpen`        | `signal<boolean>` | Task form modal visibility           |
| `currentEditingTask` | `signal<Task \| null>` | Task being edited (null = create) |
| `pendingTask`        | `signal<Task \| null>` | Deleted task held for undo      |

### Data Flow

```
┌─────────────────────────────────────────────┐
│              User Action                     │
│  (click, type, submit, toggle, delete)       │
└──────────────────┬──────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────┐
│         Component Method Call                │
│  (e.g., selectTask(), addTask(), etc.)       │
└──────────────────┬──────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────┐
│        TaskService Method                    │
│  Mutates signals + saves to localStorage     │
└──────────────────┬──────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────┐
│   Signal Auto-Updates All Consumers          │
│   (Templates, computed signals, effects)     │
└─────────────────────────────────────────────┘
```

---

## Project Structure

```
task-flow/
├── angular.json                    # Angular CLI configuration
├── package.json                    # Dependencies and scripts
├── tsconfig.json                   # TypeScript base config
├── tsconfig.app.json               # App-specific TS config
├── tsconfig.spec.json              # Test-specific TS config
├── .gitignore
├── README.md
│
├── public/
│   └── favicon.ico
│
└── src/
    ├── index.html                  # HTML entry point
    ├── main.ts                     # Bootstrap entry point
    ├── styles.css                  # Global styles (scrollbar, fonts, bg)
    │
    ├── environments/
    │   ├── environment.ts          # Production config (API URL)
    │   └── environment.development.ts  # Dev config (API URL)
    │
    └── app/
        ├── app.ts                  # Root component (orchestrator)
        ├── app.html
        ├── app.css
        ├── app.config.ts           # Application providers (HttpClient, Router)
        ├── app.routes.ts           # Route definitions (empty — SPA)
        ├── app.spec.ts             # Root component tests
        │
        ├── models/
        │   └── task.model.ts       # Task, TaskPriority, TaskStatus interfaces
        │
        ├── directives/
        │   └── priority-badge.directive.ts  # Dynamic badge color directive
        │
        ├── services/
        │   ├── task.service.ts     # Central state + CRUD + localStorage
        │   └── toast.service.ts    # Toast notification manager
        │
        └── components/
            ├── task-list/
            │   ├── task-list.component.ts      # Master-detail view
            │   ├── task-list.component.html
            │   ├── task-list.component.css     # Includes skeleton animation
            │   └── task-list.spec.ts
            │
            ├── task-item/
            │   ├── task-item.component.ts      # Individual task card
            │   ├── task-item.component.html
            │   ├── task-item.component.css
            │   └── task-item.spec.ts
            │
            ├── task-form/
            │   ├── task-form.component.ts      # Create/Edit modal
            │   ├── task-form.component.html
            │   ├── task-form.component.css
            │   └── task-form.spec.ts
            │
            ├── search-overlay/
            │   ├── search-overlay.component.ts # Full-screen search
            │   ├── search-overlay.component.html
            │   ├── search-overlay.component.css
            │   └── search-overlay.spec.ts
            │
            ├── confirm-modal/
            │   ├── confirm-modal.component.ts  # Delete confirmation
            │   ├── confirm-modal.component.html
            │   ├── confirm-modal.component.css
            │   └── confirm-modal.spec.ts
            │
            └── toast-container/
                ├── toast-container.component.ts # Toast display + undo
                ├── toast-container.component.html
                ├── toast-container.component.css
                └── toast-container.spec.ts
```

---

## Key Design Patterns

### 1. Signal-Based Reactive State

All state mutations are synchronous signal updates. The template layer auto-reacts without subscriptions:

```typescript
// Service
tasksSignal = signal<Task[]>([]);

// Component — direct reference (no subscribe, no async pipe)
tasks = this.taskService.filteredTasks;

// Template — auto-updates when signal changes
<div *ngFor="let t of tasks()">
```

### 2. Computed Signals for Derived State

Filters compose reactively. Changing any filter instantly recalculates:

```typescript
filteredTasks = computed(() => {
    let tasks = this.tasksSignal();
    // Category filter → Priority filter → Status filter → Search
    if (catFilter === 'STARRED') tasks = tasks.filter(t => t.isStarred);
    if (pFilter !== 'All') tasks = tasks.filter(t => t.priority === pFilter);
    if (sFilter !== 'All') tasks = tasks.filter(t => t.status === sFilter);
    if (query) tasks = tasks.filter(t => /* title/description match */);
    return tasks;
});
```

### 3. Effect-Driven Form Sync

The `TaskFormComponent` uses `effect()` to watch `currentEditingTask` and automatically populate or reset the form:

```typescript
effect(() => {
    const task = this.taskService.currentEditingTask();
    if (task) {
        this.isEditMode = true;
        this.taskForm.patchValue(task);
    } else {
        this.isEditMode = false;
        this.taskForm.reset({ priority: 'Medium', status: 'Todo' });
    }
});
```

### 4. Undo-with-Delay Pattern

Delete operations use a two-phase commit with `setTimeout`:

1. Remove from UI immediately
2. Store in `pendingTask` signal
3. Show toast with "UNDO" button
4. After 5s: permanently delete from `localStorage`
5. If UNDO clicked: restore from `pendingTask`, cancel timeout

### 5. Skeleton Loading

A shimmer-animated skeleton displays while `isLoadingTasks` is `true`:

```html
<ng-container *ngIf="taskService.isLoadingTasks(); else taskListContent">
    <div class="skeleton-item" *ngFor="let i of [1,2,3,4,5,6]">
        <div class="skeleton-line skeleton-title"></div>
        <div class="skeleton-line skeleton-description"></div>
        <div class="d-flex justify-content-between">
            <div class="skeleton-badge"></div>
            <div class="skeleton-badge"></div>
        </div>
    </div>
</ng-container>
```

---

## Getting Started

### Prerequisites

- **Node.js** >= 20.x
- **npm** >= 10.x

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd task-flow

# Install dependencies
npm install
```

---

## Development

```bash
# Start development server with hot reload
npm start
# or
ng serve
```

The app will be available at `http://localhost:4200`.

---

## Build

```bash
# Production build (optimized, AOT compiled)
npm build
# or
ng build
```

Output is written to `dist/task-manager/`.

---

## Running Tests

```bash
# Run unit tests with Vitest
npm test
```

---

## Storage & Persistence

All data is persisted to `localStorage` under the key `taskflow_tasks`. This provides:

- **Zero-config offline support** — works without any backend
- **Instant load** — no network latency on subsequent visits
- **Data durability** — survives page refreshes and browser restarts
- **Simple migration path** — when API integration is enabled, the `initializeTasks()` method can switch from localStorage to HTTP with minimal changes

### localStorage Schema

Tasks are serialized as JSON:

```json
[
  {
    "id": 1714579200000,
    "title": "Design System Update",
    "description": "Migrate to Bootstrap 5",
    "priority": "High",
    "status": "In Progress",
    "isStarred": true,
    "createdAt": "2025-01-01T00:00:00.000Z"
  }
]
```

### Clearing Local Data

```javascript
// In browser console:
localStorage.removeItem('taskflow_tasks')
```

---

## Keyboard Shortcuts

| Shortcut       | Action                        |
|----------------|-------------------------------|
| `Ctrl+K`       | Open search overlay           |
| `Cmd+K` (Mac)  | Open search overlay           |
| `Esc`          | Close search overlay          |
| `Arrow Up/Down`| Navigate search results       |
| `Enter`        | Select highlighted result     |

---

## API Integration (Reserved)

The application is architected for seamless API integration. All API-related code is preserved in commented blocks within `task.service.ts`:

### Endpoints (Planned)

| Method | Endpoint              | Purpose          |
|--------|-----------------------|------------------|
| POST   | `/GetAllTasks`        | Fetch all tasks  |
| POST   | `/SaveTask`           | Create new task  |
| POST   | `/UpdateTask`         | Update task      |
| DELETE | `/DeleteTask/:id`     | Delete task      |

### Switching to API

To enable API integration:

1. Uncomment the API methods in `task.service.ts`
2. Update `API_BASE_URL` in `src/environments/environment.ts`
3. Replace the localStorage `initializeTasks()` call with `fetchTasksFromAPI()`
4. Swap `saveToLocalStorage()` calls with corresponding HTTP requests in each CRUD method

The service abstraction ensures that component code requires zero changes when switching storage backends.

---

## Future Enhancements

- [ ] **Drag & Drop** — Reorder tasks and change status via drag-and-drop
- [ ] **Tags/Labels** — Add custom tags for cross-category organization
- [ ] **Due Dates** — Add date picker with overdue highlighting
- [ ] **Export/Import** — JSON or CSV export of all tasks
- [ ] **Dark Mode** — Theme toggle with CSS custom properties
- [ ] **Service Worker** — Full PWA capabilities with background sync
- [ ] **Real API Integration** — Uncomment and activate HTTP endpoints
- [ ] **Pagination** — Load tasks in chunks for large datasets
- [ ] **Task Dependencies** — Link related tasks with parent/child relationships
- [ ] **User Authentication** — Multi-user support with per-user data isolation
