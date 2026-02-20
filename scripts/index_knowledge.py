"""
Paso 2: Indexar la base de conocimiento procesada.
Lee los JSONs de data/processed/, hace chunking y genera embeddings en ChromaDB.
Usa Google Gemini para los embeddings.
"""

import json
import re
import os
import random
import argparse
from pathlib import Path
import chromadb
from chromadb.utils import embedding_functions
from dotenv import load_dotenv
import google.generativeai as genai

load_dotenv(Path(__file__).parent.parent / ".env")

PROCESSED_DIR = Path(__file__).parent.parent / "data" / "processed"
CHROMA_DIR = Path(__file__).parent.parent / "data" / "chroma_db"
COLLECTION_NAME = "emprendedores"
CHUNK_SIZE = 500
CHUNK_OVERLAP = 50


def chunk_text(text: str, chunk_size: int = CHUNK_SIZE, overlap: int = CHUNK_OVERLAP) -> list[str]:
    """Divide texto en chunks de tamaño aproximado con solapamiento."""
    words = text.split()
    chunks = []
    start = 0
    while start < len(words):
        end = start + chunk_size
        chunk = " ".join(words[start:end])
        chunks.append(chunk)
        start += chunk_size - overlap
    return chunks


def make_chunk_id(article_index: int, chunk_index: int, categoria: str) -> str:
    safe_cat = re.sub(r"[^a-z0-9]", "_", categoria.lower())
    return f"{safe_cat}_{article_index}_{chunk_index}"


def build_metadata(article: dict) -> dict:
    """Construye metadatos planos para ChromaDB (solo strings, ints, floats, bools)."""
    return {
        "titulo": article.get("titulo", "")[:500],
        "url": article.get("url", "")[:500],
        "fecha": article.get("fecha", ""),
        "autor": article.get("autor", "")[:200],
        "categoria_principal": article.get("categoria_principal", "otros"),
        "carpeta_origen": article.get("carpeta_origen", ""),
        "keywords": ", ".join(article.get("keywords", []))[:500],
        "categorias_originales": ", ".join(article.get("categorias_originales", []))[:500],
    }


def sample_articles(articles: list, n: int) -> list:
    """Muestra estratificada: toma artículos de cada categoría proporcionalmente."""
    by_cat: dict = {}
    for a in articles:
        cat = a.get("categoria_principal", "otros")
        by_cat.setdefault(cat, []).append(a)

    sampled = []
    for cat, items in by_cat.items():
        k = max(1, round(n * len(items) / len(articles)))
        sampled.extend(random.sample(items, min(k, len(items))))

    random.shuffle(sampled)
    return sampled[:n]


def index_all(sample: int = 0):
    CHROMA_DIR.mkdir(parents=True, exist_ok=True)

    gemini_api_key = os.getenv("GEMINI_API_KEY")
    if not gemini_api_key:
        raise ValueError("GEMINI_API_KEY no encontrada en .env")

    ef = embedding_functions.GoogleGenerativeAiEmbeddingFunction(
        api_key=gemini_api_key,
        model_name="models/gemini-embedding-001"
    )

    client = chromadb.PersistentClient(path=str(CHROMA_DIR))

    existing = client.list_collections()
    if COLLECTION_NAME in existing:
        print(f"Colección '{COLLECTION_NAME}' ya existe. Eliminando para reindexar...")
        client.delete_collection(COLLECTION_NAME)

    collection = client.create_collection(
        name=COLLECTION_NAME,
        embedding_function=ef,
        metadata={"hnsw:space": "cosine"}
    )

    all_articles_file = PROCESSED_DIR / "_all_articles.json"
    if not all_articles_file.exists():
        raise FileNotFoundError(
            f"No se encontró {all_articles_file}. Ejecuta primero process_knowledge.py"
        )

    with open(all_articles_file, "r", encoding="utf-8") as f:
        articles = json.load(f)

    if sample > 0:
        articles = sample_articles(articles, sample)
        print(f"Muestra seleccionada: {len(articles)} artículos de {sample} solicitados")

    print(f"Indexando {len(articles)} artículos...")

    batch_docs = []
    batch_ids = []
    batch_metas = []
    BATCH_SIZE = 100
    total_chunks = 0

    for art_idx, article in enumerate(articles):
        contenido = article.get("contenido", "").strip()
        titulo = article.get("titulo", "")

        if not contenido:
            continue

        full_text = f"{titulo}\n\n{contenido}" if titulo else contenido
        chunks = chunk_text(full_text)

        metadata = build_metadata(article)

        for chunk_idx, chunk in enumerate(chunks):
            chunk_id = make_chunk_id(art_idx, chunk_idx, article.get("carpeta_origen", "otros"))
            batch_docs.append(chunk)
            batch_ids.append(chunk_id)
            batch_metas.append({**metadata, "chunk_index": chunk_idx, "total_chunks": len(chunks)})
            total_chunks += 1

            if len(batch_docs) >= BATCH_SIZE:
                collection.add(documents=batch_docs, ids=batch_ids, metadatas=batch_metas)
                batch_docs, batch_ids, batch_metas = [], [], []
                print(f"  [{total_chunks} chunks indexados...]")  # noqa: G004

    if batch_docs:
        collection.add(documents=batch_docs, ids=batch_ids, metadatas=batch_metas)

    print("\n✅ Indexación completa:")
    print(f"   - {len(articles)} artículos procesados")
    print(f"   - {total_chunks} chunks indexados en ChromaDB")
    print(f"   - Base de datos en: {CHROMA_DIR}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--sample", type=int, default=0,
                        help="Número de artículos a indexar (0 = todos)")
    args = parser.parse_args()
    index_all(sample=args.sample)
