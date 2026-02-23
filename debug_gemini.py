#!/usr/bin/env python3
"""
Diagnóstico simple del problema con Gemini API.
"""

import os
import google.generativeai as genai

def debug_gemini():
    """Diagnostica el problema con Gemini."""
    
    print("🔍 DIAGNÓSTICO DE GEMINI API")
    print("=" * 40)
    
    # 1. Verificar API key
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        print("❌ GEMINI_API_KEY no encontrada")
        print("   Configúrala en el archivo .env")
        return
    
    print("✅ API Key encontrada")
    print(f"   Longitud: {len(api_key)} caracteres")
    
    # 2. Intentar configurar
    try:
        genai.configure(api_key=api_key)
        print("✅ Configuración de API exitosa")
    except Exception as e:
        print(f"❌ Error en configuración: {e}")
        return
    
    # 3. Probar modelo simple
    print("\n🤖 Probando modelo...")
    try:
        model = genai.GenerativeModel('gemini-pro')
        response = model.generate_content('Hola')
        print("✅ gemini-pro funciona")
        print(f"   Respuesta: {response.text[:50]}...")
        
        # Si este funciona, actualizar el código
        print("\n🔧 SOLUCIÓN:")
        print("   Usa 'gemini-pro' en lugar de 'gemini-pro-latest'")
        
    except Exception as e:
        print(f"❌ Error con gemini-pro: {e}")
        
        # Probar otros modelos básicos
        models_to_try = ['gemini-1.5-pro', 'gemini-1.5-flash']
        for model_name in models_to_try:
            try:
                model = genai.GenerativeModel(model_name)
                response = model.generate_content('Hola')
                print(f"✅ {model_name} funciona")
                print(f"\n🔧 SOLUCIÓN:")
                print(f"   Usa '{model_name}' en tu código")
                return
            except Exception as e2:
                print(f"❌ {model_name} también falla: {e2}")

if __name__ == "__main__":
    debug_gemini()
