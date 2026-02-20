"""
Paso 1: Procesar los batch files de Emprendedores.
Lee todos los batch_X.txt, limpia el HTML y extrae metadatos.
Genera JSONs estructurados en data/processed/
"""

import os
import re
import json
from pathlib import Path
from bs4 import BeautifulSoup
from datetime import datetime

KNOWLEDGE_SOURCE = Path("/Users/elia.vallejo/Downloads/Emprendedores")
OUTPUT_DIR = Path(__file__).parent.parent / "data" / "processed"

CATEGORY_MAPPING = {
    "100 Emprendedores": "casos-de-exito",
    "Aceleradoras Incubadoras": "financiacion",
    "Actualidad": "actualidad",
    "Actualidad de franquicias": "franquicias",
    "AfterWork": "otros",
    "Analisis sectoriales": "analisis-sectorial",
    "Automocion": "sectores",
    "Autonomos": "crear-empresa",
    "Ayudas": "financiacion",
    "Bebidas": "sectores",
    "Casa Seat": "otros",
    "Casos de exito": "casos-de-exito",
    "Con baja inversion": "ideas-de-negocio",
    "Convocatorias": "financiacion",
    "Crea tu empresa": "crear-empresa",
    "DANA Valencia": "actualidad",
    "Desarrollo personal": "gestion",
    "Digital": "marketing-ventas",
    "Discapacidad": "otros",
    "Ecommerce": "sectores",
    "Economia": "actualidad",
    "Empresas": "casos-de-exito",
    "Entrevistas": "casos-de-exito",
    "Escapadas": "otros",
    "Españolas": "casos-de-exito",
    "Eventos": "otros",
    "Financiacion": "financiacion",
    "Firmas": "otros",
    "Fiscal y Legal": "fiscal-legal",
    "Formacion": "gestion",
    "Franquicias": "franquicias",
    "Franquicias de bajo coste": "franquicias",
    "Franquicias destacadas": "franquicias",
    "Franquicias nuevas": "franquicias",
    "Gastronomia": "sectores",
    "Gestion": "gestion",
    "Gestion 2": "gestion",
    "Guias y especiales": "guias",
    "Ideas de negocio": "ideas-de-negocio",
    "Innovacion": "innovacion",
    "Innovadoras": "casos-de-exito",
    "Inteligencia Artificial": "innovacion",
    "Lista Emprendedores": "casos-de-exito",
    "Logistica": "gestion",
    "Marketing y Ventas": "marketing-ventas",
    "Mesas redondas": "otros",
    "Moocs": "formacion",
    "Mujeres innovadoras": "casos-de-exito",
    "Notas de prensa": "actualidad",
    "Noticias de empresa": "actualidad",
    "Ocio": "sectores",
    "Oportunidades de negocio": "ideas-de-negocio",
    "Para montar desde casa": "ideas-de-negocio",
    "Patrocinados": "otros",
    "Planes de negocio": "plan-de-negocio",
    "Premios Emprendedores": "casos-de-exito",
    "Publicidad y eventos": "marketing-ventas",
    "Quien te ayuda a emprender": "financiacion",
    "RRHH": "gestion",
    "Redes sociales": "marketing-ventas",
    "Renting": "gestion",
    "Revista": "otros",
    "Sin categoria": "otros",
    "Sostenibilidad": "innovacion",
    "Sostenibles": "innovacion",
    "Startups": "casos-de-exito",
    "Tecnologia": "innovacion",
    "Unicornios": "casos-de-exito",
}


def clean_html(html_content: str) -> str:
    """Elimina tags HTML y devuelve texto limpio."""
    soup = BeautifulSoup(html_content, "html.parser")
    for tag in soup(["script", "style", "figure", "img"]):
        tag.decompose()
    text = soup.get_text(separator=" ", strip=True)
    text = re.sub(r"\s+", " ", text)
    text = re.sub(r"<!-- .*? -->", "", text)
    return text.strip()


