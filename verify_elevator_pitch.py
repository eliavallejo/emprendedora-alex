#!/usr/bin/env python3
"""
Verificación específica de contenido sobre elevator pitch.
"""

import json
from pathlib import Path

def verify_elevator_pitch_content():
    """Verificar el contenido real sobre elevator pitch."""
    
    print("🔍 VERIFICACIÓN ESPECÍFICA DE ELEVATOR PITCH")
    print("=" * 60)
    
    data_dir = Path(__file__).parent / "data" / "processed"
    elevator_pitch_articles = []
    search_term = "elevator pitch"
    
    for json_file in data_dir.glob("*.json"):
        if json_file.name == "_stats.json":
            continue  # Omitir archivo de estadísticas
            
        try:
            with open(json_file, 'r', encoding='utf-8') as f:
                data = json.load(f)
            
            # Verificar si es una lista o un diccionario
            if isinstance(data, list):
                articles = data
            elif isinstance(data, dict) and 'articles' in data:
                articles = data['articles']
            else:
                print(f"⚠️  Formato inesperado en {json_file.name}")
                continue
            
            for article in articles:
                if not isinstance(article, dict):
                    continue
                    
                title = article.get('titulo', '').lower()
                content = article.get('contenido', '').lower()
                keywords = article.get('keywords', [])
                
                # Búsqueda más específica
                title_match = search_term in title
                content_match = search_term in content
                keyword_match = any(search_term in str(k).lower() for k in keywords)
                
                if title_match or content_match or keyword_match:
                    elevator_pitch_articles.append({
                        'file': json_file.name,
                        'title': article.get('titulo', ''),
                        'url': article.get('url', ''),
                        'category': article.get('categoria_principal', ''),
                        'content_preview': article.get('contenido', '')[:300],
                        'match_type': 'title' if title_match else ('content' if content_match else 'keywords')
                    })
                    
        except Exception as e:
            print(f"❌ Error leyendo {json_file.name}: {e}")
    
    print(f"📊 Artículos sobre '{search_term}' encontrados: {len(elevator_pitch_articles)}")
    
    if elevator_pitch_articles:
        print("\n🎯 ARTÍCULOS RELEVANTES:")
        for i, article in enumerate(elevator_pitch_articles[:10], 1):
            print(f"\n{i}. {article['title']}")
            print(f"   📁 Archivo: {article['file']}")
            print(f"   🔗 URL: {article['url']}")
            print(f"   📂 Categoría: {article['category']}")
            print(f"   🎯 Match: {article['match_type']}")
            print(f"   📄 Contenido: {article['content_preview']}...")
    else:
        print("❌ NO se encontraron artículos sobre elevator pitch")
        print("\n🔍 Sugerencias:")
        print("   • Verificar que los datos estén cargados en ChromaDB")
        print("   • Revisar el proceso de indexación")
        print("   • Comprobar si los archivos JSON contienen el término")
    
    return elevator_pitch_articles

def check_chroma_connection():
    """Verificar conexión con ChromaDB."""
    
    print("\n" + "=" * 60)
    print("🔍 VERIFICACIÓN DE CHROMADB")
    print("=" * 60)
    
    try:
        import chromadb
        chroma_dir = Path(__file__).parent / "data" / "chroma_db"
        
        client = chromadb.PersistentClient(path=str(chroma_dir))
        
        # Intentar obtener la colección directamente
        try:
            collection = client.get_collection("emprendedores")
            count = collection.count()
            print(f"✅ Conexión exitosa a ChromaDB")
            print(f"📚 Colección: emprendedores")
            print(f"📄 Documentos totales: {count}")
            
            # Buscar específicamente elevator pitch
            try:
                # Búsqueda simple sin embedding
                results = collection.get(
                    where={"titulo": {"$contains": "elevator pitch"}},
                    limit=5
                )
                
                print(f"🔍 Búsqueda directa de 'elevator pitch': {len(results['ids'])} resultados")
                
                for i, (doc_id, metadata) in enumerate(zip(results['ids'], results['metadatas'])):
                    print(f"   {i+1}. {metadata.get('titulo', 'Sin título')}")
                    print(f"      URL: {metadata.get('url', 'Sin URL')}")
                    
            except Exception as e:
                print(f"⚠️  Error en búsqueda directa: {e}")
                
        except Exception as e:
            print(f"❌ Error al obtener colección: {e}")
            
    except ImportError:
        print("❌ ChromaDB no está instalado")
    except Exception as e:
        print(f"❌ Error general: {e}")

if __name__ == "__main__":
    articles = verify_elevator_pitch_content()
    check_chroma_connection()
    
    if articles:
        print(f"\n✅ VERIFICACIÓN: Hay {len(articles)} artículos sobre elevator pitch en los JSON")
        print("🔧 El problema está en la búsqueda/indexación de ChromaDB")
    else:
        print("\n❌ VERIFICACIÓN: No hay contenido sobre elevator pitch")
        print("🔧 Necesario cargar/indexar los datos")
