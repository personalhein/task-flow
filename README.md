# TaskFlow - Task Management Application

[English](README.en.md) | [မြန်မာဘာသာ](README.md)

TaskFlow သည် **Angular 21** ဖြင့်တည်ဆောက်ထားသော modern, responsive task management application တစ်ခုဖြစ်ပြီး sleek two-column master-detail UI, Angular Signals, real-time reactive state management, skeleton loading UI နှင့် `localStorage` ကိုအသုံးပြုသော offline persistence app တစ်ခုဖြစ်ပါတယ်။

---

## 📚 မာတိကာ

* [Features](#features)
* [Tech Stack](#tech-stack)
* [Architecture](#architecture)
* [Project Structure](#project-structure)
* [Key Design Patterns](#key-design-patterns)
* [Getting Started](#getting-started)
* [Development](#development)
* [Build](#build)
* [Running Tests](#running-tests)
* [Storage & Persistence](#storage--persistence)
* [Keyboard Shortcuts](#keyboard-shortcuts)
* [API Integration (Reserved)](#api-integration-reserved)
* [Future Enhancements](#future-enhancements)

---

## 🚀 Features

* **Two-Column Layout** — ဘယ်ဘက်မှာ Task List၊ ညာဘက်မှာ Detail View (Mobile မှာ toggle ပြောင်းနိုင်)
* **Real-Time Reactive UI** — Angular Signals ဖြင့် instant update
* **Skeleton Loading UI** — data load အချိန် shimmer loading animation
* **Offline Support** — `localStorage` ဖြင့် API မလိုဘဲ CRUD အလုပ်လုပ်နိုင်
* **Advanced Filtering** — Category, Priority, Status အလိုက် filter လုပ်နိုင်
* **Search System** — `Ctrl+K` / `Cmd+K` ဖြင့် instant search
* **Undo Delete** — delete ပြီး 5 seconds အတွင်း ပြန်ယူနိုင်
* **Toast Notifications** — user action တိုင်းအတွက် feedback
* **Create/Edit Tasks** — modal form ဖြင့် CRUD
* **Priority Badges** — dynamic color badge
* **Responsive Design** — mobile optimized UI

---

## 🛠️ Tech Stack

| Layer     | Technology      |
| --------- | --------------- |
| Framework | Angular 21      |
| Language  | TypeScript      |
| State     | Angular Signals |
| UI        | Bootstrap 5     |
| Icons     | Bootstrap Icons |
| Testing   | Vitest          |

---

## 🏗️ Architecture

### Component Structure

```
App
├── Navbar
├── TaskList
│   ├── TaskItem
│   └── Detail Panel
├── TaskForm (Modal)
├── SearchOverlay
└── ToastContainer
```

---

### State Management

Application ရဲ့ state အားလုံးကို `TaskService` ထဲမှာ signal အဖြစ်ထားပြီး components တွေက direct read လုပ်ပါသည်။

ဥပမာ —

```ts
tasksSignal = signal<Task[]>([]);
```

---

### Data Flow

```
User Action
   ↓
Component Method
   ↓
TaskService
   ↓
Signal Update
   ↓
UI Auto Update
```

---

## 📁 Project Structure

```
src/
 ├── app/
 │   ├── components/
 │   ├── services/
 │   ├── models/
 │   └── directives/
```

---

## 🧠 Key Design Patterns

### 1. Signal-Based State

subscribe မလိုဘဲ reactive UI:

```ts
tasks = this.taskService.filteredTasks;
```

---

### 2. Computed Filters

filter များ auto update:

```ts
filteredTasks = computed(() => { ... });
```

---

### 3. Form Auto Sync

edit/create mode auto switch:

```ts
effect(() => { ... });
```

---

### 4. Undo Delete Pattern

* delete → UI remove
* 5 seconds wait
* undo ဖြစ်နိုင်

---

### 5. Skeleton Loading

loading UI:

```html
<div class="skeleton-item"></div>
```

---

## ⚙️ Getting Started

### Requirements

* Node.js >= 20
* npm >= 10

### Install

```bash
git clone <repo>
cd task-flow
npm install
```

---

## 💻 Development

```bash
npm start
```

➡ http://localhost:4200

---

## 🏗️ Build

```bash
npm build
```

---

## 🧪 Testing

```bash
npm test
```

---

## 💾 Storage & Persistence

* `localStorage` ကိုအသုံးပြု
* Key → `taskflow_tasks`

### Example Data

```json
{
  "title": "Task Example",
  "priority": "High"
}
```

---

## ⌨️ Keyboard Shortcuts

| Key    | Action       |
| ------ | ------------ |
| Ctrl+K | Search Open  |
| Esc    | Close Search |

---

## 🔌 API Integration

နောက်ပိုင်း API ချိတ်နိုင်ရန် structure အဆင်သင့်ရှိပြီးသား။

---

## 🔮 Future Enhancements

* Drag & Drop
* Dark Mode
* Export/Import
* PWA Support
* Multi-user System

---
