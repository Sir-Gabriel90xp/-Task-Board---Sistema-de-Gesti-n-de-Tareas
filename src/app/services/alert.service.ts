import { Injectable } from '@angular/core';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class AlertService {

  success(title: string, description: string): void {
    Swal.fire({
      icon: 'success',
      title,
      text: description,
      confirmButtonText: 'Aceptar'
    });
  }

  error(title: string, description: string): void {
    Swal.fire({
      icon: 'error',
      title,
      text: description,
      confirmButtonText: 'Aceptar'
    });
  }

  async question(title: string, description: string): Promise<boolean> {
    const result = await Swal.fire({
      icon: 'question',
      title,
      text: description,
      showCancelButton: true,
      confirmButtonText: 'Sí',
      cancelButtonText: 'Cancelar',
      reverseButtons: true
    });

    return result.isConfirmed;
  }
}
