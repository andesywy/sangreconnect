# Drop of Life – SangreConnect

Plataforma web para conectar a personas que necesitan sangre en Cancún con donantes voluntarios compatibles. Proyecto de Gestión de Proyectos de Software, ITC Cancún.

**Equipo:** Sophia Ramírez Navarro, Aylin Andrea Gómez Uc y Andrés Peña García.

## Qué hace
- El donante se registra con su tipo de sangre y su zona.
- El paciente o familiar crea una solicitud, normal o urgente.
- El hospital la confirma y el sistema avisa primero a los donantes compatibles de la misma zona.
- El teléfono solo se comparte si el donante acepta ayudar.
- El administrador consulta el resumen del sistema.

## Cómo ejecutarlo con XAMPP
1. En el panel de XAMPP enciende **Apache** y **MySQL**.
2. Copia esta carpeta a `C:\xampp\htdocs\SangreConnect`.
3. Abre `http://localhost/phpmyadmin`, entra a **Importar**, elige `BD.sql` y presiona **Continuar**.
4. Abre `http://localhost/SangreConnect/Index.html`.

Si tu MySQL tiene contraseña, cámbiala en `config.php` (`$pass`).

## Accesos de prueba
- Donante o paciente: no necesitan cuenta.
- Hospital: enlace "Hospital" al final de la página.
- Administrador: enlace "Administrador", código `1234` (se cambia en `config.php`, `ADMIN_CODE`).

## Archivos
| Archivo | Para qué sirve |
|---|---|
| `Index.html` | Página principal |
| `style.css`, `tema.css` | Estilos base y tema visual final |
| `app.js`, `mejoras.js` | Lógica de la página y mejoras visuales |
| `config.php` | Conexión a MySQL y funciones comunes |
| `estado.php`, `donantes.php`, `solicitudes.php`, `avisos.php`, `admin.php` | Servicios que usa la página |
| `BD.sql` | Base de datos (zonas, hospitales, donantes, solicitudes y avisos) |
| `img/` | Ilustraciones |

Los datos de la demostración son ficticios.
