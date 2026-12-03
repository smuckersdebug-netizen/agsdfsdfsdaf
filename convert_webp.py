from PIL import Image
from pathlib import Path

folder = Path(r"c:\mechanick site")

# Ресайз до 1200px по длинной стороне и сохранение в WebP q=75 для xim и nano
for name in ["xim.jpg", "nano.jpg"]:
    jpg_path = folder / name
    webp_path = jpg_path.with_suffix(".webp")
    img = Image.open(jpg_path).convert("RGB")
    # Ресайз с сохранением пропорций
    img.thumbnail((1200, 1200), Image.LANCZOS)
    img.save(webp_path, "WEBP", quality=75, method=6)
    size_after = webp_path.stat().st_size
    print(f"{name}: -> {webp_path.name}: {size_after} bytes ({size_after/1024/1024:.3f} MB) 1200px q=75")

# Остальные файлы уже в webp, проверяем их размеры
for webp_path in sorted(folder.glob("*.webp")):
    print(f"  {webp_path.name}: {webp_path.stat().st_size} bytes ({webp_path.stat().st_size/1024/1024:.3f} MB)")