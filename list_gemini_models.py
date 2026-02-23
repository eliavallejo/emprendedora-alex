#!/usr/bin/env python3
"""
Lista de modelos Gemini conocidos y sus características.
"""

def print_gemini_models():
    """Muestra la lista de modelos Gemini conocidos."""
    
    print("🔍 MODELOS GEMINI DISPONIBLES (v1beta)")
    print("=" * 60)
    
    # Modelos de generación
    print("\n🎯 MODELOS PARA GENERACIÓN DE TEXTO:")
    print("-" * 40)
    
    generation_models = [
        {
            "name": "gemini-1.5-flash",
            "description": "Modelo rápido y económico",
            "cost": "Muy bajo",
            "speed": "Rápido",
            "quality": "Buena"
        },
        {
            "name": "gemini-1.5-flash-8b",
            "description": "Modelo ultra ligero y económico",
            "cost": "El más bajo",
            "speed": "Muy rápido",
            "quality": "Aceptable"
        },
        {
            "name": "gemini-1.5-pro",
            "description": "Modelo balanceado",
            "cost": "Medio",
            "speed": "Medio",
            "quality": "Alta"
        },
        {
            "name": "gemini-1.5-pro-latest",
            "description": "Versión más reciente de Pro",
            "cost": "Medio-alto",
            "speed": "Medio",
            "quality": "Muy alta"
        },
        {
            "name": "gemini-pro",
            "description": "Modelo Pro original",
            "cost": "Medio",
            "speed": "Medio",
            "quality": "Alta"
        },
        {
            "name": "gemini-pro-vision",
            "description": "Modelo con capacidades visuales",
            "cost": "Medio-alto",
            "speed": "Medio",
            "quality": "Alta"
        }
    ]
    
    for model in generation_models:
        print(f"📋 {model['name']}")
        print(f"   Descripción: {model['description']}")
        print(f"   Costo: {model['cost']} | Velocidad: {model['speed']} | Calidad: {model['quality']}")
        print()
    
    # Modelos de embedding
    print("🔗 MODELOS PARA EMBEDDINGS:")
    print("-" * 40)
    
    embedding_models = [
        {
            "name": "models/gemini-embedding-001",
            "description": "Modelo de embedding estándar",
            "dimensions": "768",
            "cost": "Bajo"
        },
        {
            "name": "models/text-embedding-004",
            "description": "Modelo de embedding alternativo",
            "dimensions": "768",
            "cost": "Bajo"
        }
    ]
    
    for model in embedding_models:
        print(f"📋 {model['name']}")
        print(f"   Descripción: {model['description']}")
        print(f"   Dimensiones: {model['dimensions']} | Costo: {model['cost']}")
        print()
    
    # Recomendaciones
    print("💡 RECOMENDACIONES PARA TU PROYECTO:")
    print("-" * 40)
    print("🚀 **OPCIÓN ECONÓMICA RECOMENDADA:**")
    print("   • gemini-1.5-flash-8b (el más barato)")
    print("   • gemini-1.5-flash (balance costo-calidad)")
    print()
    print("📊 **OPCIÓN CALIDAD:**")
    print("   • gemini-1.5-pro (mejor calidad)")
    print("   • gemini-1.5-pro-latest (última versión)")
    print()
    print("🔧 **CAMBIO NECESARIO:**")
    print("   Reemplaza 'gemini-1.5-flash' con 'gemini-1.5-flash-8b'")
    print("   o prueba con 'gemini-1.5-pro' si necesitas más calidad")

if __name__ == "__main__":
    print_gemini_models()
