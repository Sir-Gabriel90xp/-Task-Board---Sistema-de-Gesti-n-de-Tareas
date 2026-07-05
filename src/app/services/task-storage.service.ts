import { Injectable } from '@angular/core';

export type TaskStatus = 'pending' | 'done' | 'dismissed';

export type TaskItem = {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
};

export type TaskCreateDto = Pick<TaskItem, 'title' | 'description' | 'date' | 'time'>;
export type TaskUpdateDto = Partial<TaskCreateDto>;

@Injectable({ providedIn: 'root' })
export class TaskStorageService {
  private readonly LS_KEY = 'demo_tasks_v1';

  list(): TaskItem[] {
    const raw = localStorage.getItem(this.LS_KEY);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as TaskItem[]) : [];
    } catch {
      return [];
    }
  }

  getById(id: string): TaskItem | undefined {
    return this.list().find(t => t.id === id);
  }

  create(dto: TaskCreateDto): TaskItem {
    const now = new Date().toISOString();
    const task: TaskItem = {
      id: this.newId(),
      title: dto.title.trim(),
      description: dto.description.trim(),
      date: dto.date,
      time: dto.time,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    };

    const tasks = this.list();
    tasks.unshift(task);
    this.save(tasks);
    return task;
  }

  update(id: string, dto: TaskUpdateDto): TaskItem | null {
    const tasks = this.list();
    const idx = tasks.findIndex(t => t.id === id);
    if (idx === -1) return null;

    const now = new Date().toISOString();
    const current = tasks[idx];

    tasks[idx] = {
      ...current,
      title: dto.title !== undefined ? dto.title.trim() : current.title,
      description: dto.description !== undefined ? dto.description.trim() : current.description,
      date: dto.date !== undefined ? dto.date : current.date,
      time: dto.time !== undefined ? dto.time : current.time,
      updatedAt: now,
    };

    this.save(tasks);
    return tasks[idx];
  }

  setStatus(id: string, status: TaskStatus): TaskItem | null {
    const tasks = this.list();
    const idx = tasks.findIndex(t => t.id === id);
    if (idx === -1) return null;

    const now = new Date().toISOString();
    tasks[idx] = { ...tasks[idx], status, updatedAt: now };
    this.save(tasks);
    return tasks[idx];
  }

  remove(id: string): boolean {
    const tasks = this.list();
    const next = tasks.filter(t => t.id !== id);
    if (next.length === tasks.length) return false;
    this.save(next);
    return true;
  }

  clear(): void {
    localStorage.removeItem(this.LS_KEY);
  }

  // ----- helpers -----
  private save(tasks: TaskItem[]): void {
    localStorage.setItem(this.LS_KEY, JSON.stringify(tasks));
  }

  private newId(): string {
    const c: any = crypto as any;
    return c?.randomUUID ? c.randomUUID() : String(Date.now() + Math.random());
  }
}
