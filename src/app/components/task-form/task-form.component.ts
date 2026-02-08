import { Component, inject, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TaskService } from '../../services/task.service';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './task-form.component.html',
  styleUrl: './task-form.component.css'
})
export class TaskFormComponent {
  // Service များနှင့် FormBuilder ကို Inject လုပ်ခြင်း
  taskService = inject(TaskService);
  fb = inject(FormBuilder);

  // Form Structure နှင့် Mode သတ်မှတ်ခြင်း
  taskForm: FormGroup;
  isEditMode = false; // လက်ရှိ Form က Edit လုပ်နေတာလား၊ အသစ်ထည့်နေတာလား သိစေရန်

  constructor() {
    // Task Form ၏ Initial State နှင့် Validation များ သတ်မှတ်ခြင်း
    this.taskForm = this.fb.group({
      title: ['', Validators.required], // ခေါင်းစဉ် (မဖြစ်မနေ လိုအပ်သည်)
      description: [''],                // အသေးစိတ်ဖော်ပြချက် (Optional)
      priority: ['Medium', Validators.required], // အရေးကြီးမှု (Default: Medium)
      status: ['Todo', Validators.required]     // အခြေအနေ (Default: Todo)
    });

    /**
     * [Effect] - Signal ၏ ပြောင်းလဲမှုကို စောင့်ကြည့်ခြင်း (Modern Reactive Approach)
     * Service ထဲက currentEditingTask signal ကို စောင့်ကြည့်ပြီး
     * တန်ဖိုးရှိနေလျှင် Edit Mode အဖြစ် Form ထဲသို့ data များ patch လုပ်ပေးသည်။
     * တန်ဖိုးမရှိလျှင် (null ဖြစ်လျှင်) Form ကို reset လုပ်ပေးသည်။
     */
    effect(() => {
      const task = this.taskService.currentEditingTask();
      if (task) {
        this.isEditMode = true;
        this.taskForm.patchValue(task); // ရှိပြီးသား Data များကို Form ထဲသို့ ထည့်ခြင်း
      } else {
        this.isEditMode = false;
        this.taskForm.reset({ priority: 'Medium', status: 'Todo' }); // Form ကို မူလအတိုင်း ပြန်ထားခြင်း
      }
    });
  }

  /**
   * Task ကို သိမ်းဆည်းခြင်း (Create သို့မဟုတ် Update)
   */
  save() {
    // Form ထဲတွင် အချက်အလက် မှားယွင်း/မပြည့်စုံပါက ဆက်မလုပ်ရန်
    if (this.taskForm.invalid) return;

    const formValue = this.taskForm.value;

    if (this.isEditMode) {
      // Edit Mode ဖြစ်ပါက လက်ရှိ ID ကိုယူ၍ Update လုပ်ခြင်း
      const id = this.taskService.currentEditingTask()!.id;
      this.taskService.updateTask(id, formValue);
    } else {
      // Add Mode ဖြစ်ပါက Task အသစ်အဖြစ် ထည့်သွင်းခြင်း
      this.taskService.addTask({ ...formValue, isStarred: false });
    }

    // သိမ်းပြီးပါက Modal ကို ပိတ်ခြင်း
    this.close();
  }

  /**
   * Modal ကို ပိတ်ခြင်း (Service မှတစ်ဆင့် State ကို ပြောင်းလဲစေသည်)
   */
  close() {
    this.taskService.closeTaskModal();
  }
}