def parse_batch_file(filepath: Path, category_folder: str) -> list[dict]:
    """Parsea un batch file y devuelve lista de artículos."""
    with open(filepath, "r", encoding="utf-8") as f:
        raw = f.read()

    posts = []
    blocks = re.split(r"\n-{50,}\n", raw)

    for block in blocks:
        block = block.strip()
        if not block or not block.startswith("Post "):
            continue

        post = {}

        title_match = re.search(r"Título:\s*(.+)", block)
        post["titulo"] = title_match.group(1).strip() if title_match else ""

        link_match = re.search(r"Link:\s*(.+)", block)
        post["url"] = link_match.group(1).strip() if link_match else ""

        fecha_match = re.search(r"Fecha de publicación:\s*(.+)", block)
        post["fecha_raw"] = fecha_match.group(1).strip() if fecha_match else ""
        try:
            from email.utils import parsedate_to_datetime
            post["fecha"] = parsedate_to_datetime(post["fecha_raw"]).strftime("%Y-%m-%d")
        except Exception:
            post["fecha"] = post["fecha_raw"][:10] if post["fecha_raw"] else ""

        autor_match = re.search(r"Autor:\s*(.+)", block)
        post["autor"] = autor_match.group(1).strip() if autor_match else ""

        keywords_match = re.search(r"Palabras clave \(Rank Math\):\s*(.+)", block)
        kw_raw = keywords_match.group(1).strip() if keywords_match else ""
        post["keywords"] = [k.strip() for k in kw_raw.split(",") if k.strip() and k.strip() != "No definidas"]

        cats_match = re.search(r"Categorías:\s*(.+)", block)
        cats_raw = cats_match.group(1).strip() if cats_match else ""
        post["categorias_originales"] = [c.strip() for c in cats_raw.split(",") if c.strip()]

        contenido_match = re.search(r"Contenido:\s*\n([\s\S]*)", block)
        html_content = contenido_match.group(1).strip() if contenido_match else ""
        post["contenido"] = clean_html(html_content)

        post["categoria_principal"] = CATEGORY_MAPPING.get(category_folder, "otros")
        post["carpeta_origen"] = category_folder
        post["archivo_origen"] = filepath.name

        if post["titulo"] and post["contenido"] and len(post["contenido"]) > 100:
            posts.append(post)

    return posts


def process_all():
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    all_articles = []
    total_files = 0
    total_articles = 0

    category_folders = [d for d in KNOWLEDGE_SOURCE.iterdir() if d.is_dir()]

    for category_dir in sorted(category_folders):
        category_name = category_dir.name
        batch_files = sorted(category_dir.glob("batch_*.txt"))

        if not batch_files:
            continue

        category_articles = []
        for batch_file in batch_files:
            articles = parse_batch_file(batch_file, category_name)
            category_articles.extend(articles)
            total_files += 1

        all_articles.extend(category_articles)
        total_articles += len(category_articles)

        output_file = OUTPUT_DIR / f"{category_name.replace(' ', '_').lower()}.json"
        with open(output_file, "w", encoding="utf-8") as f:
            json.dump(category_articles, f, ensure_ascii=False, indent=2)

        print(f"[OK] {category_name}: {len(category_articles)} artículos → {output_file.name}")

    combined_file = OUTPUT_DIR / "_all_articles.json"
    with open(combined_file, "w", encoding="utf-8") as f:
        json.dump(all_articles, f, ensure_ascii=False, indent=2)

    stats = {
        "total_articulos": total_articles,
        "total_archivos_batch": total_files,
        "total_categorias": len(category_folders),
        "fecha_procesado": datetime.now().isoformat(),
        "por_categoria": {}
    }
    for cat in CATEGORY_MAPPING.values():
        count = sum(1 for a in all_articles if a["categoria_principal"] == cat)
        if count > 0:
            stats["por_categoria"][cat] = count

    with open(OUTPUT_DIR / "_stats.json", "w", encoding="utf-8") as f:
        json.dump(stats, f, ensure_ascii=False, indent=2)

    print(f"\n✅ Procesado completo:")
    print(f"   - {total_articles} artículos extraídos")
    print(f"   - {total_files} batch files procesados")
    print(f"   - Guardado en: {OUTPUT_DIR}")


if __name__ == "__main__":
    process_all()
