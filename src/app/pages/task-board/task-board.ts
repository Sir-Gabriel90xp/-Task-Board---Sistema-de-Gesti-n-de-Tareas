import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import Swal from 'sweetalert2';
import { TaskItem, TaskStatus, TaskStorageService } from '../../services/task-storage.service';

@Component({
  selector: 'app-task-board',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './task-board.html',
  styleUrls: ['./task-board.css'],
})
export class TaskBoardComponent implements OnInit {
  private fb = inject(FormBuilder);
  private store = inject(TaskStorageService);

  tasks: TaskItem[] = [];
  editingId: string | null = null;

  form = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(80)]],
    description: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(500)]],
    date: ['', [Validators.required]],
    time: ['', [Validators.required]],
  });

  ngOnInit(): void {
    this.refresh();
  }

  get isEditing(): boolean {
    return !!this.editingId;
  }

  statusBadgeClass(s: TaskStatus): string {
    switch (s) {
      case 'done': return 'badge text-bg-success';
      case 'dismissed': return 'badge text-bg-secondary';
      default: return 'badge text-bg-warning';
    }
  }

  statusLabel(s: TaskStatus): string {
    switch (s) {
      case 'done': return 'Realizada';
      case 'dismissed': return 'Desestimada';
      default: return 'Pendiente';
    }
  }

  // FUNCIÓN 1 (COMPLETA): submit
  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      Swal.fire({
        icon: 'warning',
        title: 'Formulario invalido',
        text: 'Completa todos los campos requeridos.',
        confirmButtonText: 'Aceptar',
      });
      return;
    }

    const { title, description, date, time } = this.form.getRawValue();
    const dto = {
      title: (title ?? '').trim(),
      description: (description ?? '').trim(),
      date: date ?? '',
      time: time ?? '',
    };

    if (this.editingId) {
      const updated = this.store.update(this.editingId, dto);
      if (!updated) {
        this.cancelEdit();
        this.refresh();
        return;
      }

      this.refresh();
      Swal.fire({ icon: 'success', title: 'Tarea actualizada', timer: 900, showConfirmButton: false });
      return;
    }

    this.store.create(dto);
    this.refresh();
    Swal.fire({ icon: 'success', title: 'Tarea creada', timer: 900, showConfirmButton: false });
    this.form.reset();
  }

  edit(t: TaskItem): void {
    this.editingId = t.id;
    this.form.patchValue({
      title: t.title,
      description: t.description,
      date: t.date,
      time: t.time,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // FUNCIÓN 2 (COMPLETA):: remove
  async remove(t: TaskItem): Promise<void> {
    const res = await Swal.fire({
      icon: 'warning',
      title: 'Eliminar tarea',
      text: 'Esta accion no se puede deshacer.',
      showCancelButton: true,
      confirmButtonText: 'Si, eliminar',
      cancelButtonText: 'Cancelar',
      reverseButtons: true,
    });

    if (!res.isConfirmed) return;

    this.store.remove(t.id);
    this.refresh();

    if (this.editingId === t.id) {
      this.cancelEdit();
    }

    Swal.fire({ icon: 'success', title: 'Tarea eliminada', timer: 900, showConfirmButton: false });
  }

  async markDone(t: TaskItem): Promise<void> {
    if (t.status === 'done') return;

    const res = await Swal.fire({
      icon: 'question',
      title: 'Marcar como realizada',
      text: '¿Confirmas que se completó?',
      showCancelButton: true,
      confirmButtonText: 'Sí, realizada',
      cancelButtonText: 'Cancelar',
      reverseButtons: true,
    });

    if (!res.isConfirmed) return;

    this.store.setStatus(t.id, 'done');
    this.refresh();
    Swal.fire({ icon: 'success', title: 'Listo', timer: 900, showConfirmButton: false });
  }

  async markDismissed(t: TaskItem): Promise<void> {
    if (t.status === 'dismissed') return;

    const res = await Swal.fire({
      icon: 'info',
      title: 'Desestimar tarea',
      text: '¿Deseas desestimarla?',
      showCancelButton: true,
      confirmButtonText: 'Sí, desestimar',
      cancelButtonText: 'Cancelar',
      reverseButtons: true,
    });

    if (!res.isConfirmed) return;

    this.store.setStatus(t.id, 'dismissed');
    this.refresh();
    Swal.fire({ icon: 'success', title: 'Desestimada', timer: 900, showConfirmButton: false });
  }

  async restoreToPending(t: TaskItem): Promise<void> {
    if (t.status === 'pending') return;

    const res = await Swal.fire({
      icon: 'question',
      title: 'Volver a pendiente',
      text: '¿Quieres devolverla a pendiente?',
      showCancelButton: true,
      confirmButtonText: 'Sí, pendiente',
      cancelButtonText: 'Cancelar',
      reverseButtons: true,
    });

    if (!res.isConfirmed) return;

    this.store.setStatus(t.id, 'pending');
    this.refresh();
    Swal.fire({ icon: 'success', title: 'Pendiente', timer: 900, showConfirmButton: false });
  }

  cancelEdit(): void {
    this.editingId = null;
    this.form.reset();
  }

  async clearStorage(): Promise<void> {
    const res = await Swal.fire({
      icon: 'warning',
      title: 'Limpiar almacenamiento',
      text: 'Se borrarán todas las tareas guardadas en LocalStorage.',
      showCancelButton: true,
      confirmButtonText: 'Sí, limpiar',
      cancelButtonText: 'Cancelar',
      reverseButtons: true,
    });

    if (!res.isConfirmed) return;

    this.store.clear();
    this.refresh();
    this.cancelEdit();
    Swal.fire({ icon: 'success', title: 'Listo', timer: 900, showConfirmButton: false });
  }

  private refresh(): void {
    this.tasks = this.store.list();
  }

  // FUNCIÓN 3 (COMPLETA): escapeHtml
  private escapeHtml(v: string): string {
    const chars: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };

    return (v ?? '').replace(/[&<>"']/g, char => chars[char]);
  }
}
