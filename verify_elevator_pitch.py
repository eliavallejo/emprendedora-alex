#!/usr/bin/env python3
"""
Verificación específica de contenido sobre elevator pitch.
"""

import json
from pathlib import Path

# Constantes
ELEVATOR_PITCH_TERM = "elevator pitch"

def _load_articles_from_json(json_file: Path) -> list[dict]:
    """Carga artículos desde un archivo JSON."""
    with open(json_file, 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    if isinstance(data, list):
        return data
    elif isinstance(data, dict) and 'articles' in data:
        return data['articles']
    else:
        print(f"⚠️  Formato inesperado en {json_file.name}")
        return []


def _check_article_matches_elevator_pitch(article: dict) -> tuple[bool, str]:
    """Verifica si un artículo coincide con elevator pitch y retorna el tipo de coincidencia."""
    title = article.get('titulo', '').lower()
    content = article.get('contenido', '').lower()
    keywords = article.get('keywords', [])
    
    title_match = ELEVATOR_PITCH_TERM in title
    content_match = ELEVATOR_PITCH_TERM in content
    keyword_match = any(ELEVATOR_PITCH_TERM in str(k).lower() for k in keywords)
    
    if title_match:
        return True, 'title'
    elif content_match:
        return True, 'content'
    elif keyword_match:
        return True, 'keywords'
    else:
        return False, ''


def _create_elevator_pitch_article(article: dict, json_file: Path, match_type: str) -> dict:
    """Crea un diccionario de artículo elevator pitch."""
    return {
        'file': json_file.name,
        'title': article.get('titulo', ''),
        'url': article.get('url', ''),
        'category': article.get('categoria_principal', ''),
        'content_preview': article.get('contenido', '')[:300],
        'match_type': match_type
    }


def _print_elevator_pitch_articles(articles: list[dict]):
    """Imprime los artículos elevator pitch encontrados."""
    print("\n🎯 ARTÍCULOS RELEVANTES:")
    for i, article in enumerate(articles[:10], 1):
        print(f"\n{i}. {article['title']}")
        print(f"   📁 Archivo: {article['file']}")
        print(f"   🔗 URL: {article['url']}")
        print(f"   📂 Categoría: {article['category']}")
        print(f"   🎯 Match: {article['match_type']}")
        print(f"   📄 Contenido: {article['content_preview']}...")


def _print_no_articles_suggestions():
    """Imprime sugerencias cuando no se encuentran artículos."""
    print("❌ NO se encontraron artículos sobre elevator pitch")
    print("\n🔍 Sugerencias:")
    print("   • Verificar que los datos estén cargados en ChromaDB")
    print("   • Revisar el proceso de indexación")
    print("   • Comprobar si los archivos JSON contienen el término")


def verify_elevator_pitch_content():
    """Verificar el contenido real sobre elevator pitch."""
    print("🔍 VERIFICACIÓN ESPECÍFICA DE ELEVATOR PITCH")
    print("=" * 60)
    
    data_dir = Path(__file__).parent / "data" / "processed"
    elevator_pitch_articles = []
    
    for json_file in data_dir.glob("*.json"):
        if json_file.name == "_stats.json":
            continue
            
        try:
            articles = _load_articles_from_json(json_file)
            
            for article in articles:
                if not isinstance(article, dict):
                    continue
                    
                matches, match_type = _check_article_matches_elevator_pitch(article)
                
                if matches:
                    elevator_pitch_article = _create_elevator_pitch_article(
                        article, json_file, match_type
                    )
                    elevator_pitch_articles.append(elevator_pitch_article)
                    
        except Exception as e:
            print(f"❌ Error leyendo {json_file.name}: {e}")
    
    print(f"📊 Artículos sobre '{ELEVATOR_PITCH_TERM}' encontrados: {len(elevator_pitch_articles)}")
    
    if elevator_pitch_articles:
        _print_elevator_pitch_articles(elevator_pitch_articles)
    else:
        _print_no_articles_suggestions()
    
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
            print("✅ Conexión exitosa a ChromaDB")
            print("📚 Colección: emprendedores")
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
        print("\n✅ VERIFICACIÓN: Hay {} artículos sobre elevator pitch en los JSON".format(len(articles)))
        print("🔧 El problema está en la búsqueda/indexación de ChromaDB")
    else:
        print("\n❌ VERIFICACIÓN: No hay contenido sobre elevator pitch")
        print("🔧 Necesario cargar/indexar los datos")
