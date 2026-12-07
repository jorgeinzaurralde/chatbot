# Workday Assistant

## Descripción

Desarrollé Workday Assistant como una prueba de concepto de un chatbot basado en inteligencia artificial, en el contexto del Reto UCU.

Mi objetivo fue construir un asistente capaz de responder consultas en lenguaje natural sobre procedimientos de Workday, utilizando una base de conocimiento compuesta por guías ficticias. Busqué que el asistente respondiera en español, citara las fuentes utilizadas e indicara cuando no dispusiera de información suficiente.

Puse en práctica los conocimientos adquiridos durante las capacitaciones de la semana pasada, utilizando React y Vite para el frontend, y Python, Pydantic y FastAPI para el backend.

La idea de mi solución es que el usuario realice una consulta al chatbot por medio del frontend. La consulta se envía al backend, donde utilizo el archivo `guides.json` como fuente de conocimiento para dar contexto a la consulta y construir el prompt. Luego, el backend se comunica con Gemini, recibe los fragmentos de la respuesta y los transmite progresivamente al frontend mediante SSE (Server-Sent Events). De esta manera, el usuario puede visualizar la respuesta a medida que se genera, ya sea obteniendo información sobre su consulta o recibiendo una indicación de que no existe información suficiente para responder.

En la siguiente captura muestro dos consultas respondidas a partir de las guías, con sus respectivas fuentes y versiones.

![Chatbot respondiendo consultas sobre vacaciones y datos personales](./chatbot_captura1.png)

## Tecnologías utilizadas

Para desarrollar el proyecto utilicé las siguientes tecnologías:

| Tecnología | Función |
|---|---|
| React | Interfaz de usuario y gestión de estados. |
| Vite | Entorno de desarrollo del frontend. |
| CSS | Diseño de la interfaz. |
| Python y FastAPI | Backend y endpoints HTTP. |
| Pydantic | Validación de los datos recibidos por el backend. |
| Uvicorn | Servidor del backend. |
| uv | Gestión de dependencias de Python. |
| Gemini API | Generación de respuestas mediante inteligencia artificial. |
| SSE (Server-Sent Events) | Transmisión progresiva de las respuestas. |
| JSON | Almacenamiento de las guías de conocimiento. |
| Git | Control de versiones. |

## Funcionamiento

Implementé el siguiente flujo para procesar cada consulta:

1. El usuario escribe una consulta en la interfaz de React.
2. El frontend envía la consulta al backend mediante una petición HTTP `POST /chat/stream`.
3. FastAPI recibe la consulta y Pydantic valida su estructura.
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

También incorporé un indicador de procesamiento y deshabilité el botón de envío mientras se está procesando una consulta. En esta captura se puede observar ese estado.

![Chatbot mostrando el estado Procesando consulta](./chatbot_captura2.png)

## Base de conocimiento

Creé el archivo `backend/knowledge/guides.json` con tres guías ficticias:

| Guía | Módulo | Perfil |
|---|---|---|
| Solicitud de vacaciones | Ausencias | Colaborador |
| Actualización de datos personales | HCM | Colaborador |
| Evaluación de desempeño | Talento | Líder |

En cada guía incluí un identificador, título, módulo, perfil, versión y contenido.

Configuré el backend para leer el archivo en cada consulta, sin modificarlo durante las peticiones. Esto me permite agregar nuevas guías manualmente sin modificar la lógica del chatbot. Las respuestas del endpoint de streaming no están predefinidas: Gemini las genera a partir de la información proporcionada en el prompt.

## Estructura principal del proyecto

Organicé el proyecto separando el frontend, el backend y las capturas de pantalla:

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
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── .env.example
├── chatbot_captura1.webp
├── chatbot_captura2.webp
├── chatbot_captura3.webp
└── README.md
```

## Instalación y ejecución

Para ejecutar la prueba de concepto, utilicé los siguientes requisitos y comandos.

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

El modelo indicado es el que utilicé durante las pruebas. Debe estar disponible para la clave de API configurada.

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

Abrir la dirección indicada por Vite, normalmente `http://localhost:5173` o `http://localhost:5174`. Configuré CORS en el backend para permitir ambos orígenes.

## Ejemplos de consultas

Para comprobar el funcionamiento del chatbot, realicé cinco consultas: tres relacionadas con información disponible en las guías y dos para las cuales no existe información suficiente.

| Consulta | Resultado observado |
|---|---|
| ¿Quién debe aprobar mi solicitud de vacaciones? | Identificó al supervisor y citó la guía correspondiente. |
| ¿Qué pasos debo seguir para actualizar mis datos personales? | Explicó el procedimiento y citó su fuente. |
| Soy líder, ¿cómo realizo una evaluación de desempeño de un colaborador? | Explicó el procedimiento y citó su fuente. |
| ¿Cuántos días de vacaciones me corresponden por año? | Indicó que no dispone de información. |
| ¿Cómo consulto mi recibo de sueldo en Workday? | Indicó que no dispone de información. |

En la siguiente captura muestro la respuesta sobre la evaluación de desempeño y las dos consultas que el asistente no pudo responder por falta de información en las guías.

![Chatbot respondiendo sobre evaluación de desempeño y reconociendo información insuficiente](./chatbot_captura3.png)

## Seguridad y limitaciones

- Almacené la clave de Gemini en el backend; no debe subirse a Git.
- Utilicé exclusivamente guías ficticias.
- No conecté el chatbot directamente a Workday ni implementé la ejecución de trámites.
- Envío todas las guías como contexto; no implementé un sistema RAG completo con recuperación selectiva.
- Mantengo el historial en memoria en React y no lo envío a Gemini.
- No implementé autenticación, autorización por perfiles ni persistencia de conversaciones.
- Incorporé instrucciones en el prompt para reducir las respuestas inventadas, aunque no garantizan su ausencia. No implementé una validación automática de las fuentes.

## Objetivo educativo

Con este proyecto pude aplicar de forma práctica los conocimientos adquiridos durante las capacitaciones del reto, especialmente React, comunicación HTTP, variables de entorno, SSE, Streams API, inteligencia artificial generativa y experiencia de usuario.

Mi objetivo fue comprender cómo se integran estas tecnologías y desarrollar una prueba de concepto funcional que me permitiera experimentar con la generación de respuestas basadas en una fuente de conocimiento, la citación de guías y el reconocimiento de las limitaciones del asistente.
