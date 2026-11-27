"""Regenerate responsive paper thumbnails; requires Pillow with WebP support."""
import json
from pathlib import Path
from PIL import Image, ImageOps

root = Path(__file__).resolve().parent.parent
data_path = root / 'publications.json'
papers = json.loads(data_path.read_text())
output = root / 'homepage/assets/papers'
output.mkdir(parents=True, exist_ok=True)
for paper in papers:
    source = root / 'dist/assets' / paper['image']['src']
    with Image.open(source) as original:
        image = ImageOps.exif_transpose(original)
        widths = sorted({min(width, image.width) for width in (480, 960)})
        variants = []
        for width in widths:
            height = round(image.height * width / image.width)
            thumbnail = image.resize((width, height), Image.Resampling.LANCZOS)
            name = f"{paper['id']}-{width}.webp"
            thumbnail.save(output / name, 'WEBP', quality=82, method=6)
            variants.append({'src': f'papers/{name}', 'width': width, 'height': height})
        paper['image']['variants'] = variants
        print(f"{paper['id']}: {source.stat().st_size:,} bytes → " + ', '.join(f"{v['width']}px / {(root / 'homepage/assets' / v['src']).stat().st_size:,} bytes" for v in variants))
data_path.write_text(json.dumps(papers, indent=2, ensure_ascii=False) + '\n')
