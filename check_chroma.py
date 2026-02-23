#!/usr/bin/env python3
"""
Verificar el estado de la base de datos ChromaDB sin necesidad de API key.
"""

import os
import sys
from pathlib import Path

# Constantes
ELEVATOR_PITCH_TERM = "elevator pitch"

# Añadir el directorio backend al path
sys.path.append(str(Path(__file__).parent / "backend"))

def check_chroma_db():
    """Verificar el estado de ChromaDB."""
    
    print("🔍 VERIFICACIÓN DE CHROMADB")
    print("=" * 50)
    
    # Verificar si existe el directorio de ChromaDB
    chroma_dir = Path(__file__).parent / "data" / "chroma_db"
    if not chroma_dir.exists():
        print("❌ El directorio de ChromaDB no existe")
        print(f"   Ruta esperada: {chroma_dir}")
        return
    
    print(f"✅ Directorio ChromaDB encontrado: {chroma_dir}")
    
    # Listar archivos en el directorio
    files = list(chroma_dir.rglob("*"))
    print(f"📁 Archivos encontrados: {len(files)}")
    
    for file in files[:10]:  # Mostrar primeros 10
        print(f"   • {file.relative_to(chroma_dir)}")
    
    if len(files) > 10:
        print(f"   ... y {len(files) - 10} archivos más")
    
    # Intentar conectar sin embedding function
    try:
        import chromadb
        client = chromadb.PersistentClient(path=str(chroma_dir))
        
        # Listar colecciones
        collections = client.list_collections()
        print(f"\n📚 Colecciones encontradas: {len(collections)}")
        
        for collection in collections:
            print(f"\n   Colección: {collection.name}")
            print(f"   ID: {collection.id}")
            
            # Intentar obtener count
            try:
                count = collection.count()
                print(f"   Documentos: {count}")
                
                # Si hay documentos, mostrar algunos ejemplos
                if count > 0:
                    print("   Muestra de documentos:")
                    results = collection.get(limit=3, include=["metadatas", "documents"])
                    
                    for i, (doc, meta) in enumerate(zip(results["documents"], results["metadatas"])):
                        print(f"     {i+1}. {meta.get('titulo', 'Sin título')}")
                        print(f"        URL: {meta.get('url', 'Sin URL')}")
                        print(f"        Categoría: {meta.get('categoria_principal', 'Sin categoría')}")
                        print(f"        Contenido: {doc[:100]}...")
                        print()
                
            except Exception as e:
                print(f"   ❌ Error al obtener count: {e}")
        
    except Exception as e:
        print(f"❌ Error al conectar con ChromaDB: {e}")
        print("   Posibles causas:")
        print("   • ChromaDB no está instalado")
        print("   • La base de datos está corrupta")
        print("   • Permisos incorrectos")

def check_elevator_pitch_content():
    """Verificar específicamente el contenido de elevator pitch."""
    
    print("\n" + "=" * 50)
    print("🔍 BÚSQUEDA DE ELEVATOR PITCH EN JSON")
    print("=" * 50)
    
    # Buscar en los archivos JSON directamente
    data_dir = Path(__file__).parent / "data" / "processed"
    elevator_pitch_articles = []
    
    for json_file in data_dir.glob("*.json"):
        try:
            import json
            with open(json_file, 'r', encoding='utf-8') as f:
                articles = json.load(f)
                
            for article in articles:
                title = article.get('titulo', '').lower()
                content = article.get('contenido', '').lower()
                keywords = article.get('keywords', [])
                
                if (ELEVATOR_PITCH_TERM in title or 
                    ELEVATOR_PITCH_TERM in content or 
                    any(ELEVATOR_PITCH_TERM in str(k).lower() for k in keywords)):
                    
                    elevator_pitch_articles.append({
                        'file': json_file.name,
                        'title': article.get('titulo', ''),
                        'url': article.get('url', ''),
                        'category': article.get('categoria_principal', ''),
                        'content_preview': article.get('contenido', '')[:200]
                    })
                    
        except Exception as e:
            print(f"❌ Error leyendo {json_file}: {e}")
    
    print(f"📊 Artículos sobre elevator pitch encontrados: {len(elevator_pitch_articles)}")
    
    for i, article in enumerate(elevator_pitch_articles[:5], 1):
        print(f"\n   {i}. {article['title']}")
        print(f"      Archivo: {article['file']}")
        print(f"      URL: {article['url']}")
        print(f"      Categoría: {article['category']}")
        print(f"      Contenido: {article['content_preview']}...")

if __name__ == "__main__":
    check_chroma_db()
    check_elevator_pitch_content()
