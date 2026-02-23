#!/usr/bin/env python3
"""
Script para reparar la base de datos ChromaDB con el contenido correcto.
"""

import os
import json
import sys
from pathlib import Path

# Añadir el directorio backend al path
sys.path.append(str(Path(__file__).parent / "backend"))

def _check_api_key():
    """Verifica que la API key de Gemini esté configurada."""
    if not os.getenv("GEMINI_API_KEY"):
        print("❌ Se necesita GEMINI_API_KEY para generar embeddings")
        print("   Configura la variable de entorno o el archivo .env")
        return False
    return True


def _setup_chroma_client():
    """Configura y retorna el cliente ChromaDB con embedding function."""
    import chromadb
    from chromadb.utils import embedding_functions
    import google.generativeai as genai
    
    genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
    
    chroma_dir = Path(__file__).parent / "data" / "chroma_db"
    
    # Eliminar base de datos existente
    if chroma_dir.exists():
        import shutil
        shutil.rmtree(chroma_dir)
        print("🗑️  Base de datos antigua eliminada")
    
    client = chromadb.PersistentClient(path=str(chroma_dir))
    
    ef = embedding_functions.GoogleGenerativeAiEmbeddingFunction(
        api_key=os.getenv("GEMINI_API_KEY"),
        model_name="models/gemini-embedding-001"
    )
    
    collection = client.get_or_create_collection(
        name="emprendedores",
        embedding_function=ef,
        metadata={"hnsw:space": "cosine"}
    )
    
    print("✅ Nueva base de datos creada")
    return collection


def _is_elevator_pitch_article(article: dict) -> bool:
    """Determina si un artículo trata sobre elevator pitch."""
    title = article.get('titulo', '').lower()
    content = article.get('contenido', '').lower()
    return 'elevator pitch' in title or 'elevator pitch' in content


def _create_article_metadata(article: dict, json_file: Path, is_elevator_pitch: bool) -> dict:
    """Crea los metadatos para un artículo."""
    return {
        'titulo': article.get('titulo', ''),
        'url': article.get('url', ''),
        'fecha': article.get('fecha', ''),
        'categoria_principal': article.get('categoria_principal', ''),
        'carpeta_origen': article.get('carpeta_origen', ''),
        'archivo_origen': json_file.name,
        'is_elevator_pitch': is_elevator_pitch
    }


def _load_articles_from_file(json_file: Path) -> tuple[list[dict], int]:
    """Carga artículos desde un archivo JSON y retorna los artículos y conteo de elevator pitch."""
    import json
    
    articles_data = []
    elevator_pitch_count = 0
    
    try:
        with open(json_file, 'r', encoding='utf-8') as f:
            data = json.load(f)
        
        articles = data if isinstance(data, list) else data.get('articles', [])
        
        for article in articles:
            if not isinstance(article, dict):
                continue
            
            is_elevator_pitch = _is_elevator_pitch_article(article)
            
            if is_elevator_pitch:
                elevator_pitch_count += 1
                print(f"📌 Elevator pitch encontrado: {article.get('titulo', '')}")
            
            article_data = {
                'id': f"{json_file.stem}_{len(articles_data)}",
                'document': article.get('contenido', ''),
                'metadata': _create_article_metadata(article, json_file, is_elevator_pitch)
            }
            articles_data.append(article_data)
            
    except Exception as e:
        print(f"❌ Error procesando {json_file}: {e}")
    
    return articles_data, elevator_pitch_count


def _insert_articles_in_batches(collection, articles: list[dict]):
    """Inserta artículos en la colección en lotes."""
    batch_size = 100
    for i in range(0, len(articles), batch_size):
        batch = articles[i:i+batch_size]
        
        ids = [item['id'] for item in batch]
        documents = [item['document'] for item in batch]
        metadatas = [item['metadata'] for item in batch]
        
        collection.add(
            ids=ids,
            documents=documents,
            metadatas=metadatas
        )
        
        print(f"✅ Procesados {min(i+batch_size, len(articles))}/{len(articles)} artículos")


def fix_chroma_db():
    """Reparar la base de datos ChromaDB."""
    print("🔧 REPARACIÓN DE CHROMADB")
    print("=" * 50)
    
    if not _check_api_key():
        return False
    
    try:
        collection = _setup_chroma_client()
        
        # Cargar y procesar artículos
        all_articles = []
        total_elevator_pitch = 0
        
        data_dir = Path(__file__).parent / "data" / "processed"
        for json_file in data_dir.glob("*.json"):
            if json_file.name == "_stats.json":
                continue
            
            articles, elevator_pitch_count = _load_articles_from_file(json_file)
            all_articles.extend(articles)
            total_elevator_pitch += elevator_pitch_count
        
        print(f"📊 Total artículos a procesar: {len(all_articles)}")
        print(f"🎯 Artículos elevator pitch: {total_elevator_pitch}")
        
        _insert_articles_in_batches(collection, all_articles)
        
        print("🎉 Base de datos reparada con éxito")
        print(f"📚 Total documentos: {collection.count()}")
        
        # Probar búsqueda de elevator pitch
        print("\n🔍 Probando búsqueda de elevator pitch...")
        
        results = collection.query(
            query_texts=["elevator pitch qué es y cómo hacerlo"],
            n_results=5,
            include=["documents", "metadatas", "distances"]
        )
        
        print(f"📊 Resultados encontrados: {len(results['documents'][0])}")
        
        for i, (doc, meta, distance) in enumerate(zip(
            results['documents'][0], 
            results['metadatas'][0], 
            results['distances'][0]
        )):
            print(f"\n{i+1}. {meta.get('titulo', 'Sin título')}")
            print(f"   Relevancia: {round(1 - distance, 3)}")
            print(f"   Categoría: {meta.get('categoria_principal', 'Sin categoría')}")
            print(f"   Contenido: {doc[:150]}...")
        
        return True
        
    except Exception as e:
        print(f"❌ Error en reparación: {e}")
        return False

if __name__ == "__main__":
    success = fix_chroma_db()
    
    if success:
        print("\n✅ REPARACIÓN COMPLETADA")
        print("🚀 Ahora el sistema debería encontrar elevator pitch correctamente")
    else:
        print("\n❌ LA REPARACIÓN FALLÓ")
        print("🔧 Revisa la configuración y vuelve a intentar")
