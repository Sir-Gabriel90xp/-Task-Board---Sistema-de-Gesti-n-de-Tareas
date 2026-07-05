import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AlertService } from '../../services/alert.service';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './auth.html',
  styleUrl: './auth.css',
})
export class Auth {

  private fb = inject(FormBuilder);
  private router = inject(Router);
  private alert = inject(AlertService);

  private readonly MOCK_USER = 'admin';
  private readonly MOCK_PASS = '123456';

  valor: string = '';

  form = this.fb.group({
    username: ['', Validators.required],
    password: ['', Validators.required],
  });

  login(): void {

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.alert.error('Error', 'Debes completar usuario y contraseña');
      return;
    }

    const { username, password } = this.form.getRawValue();

    if (
      username === this.MOCK_USER &&
      password === this.MOCK_PASS
    ) {
      this.alert.success('Bienvenido', 'Login correcto');

      localStorage.setItem('isLogged', 'true');

      setTimeout(() => {
        this.router.navigate(['/task-board']);
      }, 800);

    } else {
      this.alert.error('Acceso denegado', 'Usuario o contraseña incorrectos');
    }
  }
}
