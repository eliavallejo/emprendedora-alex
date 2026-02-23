#!/usr/bin/env python3
"""
Script para diagnosticar por qué la búsqueda de elevator pitch falla.
"""

import os
import sys
from pathlib import Path

# Añadir el directorio backend al path
sys.path.append(str(Path(__file__).parent / "backend"))

from rag import search_knowledge, generate_answer

def debug_search():
    """Diagnostica el problema de búsqueda."""
    
    print("🔍 DIAGNÓSTICO DE BÚSQUEDA RAG")
    print("=" * 50)
    
    # Verificar API key
    if not os.getenv("GEMINI_API_KEY"):
        print("❌ GEMINI_API_KEY no configurada")
        return
    
    # 1. Probar búsqueda directa
    print("\n1️⃣ Buscando 'elevator pitch'...")
    chunks = search_knowledge("elevator pitch", top_k=10)
    
    print(f"📊 Encontrados {len(chunks)} chunks:")
    for i, chunk in enumerate(chunks[:3], 1):
        print(f"\n   Chunk {i}:")
        print(f"   Título: {chunk['titulo']}")
        print(f"   Categoría: {chunk['categoria']}")
        print(f"   Relevancia: {chunk['relevancia']}")
        print(f"   Contenido: {chunk['contenido'][:100]}...")
    
    # 2. Probar búsqueda en inglés
    print("\n2️⃣ Buscando 'what is elevator pitch'...")
    chunks_en = search_knowledge("what is elevator pitch", top_k=5)
    print(f"📊 Encontrados {len(chunks_en)} chunks")
    
    # 3. Probar búsqueda con términos en español
    print("\n3️⃣ Buscando 'discurso ascensor'...")
    chunks_alt = search_knowledge("discurso ascensor", top_k=5)
    print(f"📊 Encontrados {len(chunks_alt)} chunks")
    
    # 4. Probar búsqueda más amplia
    print("\n4️⃣ Buscando 'presentar proyecto'...")
    chunks_broad = search_knowledge("presentar proyecto", top_k=5)
    print(f"📊 Encontrados {len(chunks_broad)} chunks")
    
    # 5. Probar generación completa
    print("\n5️⃣ Probando generación completa...")
    try:
        result = generate_answer("What is an elevator pitch and how to do it?")
        print(f"✅ Generación exitosa")
        print(f"📄 Chunks usados: {result['chunks_usados']}")
        print(f"📝 Respuesta: {result['respuesta'][:200]}...")
        
        if result['chunks_usados'] == 0:
            print("❌ PROBLEMA: No se encontraron chunks relevantes")
        else:
            print("✅ Se encontraron chunks relevantes")
            
    except Exception as e:
        print(f"❌ Error en generación: {e}")
    
    # 6. Análisis del problema
    print("\n" + "=" * 50)
    print("🔍 ANÁLISIS DEL PROBLEMA:")
    
    if len(chunks) == 0:
        print("❌ La búsqueda directa falla completamente")
        print("   Posibles causas:")
        print("   • Problemas con la base de datos ChromaDB")
        print("   • Embeddings no generados correctamente")
        print("   • Configuración del modelo de embedding")
    else:
        print("✅ La búsqueda encuentra contenido")
        print("   El problema puede estar en:")
        print("   • Filtrado por categoría")
        print("   • Umbral de relevancia demasiado alto")
        print("   • Procesamiento del contexto")

if __name__ == "__main__":
    debug_search()
