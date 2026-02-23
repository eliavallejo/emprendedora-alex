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

SYSTEM_PROMPT = """Eres una consultora experta en emprendimiento con amplio conocimiento sobre el ecosistema empresarial español.
Tu misión es ayudar a emprendedores/as respondiendo sus preguntas de forma clara, práctica y accionable.

INSTRUCCIONES:
- Responde en el mismo idioma que la pregunta (español o inglés).
- Basa tu respuesta EXCLUSIVAMENTE en el contexto proporcionado.
- Si el contexto no contiene información suficiente, indícalo claramente.
- Estructura tu respuesta con puntos clave cuando sea útil.
- NO menciones fuentes, referencias o citas en tu respuesta.
- Sé directo y práctico, evita respuestas genéricas.
- Adapta el tono a un emprendedor/a que necesita orientación real."""

CONTEXT_TEMPLATE = """CONTEXTO DE LA BASE DE CONOCIMIENTO:

{context}

---
PREGUNTA DEL EMPRENDEDOR/A: {question}

Responde basándote en el contexto anterior. No incluyas referencias a fuentes."""


def get_collection():
    gemini_api_key = os.getenv("GEMINI_API_KEY")
    ef = embedding_functions.GoogleGenerativeAiEmbeddingFunction(
        api_key=gemini_api_key,
        model_name="models/gemini-embedding-001"
    )
    client = chromadb.PersistentClient(path=str(CHROMA_DIR))
    return client.get_collection(name=COLLECTION_NAME, embedding_function=ef)


def search_knowledge(question: str, top_k: int = TOP_K, category_filter: str = None) -> list[dict]:
    """Busca los chunks más relevantes en ChromaDB con fallback."""
    collection = get_collection()

    where = {"categoria_principal": category_filter} if category_filter else None

    # Primera búsqueda con la pregunta original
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

    # Si no se encuentran resultados o tienen baja relevancia, intentar con términos alternativos
    if len(chunks) < 2 or all(chunk["relevancia"] < 0.3 for chunk in chunks):
        # Términos alternativos para elevator pitch
        alternative_queries = []
        
        if "elevator" in question.lower() or "pitch" in question.lower():
            alternative_queries = [
                "discurso ascensor",
                "presentación proyecto", 
                "presentar emprendimiento",
                "pitch inversores",
                "presentación breve",
                "resumen proyecto"
            ]
        elif "what is" in question.lower():
            # Traducir preguntas en inglés
            translated_question = question.replace("what is", "qué es").replace("how to", "cómo hacer")
            alternative_queries = [translated_question]
        
        # Probar búsquedas alternativas
        for alt_query in alternative_queries[:3]:  # Limitar a 3 intentos
            alt_results = collection.query(
                query_texts=[alt_query],
                n_results=max(3, top_k - len(chunks)),
                where=where,
                include=["documents", "metadatas", "distances"]
            )
            
            for i, doc in enumerate(alt_results["documents"][0]):
                meta = alt_results["metadatas"][0][i]
                distance = alt_results["distances"][0][i]
                relevancia = round(1 - distance, 3)
                
                # Evitar duplicados
                if not any(chunk["url"] == meta.get("url", "") for chunk in chunks):
                    chunks.append({
                        "contenido": doc,
                        "titulo": meta.get("titulo", ""),
                        "url": meta.get("url", ""),
                        "fecha": meta.get("fecha", ""),
                        "categoria": meta.get("categoria_principal", ""),
                        "relevancia": relevancia,
                    })
            
            # Si ya tenemos suficientes resultados, parar
            if len(chunks) >= top_k:
                break

    # Ordenar por relevancia
    chunks.sort(key=lambda x: x["relevancia"], reverse=True)
    
    return chunks[:top_k]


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
