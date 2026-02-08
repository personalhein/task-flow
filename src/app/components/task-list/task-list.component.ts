import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TaskService } from '../../services/task.service';
import { Task } from '../../models/task.model';
import { PriorityBadgeDirective } from '../../directives/priority-badge.directive';
import { ConfirmModalComponent } from '../confirm-modal/confirm-modal.component';
import { TaskItemComponent } from '../task-item/task-item.component';

@Component({
  selector: 'app-task-list',
  standalone: true,
  // လိုအပ်သော component များနှင့် directive များကို import လုပ်ခြင်း
  imports: [CommonModule, PriorityBadgeDirective, ConfirmModalComponent, TaskItemComponent],
  templateUrl: './task-list.component.html',
  styleUrls: ['./task-list.component.css']
})
export class TaskListComponent implements OnInit {
  // Service ကို inject လုပ်ပြီး ချိတ်ဆက်အသုံးပြုခြင်း
  taskService = inject(TaskService);

  // Delete confirm modal ပြရန်/မပြရန် ထိန်းချုပ်သည့် state
  showDeleteConfirm = false;

  // --- Signal Mapping ---
  // Service ထဲမှာရှိတဲ့ Signal များကို component ထဲမှာ တိုက်ရိုက်ပြန်သုံးထားခြင်း (Reactive ဖြစ်စေရန်)
  tasks = this.taskService.filteredTasks; // စစ်ထုတ်ပြီးသား task list
  selectedTask = this.taskService.selectedTask; // လက်ရှိရွေးချယ်ထားသော task
  currentFilter = this.taskService.currentFilter; // လက်ရှိ filter အမျိုးအစား

  priorityFilter = this.taskService.priorityFilter;
  statusFilter = this.taskService.statusFilter;

  // Component စတင်ချိန်တွင် Task များကို API/Source မှ ခေါ်ယူခြင်း
  ngOnInit(): void {
    this.taskService.initializeTasks();
  }

  // --- Filter Actions (စစ်ထုတ်ခြင်း လုပ်ဆောင်ချက်များ) ---

  // Priority (အရေးကြီးမှု) အလိုက် စစ်ထုတ်ခြင်း
  setPriority(p: any) { this.taskService.setPriorityFilter(p); }

  // Status (အခြေအနေ) အလိုက် စစ်ထုတ်ခြင်း
  setStatus(s: any) { this.taskService.setStatusFilter(s); }

  // Filter များအားလုံးကို မူလအတိုင်း (All) ပြန်ထားခြင်း
  resetFilters() {
    this.taskService.setPriorityFilter('All');
    this.taskService.setStatusFilter('All');
  }

  // Filter တစ်ခုခု အသုံးပြုနေသလား (Active ဖြစ်နေသလား) စစ်ဆေးခြင်း
  // (UI မှာ Reset button ပြရန်/ဖျောက်ရန် အတွက် သုံးသည်)
  isAnyFilterActive() {
    return this.priorityFilter() !== 'All' || this.statusFilter() !== 'All';
  }

  // Priority အလိုက် Icon အရောင် class သတ်မှတ်ခြင်း
  getPriorityIconClass(p: string) {
    if (p === 'High') return 'text-danger';
    if (p === 'Medium') return 'text-warning';
    if (p === 'Low') return 'text-success';
    return 'text-secondary';
  }

  // --- Task Operations (Task စီမံခန့်ခွဲခြင်းများ) ---

  // Task တစ်ခုကို အသေးစိတ်ကြည့်ရန် ရွေးချယ်ခြင်း
  selectTask(task: Task) {
    this.taskService.selectTask(task);
  }

  // ရွေးချယ်ထားမှုကို ပယ်ဖျက်ခြင်း
  clearSelection() {
    this.taskService.selectTask(null);
  }

  // Task ကို Starred/Unstarred ပြုလုပ်ခြင်း
  toggleStar(task: Task) {
    this.taskService.toggleStar(task.id);
  }

  // Task ကို ပြင်ဆင်ရန် Modal ဖွင့်ခြင်း
  editTask(task: Task) {
    this.taskService.openTaskModal(task);
  }

  // Modal မှ Confirm ဖြစ်ပါက Task ကို Undo လုပ်နိုင်သော ပုံစံဖြင့် ဖျက်ခြင်း
  confirmDelete() {
    const task = this.selectedTask();
    if (task) {
      this.taskService.deleteTaskWithUndo(task.id);
      this.showDeleteConfirm = false;
    }
  }

  // Task တစ်ခုကို တိုက်ရိုက်ဖျက်ခြင်း (Simple Confirm Dialog ဖြင့်)
  deleteTask(task: Task) {
    if (confirm('Delete this task?')) {
      this.taskService.deleteTask(task.id);
    }
  }
}