import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../services/toast.service';
import { TaskService } from '../../services/task.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './toast-container.component.html',
  styleUrls: ['./toast-container.component.css']
})
export class ToastContainerComponent {
  taskService = inject(TaskService);
  toastService = inject(ToastService);

  undoAction() {
    this.taskService.undoDelete();
    this.toastService.toasts.set([]); // Clear toasts after undo
  }
}