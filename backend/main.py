"""
Backend FastAPI: API REST para la consultora virtual de emprendedores.
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
from pathlib import Path
import os

load_dotenv(Path(__file__).parent.parent / ".env")

from rag import generate_answer

app = FastAPI(
    title="Consultora Virtual para Emprendedores",
    description="API RAG basada en la base de conocimiento de Emprendedores.es",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

CATEGORIAS_VALIDAS = [
    "crear-empresa",
    "financiacion",
    "fiscal-legal",
    "marketing-ventas",
    "gestion",
    "ideas-de-negocio",
    "casos-de-exito",
    "franquicias",
    "innovacion",
    "analisis-sectorial",
    "plan-de-negocio",
    "sectores",
    "actualidad",
    "guias",
    "formacion",
    "otros",
]


class PreguntaRequest(BaseModel):
    pregunta: str
    categoria: str | None = None

    class Config:
        json_schema_extra = {
            "example": {
                "pregunta": "¿Qué pasos debo seguir para montar una cafetería?",
                "categoria": "ideas-de-negocio",
            }
        }


class FuenteResponse(BaseModel):
    titulo: str
    url: str
    fecha: str
    categoria: str
    relevancia: float


class RespuestaResponse(BaseModel):
    respuesta: str
    fuentes: list[FuenteResponse]
    chunks_usados: int
    tokens_usados: int | None = None
    modelo_usado: str


@app.get("/")
def root():
    return {"mensaje": "Consultora Virtual para Emprendedores — API activa"}


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/categorias")
def get_categorias():
    return {"categorias": CATEGORIAS_VALIDAS}


@app.post("/ask", response_model=RespuestaResponse)
def ask(request: PreguntaRequest):
    pregunta = request.pregunta.strip()
    if not pregunta:
        raise HTTPException(status_code=400, detail="La pregunta no puede estar vacía.")
    if len(pregunta) > 1000:
        raise HTTPException(status_code=400, detail="La pregunta es demasiado larga (máx. 1000 caracteres).")

    categoria = request.categoria
    if categoria and categoria not in CATEGORIAS_VALIDAS:
        raise HTTPException(
            status_code=400,
            detail=f"Categoría no válida. Usa GET /categorias para ver las disponibles.",
        )

    if not os.getenv("GEMINI_API_KEY"):
        raise HTTPException(status_code=500, detail="GEMINI_API_KEY no configurada en el servidor.")

    try:
        resultado = generate_answer(pregunta, category_filter=categoria)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error al generar respuesta: {str(e)}")

    return RespuestaResponse(
        respuesta=resultado["respuesta"],
        fuentes=[FuenteResponse(**f) for f in resultado["fuentes"]],
        chunks_usados=resultado["chunks_usados"],
        tokens_usados=resultado.get("tokens_usados"),
        modelo_usado=resultado["modelo_usado"],
    )
