# Consultor Virtual Emprendedora Alex

Web donde emprendedores hacen preguntas y reciben respuestas basadas en la base de conocimiento de Emprendedores.es usando RAG con Google Gemini + ChromaDB.

## Estructura del Proyecto

```
emprendedora-alex/
├── scripts/
│   ├── process_knowledge.py   # Paso 1: parsea batch files → JSONs limpios
│   └── index_knowledge.py     # Paso 2: chunking + embeddings → ChromaDB
├── backend/
│   ├── main.py                # API FastAPI (POST /ask)
│   └── rag.py                 # Lógica RAG: búsqueda + generación
├── frontend/                  # React + Tailwind + Lucide (Vite)
│   └── src/
│       ├── App.tsx
│       ├── components/
│       │   ├── Alex3D.tsx
│       │   ├── AlexAvatar.tsx
│       │   ├── CategorySidebar.tsx
│       │   ├── ChatMessage.tsx
│       │   ├── LinkValidator.tsx
│       │   ├── SourceCard.tsx
│       │   └── ThemeToggle.tsx
│       ├── hooks/
│       │   └── useTheme.ts
│       ├── types.ts
│       ├── main.tsx
│       └── index.css
├── data/
│   ├── processed/             # JSONs generados por process_knowledge.py
│   └── chroma_db/             # Base vectorial generada por index_knowledge.py
├── .env.example
└── requirements.txt
```

## Puesta en marcha

### 1. Configurar la API key de Google Gemini

```bash
cp .env.example .env
# Edita .env y añade tu GEMINI_API_KEY
```

### 2. Instalar dependencias Python

```bash
pip install -r requirements.txt
```

### 3. Procesar la base de conocimiento

```bash
python scripts/process_knowledge.py
```
Genera JSONs limpios en `data/processed/` a partir de los batch files de tu directorio de descargas.

### 4. Indexar en ChromaDB (genera embeddings con Google Gemini)

```bash
python scripts/index_knowledge.py
```
⚠️ Este paso consume tokens de Google Gemini (~$1-3 dependiendo del volumen).

### 5. Arrancar el backend

```bash
cd backend
uvicorn main:app --reload --port 8000
```

### 6. Arrancar el frontend

```bash
cd frontend
npm install
npm run dev
```

Abre http://localhost:5173

## API

- `POST /ask` — Recibe `{ "pregunta": "...", "categoria": "..." }` y devuelve respuesta + fuentes
- `GET /categorias` — Lista las categorías disponibles
- `GET /health` — Estado del servidor

## Categorías disponibles

`crear-empresa`, `financiacion`, `fiscal-legal`, `marketing-ventas`, `gestion`,
`ideas-de-negocio`, `casos-de-exito`, `franquicias`, `innovacion`, `plan-de-negocio`, `sectores`, `actualidad`
