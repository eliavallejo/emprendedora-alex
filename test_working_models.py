#!/usr/bin/env python3
"""
Script para probar qué modelos Gemini funcionan con tu API key.
"""

import os
import google.generativeai as genai
from pathlib import Path

def test_model(model_name):
    """Prueba un modelo específico."""
    try:
        gemini_api_key = os.getenv("GEMINI_API_KEY")
        genai.configure(api_key=gemini_api_key)
        
        model = genai.GenerativeModel(model_name=model_name)
        response = model.generate_content("Hola, ¿qué puedes hacer?")
        
        print(f"✅ {model_name} - FUNCIONA")
        return True
        
    except Exception as e:
        print(f"❌ {model_name} - ERROR: {str(e)}")
        return False

def main():
    print("🧪 Probando modelos Gemini disponibles")
    print("=" * 50)
    
    # Verificar API key
    if not os.getenv("GEMINI_API_KEY"):
        print("❌ Error: GEMINI_API_KEY no configurada")
        return
    
    # Lista de modelos a probar
    models_to_test = [
        "models/gemini-1.5-pro",
        "models/gemini-1.5-flash",
        "models/gemini-1.5-flash-8b",
        "models/gemini-pro",
        "models/gemini-pro-latest",
        "gemini-1.5-pro",
        "gemini-1.5-flash",
        "gemini-pro"
    ]
    
    working_models = []
    
    for model in models_to_test:
        if test_model(model):
            working_models.append(model)
    
    print("\n" + "=" * 50)
    print("📊 RESUMEN:")
    print(f"✅ Modelos que funcionan: {len(working_models)}")
    for model in working_models:
        print(f"   • {model}")
    
    if working_models:
        print(f"\n🎯 Usa uno de estos modelos en tu código:")
        print(f"   model_name = \"{working_models[0]}\"")
    else:
        print("\n❌ Ningún modelo funcionó. Revisa tu API key.")

if __name__ == "__main__":
    main()
