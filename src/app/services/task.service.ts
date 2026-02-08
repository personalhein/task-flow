import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Task } from '../models/task.model';
import { ToastService } from './toast.service';
import { environment } from '../../environments/environment.development';

// အမျိုးအစားအလိုက် Filter လုပ်ရန် Type သတ်မှတ်ချက်များ
export type FilterType = 'ALL' | 'STARRED' | 'COMPLETED';
export type PriorityFilter = 'All' | 'Low' | 'Medium' | 'High';
export type StatusFilter = 'All' | 'Todo' | 'In Progress' | 'Completed';

const API_BASE_URL = environment.apiUrl;

@Injectable({
    providedIn: 'root'
})
export class TaskService {
    private http = inject(HttpClient);
    private toast = inject(ToastService);

    // --- State Management (Signals) ---
    // App တစ်ခုလုံးရဲ့ Data State များကို Signal များဖြင့် သိမ်းဆည်းထားခြင်း
    private tasksSignal = signal<Task[]>([]);
    private isLoadingTasks = signal<boolean>(false);
    private delayTimeout: any = null; // Undo function အတွက် timeout reference
    private pendingTask = signal<Task | null>(null); // ယာယီဖျက်လိုက်သော task ကိုသိမ်းရန်

    // UI State များကို ထိန်းချုပ်ရန် Signal များ
    searchQuery = signal<string>('');
    isSearchOpen = signal<boolean>(false);
    isDrawerOpen = signal<boolean>(false);
    currentFilter = signal<FilterType>('ALL');
    selectedTask = signal<Task | null>(null);
    priorityFilter = signal<PriorityFilter>('All');
    statusFilter = signal<StatusFilter>('All');

    // Modal (Add/Edit) ထိန်းချုပ်ရန် State များ
    isModalOpen = signal<boolean>(false);
    currentEditingTask = signal<Task | null>(null);

    // --- Computed Signals (Reactive Logic) ---
    // Task list ကို Filter အမျိုးမျိုး (Search, Priority, Status) ပေါ်မူတည်ပြီး Reactive ဖြစ်အောင် တွက်ချက်ပေးခြင်း
    filteredTasks = computed(() => {
        let tasks = this.tasksSignal();
        const query = this.searchQuery().toLowerCase();
        const catFilter = this.currentFilter();
        const pFilter = this.priorityFilter();
        const sFilter = this.statusFilter();

        // Starred သို့မဟုတ် Completed task များသာ သီးသန့်စစ်ထုတ်ခြင်း
        if (catFilter === 'STARRED') {
            tasks = tasks.filter(t => t.isStarred);
        } else if (catFilter === 'COMPLETED') {
            tasks = tasks.filter(t => t.status === 'Completed');
        }

        // Status နှင့် Priority အလိုက် ထပ်မံစစ်ထုတ်ခြင်း
        if (sFilter !== 'All') tasks = tasks.filter(t => t.status === sFilter);
        if (pFilter !== 'All') tasks = tasks.filter(t => t.priority === pFilter);

        // Search Query (ခေါင်းစဉ် သို့မဟုတ် ဖော်ပြချက်) ဖြင့် ရှာဖွေခြင်း
        if (query) {
            tasks = tasks.filter(t =>
                t.title.toLowerCase().includes(query) ||
                t.description.toLowerCase().includes(query)
            );
        }
        return tasks;
    });

    // Filter updates လုပ်ဆောင်ချက်များ
    setPriorityFilter(p: PriorityFilter) { this.priorityFilter.set(p); }
    setStatusFilter(s: StatusFilter) { this.statusFilter.set(s); }

    // အရေးကြီး (Starred) အဖြစ် သတ်မှတ်ထားသော Task များကိုသာ တွက်ချက်ယူခြင်း
    starredTasks = computed(() =>
        this.tasksSignal().filter(t => t.isStarred)
    );

    // --- UI Interactions ---
    // Search bar ဖွင့်/ပိတ်ခြင်း
    toggleSearch(isOpen: boolean) {
        this.isSearchOpen.set(isOpen);
        if (!isOpen) this.searchQuery.set('');
    }

    // Sidebar/Drawer ဖွင့်/ပိတ်ခြင်း
    toggleDrawer() {
        this.isDrawerOpen.update(v => !v);
    }

    // Task ထည့်ရန် သို့မဟုတ် ပြင်ရန် Modal ဖွင့်ခြင်း
    openTaskModal(task: Task | null = null) {
        this.currentEditingTask.set(task);
        this.isModalOpen.set(true);
    }

    // Modal ပိတ်ခြင်း
    closeTaskModal() {
        this.isModalOpen.set(false);
        this.currentEditingTask.set(null);
    }

    // Category Filter ပြောင်းလဲခြင်း
    setFilter(filter: FilterType) {
        this.currentFilter.set(filter);
        this.selectedTask.set(null);
        this.isDrawerOpen.set(false);
    }

