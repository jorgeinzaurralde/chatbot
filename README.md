# Workday Assistant

## Descripción

Workday Assistant es una prueba de concepto de un chatbot basado en inteligencia artificial, desarrollado en el contexto del Reto Megalabs.

Su objetivo es responder consultas en lenguaje natural sobre procedimientos de Workday, utilizando una base de conocimiento compuesta por guías ficticias. El asistente genera respuestas en español, cita las fuentes utilizadas e indica cuando no dispone de información suficiente.

## Tecnologías utilizadas

| Tecnología | Función |
|---|---|
| React | Interfaz de usuario y gestión de estados. |
| Vite | Entorno de desarrollo del frontend. |
| CSS | Diseño de la interfaz. |
| Python y FastAPI | Backend y endpoints HTTP. |
| Uvicorn | Servidor del backend. |
| uv | Gestión de dependencias de Python. |
| Gemini API | Generación de respuestas mediante inteligencia artificial. |
| SSE (Server-Sent Events) | Transmisión progresiva de las respuestas. |
| JSON | Almacenamiento de las guías de conocimiento. |
| Git | Control de versiones. |

## Funcionamiento

1. El usuario escribe una consulta en la interfaz de React.
2. El frontend envía la consulta al backend mediante una petición HTTP `POST /chat/stream`.
3. FastAPI recibe y valida la consulta.
4. Python lee las tres guías almacenadas en `guides.json` y construye un prompt que incluye las instrucciones del asistente, la base de conocimiento y la consulta del usuario.
5. El prompt se envía a Gemini, que genera una respuesta utilizando el contexto proporcionado.
6. FastAPI transmite los fragmentos de la respuesta mediante SSE.
7. React recibe los fragmentos mediante la Streams API y actualiza progresivamente la interfaz.

```mermaid
flowchart TD
    A[Usuario] --> B[Frontend - React]
    B -->|POST /chat/stream| C[Backend - FastAPI]
    D[guides.json] --> E[Construcción del prompt]
    C --> E
    E --> F[Gemini API]
    F -->|Fragmentos de respuesta| C
    C -->|Streaming SSE| B
    B -->|Respuesta visible| A
```

## Base de conocimiento

El archivo `backend/knowledge/guides.json` contiene tres guías ficticias:

| Guía | Módulo | Perfil |
|---|---|---|
| Solicitud de vacaciones | Ausencias | Colaborador |
| Actualización de datos personales | HCM | Colaborador |
| Evaluación de desempeño | Talento | Líder |

Cada guía contiene un identificador, título, módulo, perfil, versión y contenido.

El archivo se lee en cada consulta y no se modifica durante las peticiones. Se pueden agregar nuevas guías manualmente sin modificar la lógica del chatbot. Las respuestas no están predefinidas: Gemini las genera a partir de la información proporcionada en el prompt.

## Estructura principal del proyecto

```text
workday-assistant-demo/
├── backend/
│   ├── knowledge/
│   │   └── guides.json
│   ├── main.py
│   ├── test_gemini.py
│   ├── pyproject.toml
│   ├── uv.lock
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── App.jsx
    │   ├── App.css
    │   ├── index.css
    │   └── main.jsx
    ├── package.json
    └── .env.example
```

## Instalación y ejecución

### Requisitos

- Python 3.12 y uv.
- Node.js y npm.
- Una clave de API de Gemini válida.
- Conexión a Internet para utilizar Gemini.

### Backend

Desde la raíz del proyecto:

```bash
cd backend
uv sync
```

Crear un archivo `.env` dentro de `backend/` con las siguientes variables:

```dotenv
GEMINI_API_KEY=tu_clave_de_api
GEMINI_MODEL=gemini-3.5-flash-lite
```

El modelo indicado es el utilizado durante las pruebas. Debe estar disponible para la clave de API configurada.

Iniciar el servidor:

```bash
uv run uvicorn main:app --reload
```

El backend estará disponible en `http://localhost:8000`.

### Frontend

Desde otra terminal, ubicada en la raíz del proyecto:

```bash
cd frontend
npm install
```

Crear un archivo `.env` dentro de `frontend/`:

```dotenv
VITE_API_URL=http://localhost:8000
```

Iniciar la aplicación:

```bash
npm run dev
```

Abrir la dirección indicada por Vite, normalmente `http://localhost:5173` o `http://localhost:5174`. Ambos orígenes están contemplados en la configuración CORS del backend.

## Ejemplos de consultas

| Consulta | Resultado esperado |
|---|---|
| ¿Quién debe aprobar mi solicitud de vacaciones? | El supervisor, citando la guía correspondiente. |
| ¿Cómo actualizo mis datos personales? | Explicación del procedimiento y su fuente. |
| ¿Cómo realizo una evaluación de desempeño? | Explicación del procedimiento y su fuente. |
| ¿Cuántos días de vacaciones me corresponden por año? | No dispone de información. |
| ¿Cómo consulto mi recibo de sueldo en Workday? | No dispone de información. |

## Seguridad y limitaciones

- La clave de Gemini se almacena en el backend y no debe subirse a Git.
- Las guías son ficticias; no se utilizan datos confidenciales de Megalabs.
- El chatbot no se conecta directamente a Workday ni ejecuta trámites.
- Se envían todas las guías como contexto; no se implementa un sistema RAG completo con recuperación selectiva.
- El historial se mantiene en memoria en React y no se envía a Gemini.
- No se implementan autenticación, autorización por perfiles ni persistencia de conversaciones.
- Las instrucciones del prompt ayudan a reducir las respuestas inventadas, pero no garantizan su ausencia. Las fuentes no se validan automáticamente.

## Objetivo educativo

El proyecto permite aplicar de forma práctica los conocimientos adquiridos durante las capacitaciones del reto, especialmente React, comunicación HTTP, variables de entorno, SSE, Streams API, inteligencia artificial generativa y experiencia de usuario.
