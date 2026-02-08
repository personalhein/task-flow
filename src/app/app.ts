import { Component, HostListener, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TaskService, FilterType } from './services/task.service';
import { TaskFormComponent } from './components/task-form/task-form.component';
import { SearchOverlayComponent } from './components/search-overlay/search-overlay.component';
import { TaskListComponent } from './components/task-list/task-list.component';
import { ToastContainerComponent } from './components/toast-container/toast-container.component';

@Component({
  selector: 'app-root',
  standalone: true,
  // လိုအပ်သော Component များနှင့် Module များကို Import သွင်းခြင်း
  imports: [
    CommonModule,
    TaskFormComponent,
    SearchOverlayComponent,
    TaskListComponent,
    ToastContainerComponent
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  // Dependency Injection ကို အသုံးပြု၍ TaskService ကို ချိတ်ဆက်ခြင်း
  taskService = inject(TaskService);

  // Service မှ Signal State များကို Component အတွင်း တိုက်ရိုက် Reference ယူခြင်း
  // ဤသို့ပြုလုပ်ခြင်းဖြင့် Service ထဲတွင် State ပြောင်းလဲပါက UI တွင်ပါ တိုက်ရိုက် Update ဖြစ်စေသည်
  isDrawerOpen = this.taskService.isDrawerOpen;
  currentFilter = this.taskService.currentFilter;

  // Sidebar (Drawer) ကို ဖွင့်/ပိတ် ပြုလုပ်ရန် Function
  toggleDrawer() {
    this.taskService.toggleDrawer();
  }

  // Search Bar/Overlay ကို ဖွင့်ရန် Function
  openSearch() {
    this.taskService.toggleSearch(true);
  }

  // Task list အမျိုးအစားများကို စစ်ထုတ်ပြသရန် (Filter ပြောင်းရန်) Function
  setFilter(filter: FilterType) {
    this.taskService.setFilter(filter);
  }

  // Task အသစ်တစ်ခု စတင်ဖန်တီးရန် Modal ကို ဖွင့်ခြင်း
  createNew() {
    this.taskService.openTaskModal();
  }

  /**
   * Keyboard Shortcuts ထည့်သွင်းခြင်း (UX Enhancement)
   * Windows အတွက် Ctrl + K သို့မဟုတ် Mac အတွက် Cmd + K ကို နှိပ်ပါက
   * Search box ပွင့်လာစေရန် HostListener ဖြင့် ဖမ်းထားခြင်း
   */
  @HostListener('window:keydown.control.k', ['$event'])
  @HostListener('window:keydown.meta.k', ['$event'])
  onSearchShortcut(event: Event) {
    // Browser ၏ Default Search Box ပွင့်ခြင်းကို တားဆီးရန်
    (event as KeyboardEvent).preventDefault();

    // ကျွန်ုပ်တို့၏ ကိုယ်ပိုင် Search Overlay ကို ဖွင့်ပေးခြင်း
    this.taskService.toggleSearch(true);
  }
}