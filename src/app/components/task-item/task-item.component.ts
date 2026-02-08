import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Task } from '../../models/task.model';
import { PriorityBadgeDirective } from '../../directives/priority-badge.directive';

@Component({
  selector: 'app-task-item',
  standalone: true,
  imports: [CommonModule, PriorityBadgeDirective],
  templateUrl: './task-item.component.html',
  styleUrl: './task-item.component.css'
})
export class TaskItemComponent {
  @Input({ required: true }) task!: Task;
  @Input() isActive: boolean = false;

  @Output() onSelect = new EventEmitter<Task>();
  @Output() onToggleStar = new EventEmitter<number>();

  getStatusColor(status: string): string {
    switch (status) {
      case 'Completed': return 'text-success';
      case 'In Progress': return 'text-primary';
      default: return 'text-secondary';
    }
  }
}