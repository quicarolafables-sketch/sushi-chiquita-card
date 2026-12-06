# Sushiquita — Mini Card de Fidelización Digital con QR

Aplicación web **mobile-first**, moderna y de alto contraste (negro profundo, rojo sangre y blanco limpio) para gestionar tarjetas de fidelización de **Sushiquita** de **10 sellos** con **doble premio** (`5/10` y `10/10`).

---

## Reglas de Fidelización

- **10 casillas por ciclo** (2 filas x 5 columnas en móvil, numeradas del 1 al 10).
- **Hito en casilla 5 (`5/10`):** Desbloquea una **Bebida de 350 ml (lata)** sin reiniciar la tarjeta.
- **Meta final en casilla 10 (`10/10`):** Desbloquea una **Promo de Handroll** y al canjearla en caja reinicia la tarjeta a `0/10`, sumando `+1` al contador de ciclos completados.

## Flujo del Sistema

1. **QR Público de Registro (`/registro`)**
   - Ruta fija para imprimir y colocar en el mostrador de Sushiquita.
   - Formulario rápido (**Nombre o apodo** + **Teléfono o correo opcional**) que crea la tarjeta en `0/10` y redirige a `/card/[token]?new=1`.
   - Incluye visor modal para descargar el póster en **PNG** o **Imprimir Cartel** en A5.

2. **Mini Card del Cliente (`/card/[token]`)**
   - Tarjeta digital temática de sushi (íconos de maki, nigiri, palillos, lata y handroll).
   - Muestra las 10 casillas con fecha en cada sello, el progreso hacia los hitos `5/10` y `10/10`, el código QR del cliente (ampliable al tocarlo) y actualización automática cada 5 segundos.

3. **Panel de Administración (`/admin`)**
   - Protegido por `ADMIN_PIN` en `.env` con cookie `HttpOnly` firmada.
   - Escáner QR con cámara trasera + búsqueda manual por código/URL.
   - Permite **Agregar Sello (+1)** hasta 10, **Marcar Bebida 350 ml Entregada** a partir del sello 5, y **Canjear Promo de Handroll y Reiniciar** al llegar a 10/10.

---

## Instalación y Puesta en Marcha

```powershell
npm install
npx prisma db push
npm run build
npm run dev
```

Abre en tu navegador:
- `http://localhost:3000/registro` (registro + QR imprimible)
- `http://localhost:3000/card/[token]` (tarjeta del cliente)
- `http://localhost:3000/admin` (panel de caja, PIN por defecto en `.env`: `1234`)
