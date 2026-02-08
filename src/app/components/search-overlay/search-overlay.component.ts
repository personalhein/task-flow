import { Component, inject, HostListener, ElementRef, ViewChild, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TaskService } from '../../services/task.service';
import { FormsModule } from '@angular/forms';
import { Task } from '../../models/task.model';

@Component({
  selector: 'app-search-overlay',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './search-overlay.component.html',
  styleUrl: './search-overlay.component.css'
})
export class SearchOverlayComponent implements OnInit {
  @ViewChild('searchInput') searchInput!: ElementRef<HTMLInputElement>;

  private taskService = inject(TaskService);

  searchResults: Task[] = [];
  selectedIndex: number = -1;
  query: string = '';

  ngOnInit() {
    // Focus input when search opens
    setTimeout(() => this.searchInput?.nativeElement.focus(), 100);
  }

  ngAfterViewInit() {
    this.searchInput.nativeElement.focus();
  }

  onSearch(val: string) {
    this.query = val;
    this.taskService.searchQuery.set(val);
    this.selectedIndex = -1; // Reset selection when searching
    this.performSearch(val);
  }

  performSearch(query: string) {
    if (query.trim() === '') {
      this.searchResults = [];
      return;
    }
    // Filter tasks based on query
    this.searchResults = this.taskService.getSearchResults(query);
  }

  selectResult(index: number) {
    this.selectedIndex = index;
  }

  onResultClick(result: any) {
    this.taskService.selectTask(result);
    this.close();
  }

  close() {
    this.taskService.toggleSearch(false);
  }

  @HostListener('document:keydown.escape')
  onEscape() {
    this.close();
  }

  @HostListener('document:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {

    if (!this.taskService.isSearchOpen()) return;

    switch (event.key) {
      case 'ArrowUp':
        event.preventDefault();
        this.selectedIndex = Math.max(-1, this.selectedIndex - 1);
        break;
      case 'ArrowDown':
        event.preventDefault();
        this.selectedIndex = Math.min(
          this.searchResults.length - 1,
          this.selectedIndex + 1
        );
        break;
      case 'Enter':
        event.preventDefault();
        if (this.selectedIndex >= 0) {
          this.onResultClick(this.searchResults[this.selectedIndex]);
        }
        break;
      case 'Escape':
        event.preventDefault();
        this.close();
        break;
    }
  }
}