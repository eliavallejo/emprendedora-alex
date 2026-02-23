#!/usr/bin/env python3
"""
Script para probar la configuración de Gemini con el modelo económico.
"""

import os
from pathlib import Path
import sys

# Añadir el directorio backend al path
sys.path.append(str(Path(__file__).parent / "backend"))

from rag import generate_answer

def test_gemini_config():
    """Prueba la configuración de Gemini con una pregunta simple."""
    
    # Verificar que la API key esté configurada
    if not os.getenv("GEMINI_API_KEY"):
        print("❌ Error: GEMINI_API_KEY no está configurada")
        print("   Por favor, configura la variable de entorno o el archivo .env")
        return False
    
    print("🔑 API Key de Gemini configurada correctamente")
    
    # Probar con una pregunta simple
    test_question = "¿Qué es el emprendimiento?"
    print("🤖 Probando con la pregunta: '" + test_question + "'")
    
    try:
        result = generate_answer(test_question)
        
        print("✅ Respuesta generada exitosamente")
        print("📊 Modelo usado: " + result['modelo_usado'])
        print("📄 Chunks usados: " + str(result['chunks_usados']))
        print("💰 Tokens usados: " + str(result.get('tokens_usados', 'No disponible')))
        print("📝 Longitud de respuesta: " + str(len(result['respuesta'])) + " caracteres")
        
        # Verificar que se esté usando el modelo económico
        if result['modelo_usado'] == 'gemini-1.5-flash':
            print("✅ Usando el modelo económico gemini-1.5-flash")
        else:
            print("⚠️  Modelo inesperado: " + result['modelo_usado'])
        
        return True
        
    except Exception as e:
        print("❌ Error al generar respuesta: " + str(e))
        return False

if __name__ == "__main__":
    print("🧪 Test de configuración de Gemini")
    print("=" * 40)
    
    success = test_gemini_config()
    
    print("=" * 40)
    if success:
        print("✅ Test completado exitosamente")
        print("💡 La configuración está lista para usar el modelo económico")
    else:
        print("❌ El test falló")
        print("🔧 Revisa la configuración y vuelve a intentar")
