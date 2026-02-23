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

def fix_chroma_db():
    """Reparar la base de datos ChromaDB."""
    
    print("🔧 REPARACIÓN DE CHROMADB")
    print("=" * 50)
    
    # Verificar API key
    if not os.getenv("GEMINI_API_KEY"):
        print("❌ Se necesita GEMINI_API_KEY para generar embeddings")
        print("   Configura la variable de entorno o el archivo .env")
        return False
    
    try:
        import chromadb
        from chromadb.utils import embedding_functions
        import google.generativeai as genai
        
        # Configurar API
        genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
        
        # Directorios
        chroma_dir = Path(__file__).parent / "data" / "chroma_db"
        data_dir = Path(__file__).parent / "data" / "processed"
        
        # Eliminar base de datos existente
        if chroma_dir.exists():
            import shutil
            shutil.rmtree(chroma_dir)
            print("🗑️  Base de datos antigua eliminada")
        
        # Crear nueva base de datos
        client = chromadb.PersistentClient(path=str(chroma_dir))
        
        # Configurar embedding function
        ef = embedding_functions.GoogleGenerativeAiEmbeddingFunction(
            api_key=os.getenv("GEMINI_API_KEY"),
            model_name="models/gemini-embedding-001"
        )
        
        # Crear colección
        collection = client.get_or_create_collection(
            name="emprendedores",
            embedding_function=ef,
            metadata={"hnsw:space": "cosine"}
        )
        
        print("✅ Nueva base de datos creada")
        
        # Cargar y procesar artículos
        all_articles = []
        elevator_pitch_count = 0
        
        for json_file in data_dir.glob("*.json"):
            if json_file.name == "_stats.json":
                continue
                
            try:
                with open(json_file, 'r', encoding='utf-8') as f:
                    data = json.load(f)
                
                articles = data if isinstance(data, list) else data.get('articles', [])
                
                for article in articles:
                    if not isinstance(article, dict):
                        continue
                    
                    # Verificar si es sobre elevator pitch
                    title = article.get('titulo', '').lower()
                    content = article.get('contenido', '').lower()
                    
                    is_elevator_pitch = ('elevator pitch' in title or 
                                       'elevator pitch' in content)
                    
                    if is_elevator_pitch:
                        elevator_pitch_count += 1
                        print(f"📌 Elevator pitch encontrado: {article.get('titulo', '')}")
                    
                    # Preparar metadatos
                    metadata = {
                        'titulo': article.get('titulo', ''),
                        'url': article.get('url', ''),
                        'fecha': article.get('fecha', ''),
                        'categoria_principal': article.get('categoria_principal', ''),
                        'carpeta_origen': article.get('carpeta_origen', ''),
                        'archivo_origen': json_file.name,
                        'is_elevator_pitch': is_elevator_pitch
                    }
                    
                    # Añadir a la lista
                    all_articles.append({
                        'id': f"{json_file.stem}_{len(all_articles)}",
                        'document': article.get('contenido', ''),
                        'metadata': metadata
                    })
                    
            except Exception as e:
                print(f"❌ Error procesando {json_file}: {e}")
        
        print(f"📊 Total artículos a procesar: {len(all_articles)}")
        print(f"🎯 Artículos elevator pitch: {elevator_pitch_count}")
        
        # Insertar en lotes para evitar sobrecarga
        batch_size = 100
        for i in range(0, len(all_articles), batch_size):
            batch = all_articles[i:i+batch_size]
            
            ids = [item['id'] for item in batch]
            documents = [item['document'] for item in batch]
            metadatas = [item['metadata'] for item in batch]
            
            collection.add(
                ids=ids,
                documents=documents,
                metadatas=metadatas
            )
            
            print(f"✅ Procesados {min(i+batch_size, len(all_articles))}/{len(all_articles)} artículos")
        
        print(f"🎉 Base de datos reparada con éxito")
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
