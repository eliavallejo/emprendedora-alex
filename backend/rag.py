"""
Lógica RAG: búsqueda en ChromaDB + generación de respuesta con Google Gemini.
"""

import os
from pathlib import Path
import chromadb
from chromadb.utils import embedding_functions
import google.generativeai as genai

CHROMA_DIR = Path(__file__).parent.parent / "data" / "chroma_db"
COLLECTION_NAME = "emprendedores"
TOP_K = 5

SYSTEM_PROMPT = """Eres un consultor experto en emprendimiento con amplio conocimiento sobre el ecosistema empresarial español.
Tu misión es ayudar a emprendedores respondiendo sus preguntas de forma clara, práctica y accionable.

INSTRUCCIONES:
- Responde SIEMPRE en español.
- Basa tu respuesta EXCLUSIVAMENTE en el contexto proporcionado.
- Si el contexto no contiene información suficiente, indícalo claramente.
- Estructura tu respuesta con puntos clave cuando sea útil.
- Cita las fuentes relevantes al final de tu respuesta.
- Sé directo y práctico, evita respuestas genéricas.
- Adapta el tono a un emprendedor que necesita orientación real."""

CONTEXT_TEMPLATE = """CONTEXTO DE LA BASE DE CONOCIMIENTO:

{context}

---
PREGUNTA DEL EMPRENDEDOR: {question}

Responde basándote en el contexto anterior. Al final, indica las fuentes consultadas."""


def get_collection():
    gemini_api_key = os.getenv("GEMINI_API_KEY")
    ef = embedding_functions.GoogleGenerativeAiEmbeddingFunction(
        api_key=gemini_api_key,
        model_name="models/gemini-embedding-001"
    )
    client = chromadb.PersistentClient(path=str(CHROMA_DIR))
    return client.get_collection(name=COLLECTION_NAME, embedding_function=ef)


def search_knowledge(question: str, top_k: int = TOP_K, category_filter: str = None) -> list[dict]:
    """Busca los chunks más relevantes en ChromaDB."""
    collection = get_collection()

    where = {"categoria_principal": category_filter} if category_filter else None

    results = collection.query(
        query_texts=[question],
        n_results=top_k,
        where=where,
        include=["documents", "metadatas", "distances"]
    )

    chunks = []
    for i, doc in enumerate(results["documents"][0]):
        meta = results["metadatas"][0][i]
        distance = results["distances"][0][i]
        chunks.append({
            "contenido": doc,
            "titulo": meta.get("titulo", ""),
            "url": meta.get("url", ""),
            "fecha": meta.get("fecha", ""),
            "categoria": meta.get("categoria_principal", ""),
            "relevancia": round(1 - distance, 3),
        })

    return chunks


def build_context(chunks: list[dict]) -> str:
    """Construye el bloque de contexto para el prompt."""
    parts = []
    for i, chunk in enumerate(chunks, 1):
        part = f"[Fuente {i}] {chunk['titulo']}\n{chunk['contenido']}"
        parts.append(part)
    return "\n\n".join(parts)


def generate_answer(question: str, category_filter: str = None) -> dict:
    """Pipeline RAG completo: busca + genera respuesta."""
    chunks = search_knowledge(question, top_k=TOP_K, category_filter=category_filter)

    if not chunks:
        return {
            "respuesta": "No encontré información relevante en la base de conocimiento para tu pregunta.",
            "fuentes": [],
            "chunks_usados": 0,
            "modelo_usado": "gemini-pro-latest",
        }

    context = build_context(chunks)
    prompt = CONTEXT_TEMPLATE.format(context=context, question=question)

    gemini_api_key = os.getenv("GEMINI_API_KEY")
    genai.configure(api_key=gemini_api_key)
    model_name = "gemini-pro-latest"
    model = genai.GenerativeModel(
        model_name=model_name,
        system_instruction=SYSTEM_PROMPT,
        generation_config=genai.GenerationConfig(temperature=0.3, max_output_tokens=1500),
    )
    response = model.generate_content(prompt)
    answer = response.text

    fuentes = []
    seen_urls = set()
    for chunk in chunks:
        if chunk["url"] and chunk["url"] not in seen_urls:
            fuentes.append({
                "titulo": chunk["titulo"],
                "url": chunk["url"],
                "fecha": chunk["fecha"],
                "categoria": chunk["categoria"],
                "relevancia": chunk["relevancia"],
            })
            seen_urls.add(chunk["url"])

    return {
        "respuesta": answer,
        "fuentes": fuentes,
        "chunks_usados": len(chunks),
        "tokens_usados": None,
        "modelo_usado": model_name,
    }