    // Task တစ်ခုကို အသေးစိတ်ကြည့်ရန် ရွေးချယ်ခြင်း
    selectTask(task: Task | null) {
        this.selectedTask.set(task);
    }

    // လက်ရှိ Task များထဲမှ Search Query ဖြင့် အမြန်ရှာဖွေခြင်း (Array အနေဖြင့် return ပြန်သည်)
    getSearchResults(query: string): Task[] {
        if (!query.trim()) return [];

        const lowerQuery = query.toLowerCase();
        return this.tasksSignal().filter(task =>
            task.title.toLowerCase().includes(lowerQuery) ||
            task.description.toLowerCase().includes(lowerQuery)
        );
    }

    // --- API Integration (Fetch Tasks) ---
    // App စတင်ချိန်တွင် Task များကို API မှ ခေါ်ယူရန်
    initializeTasks() {
        this.isLoadingTasks.set(true);
        this.fetchTasksFromAPI(0, 10); // ပထမဆုံး task ၁၀ ခုကို ခေါ်ယူခြင်း
    }

    // API သို့ POST Request ပို့၍ Data ရယူခြင်း
    private fetchTasksFromAPI(curRow: number, limitRow: number) {
        const payload = { curRow, limitRow, filterText: '' };

        this.http.post<any>(`${API_BASE_URL}/GetAllTasks`, payload).subscribe({
            next: (response) => {
                const tasks = this.mapApiTasksToModel(response.data);
                this.tasksSignal.set(tasks);
                this.isLoadingTasks.set(false);
            },
            error: (error) => {
                console.error('Failed to fetch tasks from API:', error);
                // API fail ဖြစ်ပါက Mock Data ကို အသုံးပြုရန် (Offline Support)
                this.tasksSignal.set(this.getMockTasks());
                this.isLoadingTasks.set(false);
                this.toast.show('Using offline data', 'info');
            }
        });
    }

    // API မှလာသော Data Format ကို ကိုယ့် App ရဲ့ Task Model သို့ ပြောင်းလဲခြင်း
    private mapApiTasksToModel(apiTasks: any[]): Task[] {
        return apiTasks.map(task => ({
            id: task.taskId,
            title: task.title,
            description: '', // API မှာ description မပါပါက empty string ထားသည်
            priority: task.priority as 'Low' | 'Medium' | 'High',
            status: this.normalizeStatus(task.status),
            isStarred: false,
            createdAt: new Date()
        }));
    }

    // Status စာသားများကို App standard format ဖြစ်အောင် ညှိယူခြင်း
    private normalizeStatus(apiStatus: string): 'Todo' | 'In Progress' | 'Completed' {
        const statusMap: { [key: string]: 'Todo' | 'In Progress' | 'Completed' } = {
            'todo': 'Todo',
            'inprogress': 'In Progress',
            'completed': 'Completed'
        };
        return statusMap[apiStatus.toLowerCase()] || 'Todo';
    }

    // --- CRUD Operations ---

    // Task အသစ်ထည့်ခြင်း
    addTask(taskData: Omit<Task, 'id' | 'createdAt'>) {
        const payload = {
            title: taskData.title,
            priority: taskData.priority,
            status: taskData.status.toLowerCase()
        };

        this.http.post<any>(`${API_BASE_URL}/SaveTask`, payload).subscribe({
            next: (response) => {
                const newTask: Task = {
                    ...taskData,
                    id: Date.now(), // ယာယီ ID ပေးခြင်း (အမှန်မှာ API မှ ပြန်လာသော ID ကို သုံးသင့်သည်)
                    createdAt: new Date(),
                    isStarred: false
                };
                this.tasksSignal.update(tasks => [newTask, ...tasks]);
                this.toast.show('Task created successfully!');
            },
            error: (error) => {
                console.error('Failed to create task:', error);
                // Error တက်သော်လည်း Local မှာ အလုပ်လုပ်အောင် ထည့်ပေးထားခြင်း
                const newTask: Task = { ...taskData, id: Date.now(), createdAt: new Date(), isStarred: false };
                this.tasksSignal.update(tasks => [newTask, ...tasks]);
                this.toast.show('Task created (offline)', 'info');
            }
        });
    }

    // Task အချက်အလက် ပြင်ဆင်ခြင်း
    updateTask(id: number, updates: Partial<Task>) {
        const task = this.tasksSignal().find(t => t.id === id);
        if (!task) return;

        const payload = {
            taskId: id,
            title: updates.title || task.title,
            priority: updates.priority || task.priority,
            status: (updates.status || task.status).toLowerCase()
        };

        this.http.post<any>(`${API_BASE_URL}/UpdateTask`, payload).subscribe({
            next: (response) => {
                this.tasksSignal.update(tasks =>
                    tasks.map(t => {
                        if (t.id === id) {
                            const updated = { ...t, ...updates };
                            // လက်ရှိကြည့်နေတဲ့ Task ဆိုရင် အချက်အလက် update ဖြစ်အောင်လုပ်ခြင်း
                            if (this.selectedTask()?.id === id) {
                                this.selectedTask.set(updated);
                            }
                            return updated;
                        }
                        return t;
                    })
                );
                this.toast.show('Task updated successfully!', 'info');
            },
            error: (error) => {
                console.error('Failed to update task:', error);
                this.toast.show('Update failed', 'danger');
            }
        });
    }

