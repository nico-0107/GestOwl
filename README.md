# 💸 GESTOR-GASTOS — Gestor de Gastos Inteligente con IA (RAG)

[![React 19](https://img.shields.io/badge/React-19.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite 7](https://img.shields.io/badge/Vite-7.0-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4.0-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Database-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![Gemini](https://img.shields.io/badge/Gemini_AI-Flash-F4B400?style=for-the-badge&logo=google-gemini&logoColor=white)](https://deepmind.google/technologies/gemini/)

Una aplicación web de finanzas personales para registrar, categorizar y analizar ingresos y gastos. Su asistente usa **RAG (Retrieval-Augmented Generation)** para recuperar movimientos relevantes con `pgvector` en Postgres e incluirlos como contexto al generar una respuesta con Gemini.

---

## 🚀 Características Principales

* **Autenticación de Nivel Empresarial**: Flujo de inicio de sesión público y protegido integrado de forma segura con **Supabase Auth** y **Google Cloud**.
* **Gestión Dinámica de Categorías (CRUD)**: Creación y personalización de categorías para ingresos y gastos, con asignación libre de colores y un selector interactivo de emojis.
* **Control de Movimientos**:
  - Registro y edición completa (CRUD) de ingresos y gastos.
  - Gestión de estados de movimientos (Pendiente / Pagado o Recibido).
  - Asociación fluida con cuentas bancarias y categorías específicas.
  - **Calendario Lineal Interactivo** para consultar movimientos y reportes por mes.
* **Dashboard de Analíticas Avanzadas**:
  - Indicadores clave de rendimiento (KPIs) mediante tarjetas de balance general y parciales (Ingresos/Gastos Pendientes y Realizados).
  - Reportes gráficos dinámicos e interactivos desarrollados con `react-chartjs-2` para monitorear tendencias.
* **Asistente Financiero RAG Integrado**:
  - Chat interactivo capaz de analizar en segundos tu estado financiero general.
  - Implementación de **Búsqueda Vectorial Semántica** mediante embeddings de Gemini y la función RPC `buscar_contexto_ia` en Supabase (`pgvector`).
  - Las respuestas sobre movimientos se apoyan en los registros recuperados. Los importes exactos del mes se consultan en Movimientos y Reportes.
* **Preferencias a Medida**:
  - Persistencia del tema elegido (Modo Claro / Modo Oscuro) almacenado directamente en base de datos.
  - Soporte de divisa principal dinámica para formatear de manera global toda la interfaz de la aplicación.

---

## 🛠️ Stack Tecnológico

El proyecto está construido siguiendo las prácticas de desarrollo más modernas para asegurar el rendimiento, la escalabilidad y una experiencia de usuario sobresaliente.

| Capa | Tecnologías Clave | Propósito y Descripción |
| :--- | :--- | :--- |
| **Frontend Core** | **React 19**, **Vite 7**, **React Router Dom 7** | Motor del cliente SPA con soporte de renderizado eficiente, ruteo avanzado y empaquetamiento ultrarrápido (HMR). |
| **Estilizado e UI** | **Tailwind CSS v4**, **Material-UI v7 (MUI)**, **Lucide React**, **SweetAlert2** | Interfaz moderna con integración nativa `@tailwindcss/vite`, componentes estéticos preconstruidos, iconos vectoriales nítidos y alertas elegantes. |
| **Gestión de Estado** | **Zustand 5**, **TanStack React Query v5** | Zustand maneja el estado global ligero (filtros, modales, UI) mientras React Query sincroniza y cachea de forma óptima el estado del servidor. |
| **Backend & DB** | **Supabase (PostgreSQL)**, **pgvector** | Autenticación, persistencia, permisos por fila y búsqueda semántica. |
| **Inteligencia Artificial** | **`@google/genai`**, **Gemini Flash**, **`gemini-embedding-001`** | Streaming de respuestas y embeddings de texto de 3072 dimensiones. |

---

## 📁 Estructura del Proyecto (Atomic Design)

La arquitectura de la aplicación adopta la metodología de **Diseño Atómico** a fin de propiciar la modularidad, facilidad de mantenimiento e independencia de componentes:

```text
frontend/
├── src/
│   ├── assets/            # Recursos estáticos (imágenes, logos, etc.)
│   ├── components/        # Componentes organizados bajo Diseño Atómico
│   │   ├── atomo/         # Componentes indivisibles (Botones, Spinners, Inputs básicos)
│   │   ├── molecula/      # Grupos de átomos con lógica visual (Carousels, Calendario Lineal)
│   │   ├── organismo/     # Bloques complejos e interactivos (Sidebar, Tablas, Formularios, Chatbots)
│   │   └── template/      # Estructuras globales y contenedores de página (HomeTemplate, etc.)
│   ├── constants/         # Definición de constantes e identificadores globales
│   ├── context/           # Proveedores de contexto de React (ej. AuthProvider, seguridad de rutas)
│   ├── hook/              # Custom Hooks reutilizables (Manejo de temas, Queries/Mutations de React Query)
│   ├── pages/             # Páginas principales mapeadas a las rutas del enrutador
│   ├── router/            # Configuración del árbol de enrutamiento (MyRouter)
│   ├── services/          # Conexiones y peticiones externas (APIs de Supabase, Integración Gemini)
│   ├── store/             # Tiendas globales de Zustand para gestión de estados de UI
│   ├── index.css          # CSS global y tokens de diseño
│   ├── supabase/          # Configuración e inicialización del cliente de Supabase
│   └── utils/             # Funciones utilitarias (Formateo de divisas, parseo de fechas, etc.)
```

---

## Guion para la exposición

### Diseño, navegación y estado

1. **Atomic Design.** `BotonPrimary` y `Spinner` son átomos. `CalendarLineal` e `InputBuscadorList` son moléculas. `Sidebar`, `MotionRegister`, `MotionTabla` y `ChatDashboard` son organismos. `MotionTemplate` ordena el selector, las tarjetas, el calendario y la tabla con `GridPlantilla`. `MotionPage` conecta la plantilla con `/motion` a través del router. Tailwind aplica los tokens de color y tema definidos en `src/index.css`.
2. **Estado de interfaz.** Zustand comparte el tipo de movimiento, la categoría o fila seleccionada y el mes y año. La apertura de formularios, el filtro de texto y el borrador del chat se manejan con estado local. React Context expone la sesión y el tema. `ThemeProvider` aplica el tema a la raíz del documento y Ajustes guarda la preferencia en Supabase.
3. **Estado del servidor.** TanStack Query habilita las consultas cuando hay sesión y cachea perfil, cuenta, categorías, movimientos, reportes e historial de chat. Las claves incluyen el usuario y, donde corresponde, el mes, año y tipo. Al editar un movimiento, se invalidan sus listados y reportes. Los hooks coordinan la caché y llaman a los servicios, que hacen las consultas a Supabase. `useMotionQuery` calcula las tarjetas del mes por estado, mientras `Tab` muestra la suma por categoría con Chart.js.

### Autenticación con Google y Supabase

1. `LoginCard` llama a `AuthStore.signInWithGoogle`. Supabase Auth inicia OAuth con Google y solicita volver a `${window.location.origin}/home`.
2. Google devuelve el control al callback de Supabase. En el primer acceso se crea el usuario en `auth.users`. El trigger del esquema crea su fila en `Usuario` y una `Cuenta principal`. El esquema también inicializa ambas filas para usuarios de Auth que ya existían.
3. `AuthProvider` escucha `onAuthStateChange` y expone `session`, `user` y `loading`. `PublicRoute` lleva al usuario autenticado a `/home`. `ProtectedRoute` pide sesión para abrir las vistas de finanzas. En Postgres, RLS aplica el aislamiento con `auth.uid()` incluso al consultar directamente la API. [Google OAuth en Supabase](https://supabase.com/docs/guides/auth/social-sign-in/auth-google) · [Políticas RLS](https://supabase.com/docs/guides/database/postgres/row-level-security).

### Flujo completo del asistente RAG

1. **Indexación.** Al crear o editar un movimiento, `MotionRegister` envía a Gemini un texto con el tipo, el nombre de la categoría y la descripción. `gemini-embedding-001` devuelve 3072 números y Supabase guarda el vector junto con la fecha, el importe y el estado del movimiento. Si Gemini falla, el movimiento se guarda con `embedding = null` y se puede indexar al volver a guardarlo. [Embeddings de Gemini](https://aistudio.google.com/docs/embeddings).
2. **Recuperación.** `buscarContextoIa` convierte la pregunta al mismo tipo de vector y llama a `buscar_contexto_ia`. La función toma movimientos de la cuenta autenticada, calcula similitud coseno como `1 - distancia`, descarta los que carecen de vector y devuelve hasta siete coincidencias que alcanzan `0.3`. El resultado incluye texto con fecha, tipo, categoría, descripción, importe y estado. [Operadores de pgvector](https://supabase.com/docs/guides/ai/vector-indexes/hnsw-indexes).
3. **Generación e historial.** El servicio entrega la pregunta y el contexto a Gemini. `ChatDashboard` muestra la respuesta a medida que llegan los fragmentos y guarda las dos filas del intercambio en `Chats`. La interfaz recupera ese historial al volver al chat. Cada consulta a Gemini usa la pregunta actual y sus propios extractos, así que conviene formular preguntas completas durante la presentación.
4. **Alcance.** La búsqueda es semántica y entrega una muestra limitada de coincidencias. Los totales completos usan sumas de Postgres o de la consulta mensual. La moneda es una preferencia de visualización del perfil y se aplica a los importes registrados sin conversión.

### Contrato de datos

| Tabla | Columnas que utiliza el frontend y datos de soporte |
| --- | --- |
| `Usuario` | `id uuid` vincula el perfil a `auth.users.id`. `moneda text`, `pais text` y `tema text` guardan preferencias. Para tema, `'0'` es oscuro y `'1'` es claro. |
| `Cuenta` | `id bigint`, `usuario_id uuid` único vinculado a `Usuario.id` y `nombre text` para la etiqueta mostrada en Movimientos. |
| `Categoria` | `id bigint`, `id_usuario uuid` vinculado a `Usuario.id`, `tipo text` con `'i'` para ingreso y `'g'` para gasto, `descrip text`, `color text`, `icono text`. |
| `Movimiento` | `id bigint`, `id_cuenta bigint` vinculado a `Cuenta.id`, `id_categoria bigint` vinculado a `Categoria.id` y al mismo `tipo`, `tipo text`, `estado text` con `'0'` pendiente y `'1'` recibido o pagado, `fecha date`, `descrip text`, `valor numeric(14,2)`, `embedding vector(3072)` anulable. |
| `Chats` | `id bigint`, `usuario_id uuid` vinculado a `Usuario.id`, `role text` con `user` o `assistant`, `content text`, `create_at timestamptz`. El `id` desempata mensajes con la misma fecha. |

`Movimiento` hereda su propietario de `Cuenta`. RLS exige que las escrituras usen una cuenta y una categoría propias. El borrado de una categoría elimina sus movimientos en cascada. Ajustes aprovecha esa relación para resetear las categorías y movimientos del usuario actual. La cuenta, las preferencias y el chat se conservan.

| RPC de Supabase | Parámetros y resultado |
| --- | --- |
| `movimiento_month_year` | `p_year integer`, `p_month integer`, `p_iduser uuid`, `p_tipo text`. Devuelve `id`, `id_cuenta`, `id_categoria`, `tipo`, `estado`, `fecha`, `descrip`, `valor`, `categoria`, `cuenta` y `valormoneda`. El calendario envía enero como `0` y diciembre como `11`. |
| `report_movimiento_month_year` | Los mismos parámetros. Devuelve `descrip`, `icono` y `total` por categoría para el período y tipo elegidos. |
| `buscar_contexto_ia` | `query_embedding vector(3072)`, `similarity_threshold double precision` y `match_count integer`. Devuelve `datos_legibles` y `similitud`. El servidor valida la dimensión al ejecutar la función. |

## Puesta en marcha de la demo

Necesitas Node.js 22.12 o superior, npm, un proyecto Supabase y una clave de Gemini de Google AI Studio.

1. En **Supabase → SQL Editor**, ejecuta completo [frontend/schema.sql](frontend/schema.sql). Es un esquema inicial para un proyecto sin estas tablas. Parte de una copia o de un proyecto vacío si el proyecto anterior ya tiene datos propios.
2. En **Supabase → Authentication → Sign In / Providers → Google**, activa Google y pega el Client ID y Client Secret del cliente OAuth que ya creaste. Copia el callback que muestra Supabase en **Authorized redirect URIs** del cliente de Google Cloud. En **Authorized JavaScript origins** añade `http://localhost:5173`. En **Supabase → Authentication → URL Configuration**, pon `http://localhost:5173` como Site URL y añade `http://localhost:5173/home` a Redirect URLs. Si tu aplicación de Google está en modo de pruebas, añade la cuenta con la que harás la demo como usuario de prueba. [Proveedor Google](https://supabase.com/docs/guides/auth/social-sign-in/auth-google) · [Redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls).
3. Completa `frontend/.env.local`. Si estás en una copia nueva del repositorio, crea ese archivo con estas cuatro líneas.

   ```env
   VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=pega_tu_clave_publicable_de_supabase
   VITE_GEMINI_API_KEY=pega_tu_clave_de_google_ai_studio
   VITE_GEMINI_MODEL=gemini-3.5-flash-lite
   ```

   La URL y la clave publicable se copian desde Supabase. El secreto OAuth se configura solo en Supabase. Vite expone `VITE_GEMINI_API_KEY` en el navegador, por lo que esta integración está pensada para una demo local con datos ficticios. Un despliegue público requiere mover las llamadas a Gemini a un backend. [Gestión de claves Gemini](https://aistudio.google.com/docs/api-key#critical-security-rules).

4. Desde la raíz del repositorio ejecuta los siguientes comandos y abre `http://localhost:5173`. Reinicia Vite después de cambiar `.env.local`.

   ```bash
   cd frontend
   npm ci
   npm run dev -- --host localhost --port 5173 --strictPort
   ```

5. Inicia sesión con Google. Crea una categoría de **gasto** llamada **Alimentación**, registra un gasto pagado de `35.50` con la descripción **Almuerzo de prueba** y abre Reportes con **Gastos** seleccionado. En Asistente pregunta **¿Cuánto costó el almuerzo de prueba?** para mostrar la búsqueda, la respuesta y el historial persistido.

### Versiones de Gemini

El código original declaraba `@google/generative-ai ^0.24.1`, con `0.24.1` en el lockfile, y fijaba `gemini-2.5-flash` para chat y `gemini-embedding-001` para embeddings. El código actualizado usa `@google/genai 3.9.0`. El chat lee `VITE_GEMINI_MODEL` y conserva `gemini-2.5-flash` como fallback si la variable está vacía. El archivo de demo elige `gemini-3.5-flash-lite`, el reemplazo al que Google enruta el nombre anterior desde el 1 de diciembre de 2026. Se conserva `gemini-embedding-001` con 3072 dimensiones tanto para indexar movimientos como para buscar. [SDK recomendados](https://aistudio.google.com/docs/libraries) · [Ciclo de vida de los modelos](https://aistudio.google.com/docs/deprecations#gemini-2.5-flash-models).

---

## 📈 Hoja de Ruta de Desarrollo

Para evolucionar GESTOR-GASTOS hacia un producto comercial premium de nivel internacional, se ha planificado una hoja de ruta dividida en fases estructuradas:

### 🔹 Fase 1: Optimización de Reportes y Gráficos
*  **Desglose de Categorías**: Gráficos de tipo Dona/Pastel detallados por categorías en la sección de Reportes para identificar fugas de capital.
*  **Comparativas Inter-mensuales**: Gráficos de barras agrupados para comparar ingresos vs. gastos mes a mes.
*  **Filtros Avanzados**: Rangos de fecha dinámicos (este mes, último trimestre, año actual, rango personalizado).

### 🔹 Fase 2: Gestión de Presupuestos (Budgets) y Límites
*  **Establecer Presupuestos**: Configuración de límites mensuales de gasto por categoría (ej. Máximo $200 USD en "Comida").
*   **Alertas de Exceso**: Notificaciones visuales (y sugerencias por parte de la IA) al alcanzar el 80% o rebasar el presupuesto configurado.
*   **Seguimiento Visual**: Barras de progreso integradas en la vista de categorías que demuestren el porcentaje de consumo mensual consumido.

### 🔹 Fase 3: Potenciar el Asistente Financiero Inteligente
*  **Categorización Automática**: Procesamiento de lenguaje natural directo (ej. *"Gasté $15 en Starbucks hoy"*) para crear la transacción en base de datos automáticamente sin formularios.
*  **Recomendaciones Proactivas**: Sugerencias automáticas de ahorro y alarmas basadas en patrones recurrentes del usuario (ej. *"Has gastado un 15% más en entretenimiento que el mes anterior"*).
*  **Herramientas de Simulación**: Proyecciones financieras interactivas (Function Calling) a corto y largo plazo directamente desde el chat.

### 🔹 Fase 4: Experiencia de Usuario y Exportación de Datos
*  **Exportación de Informes**: Botón para exportar el historial filtrado en formato PDF estético o archivos CSV/Excel de alto nivel.
*  **Multi-Cuentas**: Soporte para gestionar billeteras físicas, cuentas de ahorro y tarjetas de crédito de forma independiente pero consolidada.

---

## ✒️ Autor y Colaboradores

* **Desarrollador Principal** - Aaron-Bejar
---
*Desarrollado con pasión utilizando lo último en ingeniería de software frontend e Inteligencia Artificial.*
