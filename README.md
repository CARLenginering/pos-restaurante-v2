# POS Restaurante

> Sistema de Punto de Venta (POS) para restaurantes, cafeterías y bares.
> Desarrollado con React, TypeScript y Vite.

[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![License](https://img.shields.io/badge/license-Private-red)]()

---

## ✨ Características

### Gestión operativa
- 🪑 **Plano de mesas visual** con estados en tiempo real (libre / ocupada / por pagar)
- 🏷️ **Nombres de mesas personalizables** con edición inline
- 🛒 **Modo caja** para ventas sin mesa asignada
- 📋 **Toma de pedidos** con categorías, cantidades y búsqueda
- 💰 **Cálculo automático** de impuestos (incluidos en precio) y propina
- 🎚️ **Propina configurable** con toggle on/off y porcentaje editable
- 💳 **Múltiples métodos de pago** configurables (efectivo, tarjeta, transferencia)

### Administración
- 📊 **Estadísticas completas** con KPIs, acumulado por método y balance
- 📄 **Cierre de caja** con reinicio de contadores
- 💸 **Registro de egresos** (gastos y devoluciones) con proveedores persistentes
- 📈 **Exportación a PDF** profesional con branding del negocio
- 📥 **Exportación a CSV** para análisis en Excel / Google Sheets

### Personalización
- 🎨 **Logo del negocio** personalizable (subida local)
- 🏢 **Nombre del negocio** editable
- 🌐 **Multi-idioma**: español, inglés, portugués
- 💱 **Multi-moneda**: USD, EUR, COP, MXN, BRL, ARS, PEN, CLP
- 🧾 **Impuestos configurables** (IVA, IEPS, etc.)

### Seguridad
- 🔒 **Sistema PIN de 4 dígitos** con protección por sección
- 🚫 **Bloqueo temporal** tras 3 intentos fallidos (30 segundos)
- ⚠️ **Borrado total de datos** con doble confirmación por palabra clave
- 🛡️ **Error Boundary** que evita pantallas blancas

### Técnicas
- 💾 **Persistencia automática** en localStorage
- 📱 **Diseño responsive** optimizado para tablets
- ⚡ **Hot Module Replacement** con Vite
- 🎯 **TypeScript estricto** con reglas modernas
- 🧩 **Arquitectura modular** por dominio

---

## 🛠️ Stack tecnológico

| Capa | Tecnología |
|------|-----------|
| **Framework** | React 19 |
| **Lenguaje** | TypeScript 5.7 |
| **Bundler** | Vite 6 |
| **Estilos** | CSS variables + Tailwind CSS 4 |
| **PDF** | jsPDF + jspdf-autotable |
| **Tipografía** | Inter + JetBrains Mono + Playfair Display |
| **Persistencia** | localStorage |

---

## 📦 Instalación

### Requisitos previos

- **Node.js** >= 20 ([descargar](https://nodejs.org))
- **npm** >= 10 (viene con Node.js)

### Pasos

```bash
# 1. Clonar el repositorio
git clone https://github.com/CARLenginering/pos-restaurante.git
cd pos-restaurante

# 2. Instalar dependencias
npm install

# 3. Arrancar en modo desarrollo
npm run dev
```

Abre **http://localhost:5173** en tu navegador.

---

## 🚀 Scripts disponibles

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Servidor de desarrollo con HMR |
| `npm run build` | Build optimizado para producción |
| `npm run preview` | Previsualizar el build de producción |
| `npm run typecheck` | Verificar tipos sin compilar |
| `npm run lint` | Ejecutar ESLint (si está configurado) |
| `npm run format` | Formatear código con Prettier |

---

## 📁 Estructura del proyecto

```
pos-restaurante/
├── public/                     # Archivos estáticos
│   ├── favicon.svg
│   └── developer-logo.png
├── src/
│   ├── components/             # Componentes reutilizables
│   │   ├── ui/                 # Primitivos (Button, Input, Select...)
│   │   ├── ConfirmDialog.tsx
│   │   ├── ErrorBoundary.tsx
│   │   ├── NavDropdown.tsx
│   │   ├── OrderMenuPanel.tsx
│   │   ├── TableGraphic.tsx
│   │   └── icons.tsx
│   ├── constants/              # Valores por defecto
│   │   ├── currencies.ts
│   │   ├── defaults.ts
│   │   └── index.ts
│   ├── hooks/                  # Hooks personalizados
│   │   ├── useClock.ts
│   │   ├── usePersistedState.ts
│   │   └── index.ts
│   ├── lib/                    # Utilidades puras
│   │   ├── csv.ts              # Export CSV/TSV
│   │   ├── format.ts           # Formateo de moneda/fecha
│   │   ├── i18n.ts             # Traducciones
│   │   ├── order.ts            # Lógica de pedidos
│   │   ├── pdf.ts              # Generación de PDF
│   │   ├── uid.ts              # IDs únicos
│   │   └── index.ts
│   ├── sections/               # Pantallas principales
│   │   ├── Configuracion.tsx
│   │   ├── Egresos.tsx
│   │   ├── Estadisticas.tsx
│   │   ├── MenuManage.tsx
│   │   └── Principal.tsx
│   ├── styles/
│   │   ├── index.css           # Estilos globales
│   │   └── tokens.css          # Variables CSS (design tokens)
│   ├── types/
│   │   └── index.ts            # Tipos del dominio
│   ├── App.tsx                 # Orquestador principal
│   └── main.tsx                # Entry point
├── .gitignore
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

---

## 🎯 Flujo de uso

### 1. Configuración inicial

Al primer arranque, ve a **Configuración** y personaliza:

- Nombre del negocio
- Logo (PNG/SVG, máx. 200 KB)
- Número de mesas
- Moneda e idioma
- Impuestos (ej. IVA 19%)
- Propina sugerida (opcional)
- Métodos de pago

### 2. Configurar el menú

Ve a **Menú** y añade tus productos:

- Nombre, categoría y precio
- Foto (URL o subida local)
- Disponibilidad

### 3. Operación diaria

**Para atender una mesa:**

1. Clic en la mesa desde el plano
2. "+ Agregar ítem" para añadir productos
3. Ajusta cantidades
4. "Pedir cuenta" cuando el cliente termine
5. Selecciona método de pago

**Para venta directa (sin mesa):**

1. Cambia a "Pedido en caja"
2. Agrega productos
3. Cobra directamente

### 4. Cierre de turno

Ve a **Estadísticas**:

- Revisa KPIs del día
- Exporta a PDF o CSV
- Clic en **Cierre de caja** para reiniciar contadores

---

## 🔐 Seguridad

El sistema permite proteger secciones con un PIN de 4 dígitos:

- Actívalo en **Configuración → Seguridad**
- Elige qué secciones proteger:
  - Entrar a la app (al abrir)
  - Egresos
  - Estadísticas
  - Configuración
- Tras 3 intentos fallidos, la app se bloquea 30 segundos

> ⚠️ **No hay PIN maestro.** Si olvidas el PIN, usa "Borrar todos los datos" (requiere escribir BORRAR). Esto reinicia la app a valores por defecto.

---

## 🗺️ Roadmap

### Corto plazo
- [ ] Empaquetar para Android con Capacitor
- [ ] Impresión térmica de tickets (58mm / 80mm)
- [ ] Pantalla KDS para cocina

### Medio plazo
- [ ] División de cuentas
- [ ] Descuentos y promociones
- [ ] Detalle de productos por venta (para análisis)
- [ ] Cierre de caja histórico

### Largo plazo
- [ ] Backend multi-dispositivo (Supabase / Firebase)
- [ ] Login con roles (admin, cajero, mesero)
- [ ] Sincronización en tiempo real
- [ ] Facturación electrónica

---

## 🤝 Contribuir

Este es un proyecto privado. Si eres colaborador:

1. Crea una rama desde `main`: `git checkout -b feature/nueva-funcionalidad`
2. Haz tus cambios con commits descriptivos
3. Sube la rama: `git push origin feature/nueva-funcionalidad`
4. Abre un Pull Request

---

## 📄 Licencia

Proyecto privado. Todos los derechos reservados © 2026 **Carl Apps**.

---

## 📧 Contacto

**Carl Apps**

- GitHub: [@CARLenginering](https://github.com/CARLenginering)
- Email: cesar3360@gmail.com

---

<p align="center">
  Hecho con ❤️ por <strong>Carl Apps</strong>
</p>