    // Task ကို API မှ တိုက်ရိုက်ဖျက်ခြင်း
    deleteTask(id: number) {
        this.http.delete<any>(`${API_BASE_URL}/DeleteTask/${id}`).subscribe({
            next: (response) => {
                this.tasksSignal.update(tasks => tasks.filter(t => t.id !== id));
                if (this.selectedTask()?.id === id) {
                    this.selectedTask.set(null);
                }
                this.toast.show('Task deleted successfully!', 'danger');
            },
            error: (error) => {
                console.error('Failed to delete task:', error);
                this.toast.show('Delete failed', 'danger');
            }
        });
    }

    // --- UX Enhancements (Undo Feature) ---
    // Task ကို ချက်ချင်းမဖျက်ဘဲ ၅ စက္ကန့် စောင့်ပြီးမှ ဖျက်ခြင်း (အမှားပါက ပြန်ယူနိုင်ရန်)
    deleteTaskWithUndo(id: number) {
        if (this.pendingTask()) {
            this.executeDelete(); // ယခင်ဖျက်လက်စရှိရင် အပြီးသတ်ဖျက်လိုက်ခြင်း
        }

        const taskToDelete = this.tasksSignal().find(t => t.id === id);
        if (!taskToDelete) return;

        // UI ကနေ အရင်ဖျောက်ထားလိုက်ခြင်း
        this.pendingTask.set(taskToDelete);
        this.tasksSignal.update(tasks => tasks.filter(t => t.id !== id));
        this.selectedTask.set(null);

        this.toast.show(`Deleted "${taskToDelete.title}"`, 'danger', true);

        // ၅ စက္ကန့်ပြည့်မှ API သို့ delete လှမ်းပို့ခြင်း
        this.delayTimeout = setTimeout(() => {
            this.executeDelete(id);
        }, 5000);
    }

    // ဖျက်လိုက်သော Task ကို ပြန်လည်ရယူခြင်း (Undo)
    undoDelete() {
        const task = this.pendingTask();
        if (task) {
            clearTimeout(this.delayTimeout); // API သို့ပို့မည့် timeout ကို ဖျက်ခြင်း
            this.tasksSignal.update(tasks => [task, ...tasks]); // List ထဲသို့ ပြန်ထည့်ခြင်း
            this.pendingTask.set(null);
            this.toast.show('Task restored!', 'success');
        }
    }

    // API သို့ အပြီးသတ် ဖျက်ရန် လှမ်းပို့သော Function
    private executeDelete(id?: number) {
        if (id) {
            this.http.delete<any>(`${API_BASE_URL}/DeleteTask/${id}`).subscribe({
                next: () => {
                    this.pendingTask.set(null);
                    console.log('Task permanently deleted.');
                },
                error: (error) => {
                    console.error('Failed to permanently delete:', error);
                }
            });
        } else {
            this.pendingTask.set(null);
        }
    }

    // Task ကို Starred လုပ်ခြင်း/ဖြုတ်ခြင်း (Local only logic)
    toggleStar(id: number) {
        this.tasksSignal.update(tasks =>
            tasks.map(t => t.id === id ? { ...t, isStarred: !t.isStarred } : t)
        );
    }

    // --- Mock Data ---
    // API အလုပ်မလုပ်သောအခါ ပြသရန် နမူနာ Task များ
    private getMockTasks(): Task[] {
        return [
            { id: 1, title: 'Design System Update', description: 'Migrate to Bootstrap 5', priority: 'High', status: 'In Progress', isStarred: true, createdAt: new Date() },
            { id: 2, title: 'Client Meeting', description: 'Discuss Q1 Roadmap', priority: 'Medium', status: 'Todo', isStarred: false, createdAt: new Date() },
            { id: 3, title: 'Fix Login Bug', description: 'Auth token expiry issue', priority: 'High', status: 'Todo', isStarred: true, createdAt: new Date() },
            { id: 4, title: 'Update Documentation', description: 'Add API references', priority: 'Low', status: 'Completed', isStarred: false, createdAt: new Date() },
            { id: 5, title: 'Code Review', description: 'Review PR #42', priority: 'Medium', status: 'In Progress', isStarred: false, createdAt: new Date() },
            { id: 6, title: 'Team Lunch', description: 'Friday at noon', priority: 'Low', status: 'Todo', isStarred: false, createdAt: new Date() },
        ];
    }
}