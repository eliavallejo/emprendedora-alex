#!/usr/bin/env python3
"""
Script para verificar los modelos disponibles en la API de Gemini.
"""

import os
import google.generativeai as genai
from pathlib import Path

def check_available_models():
    """Lista todos los modelos disponibles en la API de Gemini."""
    
    # Verificar que la API key esté configurada
    if not os.getenv("GEMINI_API_KEY"):
        print("❌ Error: GEMINI_API_KEY no está configurada")
        print("   Por favor, configura la variable de entorno o el archivo .env")
        return
    
    print("🔑 API Key de Gemini configurada correctamente")
    
    try:
        # Configurar la API
        gemini_api_key = os.getenv("GEMINI_API_KEY")
        genai.configure(api_key=gemini_api_key)
        
        print("🔍 Listando modelos disponibles...")
        print("=" * 60)
        
        # Listar todos los modelos
        models = genai.list_models()
        
        # Filtrar modelos que soportan generateContent
        generate_content_models = []
        embedding_models = []
        
        for model in models:
            model_name = model.name
            display_name = model.display_name
            supported_methods = model.supported_generation_methods
            
            print(f"📋 Modelo: {display_name}")
            print(f"   ID: {model_name}")
            print(f"   Métodos soportados: {supported_methods}")
            print("-" * 40)
            
            if "generateContent" in supported_methods:
                generate_content_models.append(model_name)
            if "embedContent" in supported_methods:
                embedding_models.append(model_name)
        
        print("\n" + "=" * 60)
        print("🎯 MODELOS PARA GENERACIÓN DE TEXTO:")
        for model in generate_content_models:
            print(f"   ✅ {model}")
        
        print("\n🔗 MODELOS PARA EMBEDDINGS:")
        for model in embedding_models:
            print(f"   ✅ {model}")
        
        # Recomendaciones
        print("\n" + "=" * 60)
        print("💡 RECOMENDACIONES:")
        
        # Buscar modelos económicos para generación
        economic_models = [m for m in generate_content_models if "flash" in m.lower() or "1.5-flash" in m]
        if economic_models:
            print("   🚀 Modelos económicos recomendados:")
            for model in economic_models:
                print(f"      • {model}")
        
        # Buscar modelos estándar
        standard_models = [m for m in generate_content_models if "pro" in m.lower()]
        if standard_models:
            print("   📊 Modelos estándar:")
            for model in standard_models:
                print(f"      • {model}")
        
        return generate_content_models, embedding_models
        
    except Exception as e:
        print(f"❌ Error al listar modelos: {str(e)}")
        return [], []

if __name__ == "__main__":
    print("🔍 Verificación de modelos disponibles en Gemini API")
    print("=" * 60)
    
    gen_models, emb_models = check_available_models()
    
    if gen_models:
        print(f"\n✅ Se encontraron {len(gen_models)} modelos para generación")
        print(f"✅ Se encontraron {len(emb_models)} modelos para embeddings")
    else:
        print("\n❌ No se pudieron obtener los modelos")
