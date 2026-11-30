import os
import sys
from PIL import Image, ImageDraw

# Supported 12 Target Classes
CLASSES = [
    "plumbing_pipe_leak",
    "plumbing_tap_leak",
    "plumbing_broken_pipe",
    "plumbing_blocked_drain",
    "electrical_damaged_socket",
    "electrical_exposed_wire",
    "electrical_burned_socket",
    "electrical_overloaded_socket",
    "ac_dirty_filter",
    "ac_water_leak",
    "carpentry_broken_door",
    "cleaning_dirty_floor",
]

# Color palettes for synthetic demo generation
PALETTES = {
    "plumbing": (70, 130, 180),
    "electrical": (255, 165, 0),
    "ac": (135, 206, 250),
    "carpentry": (139, 69, 19),
    "cleaning": (60, 179, 113),
}

def generate_mock_raw_data(base_raw_dir: str, num_per_class: int = 25):
    """Generates synthetic initial images in raw/ folder so the preparation pipeline can be tested."""
    print(f"[*] Generating mock raw dataset in: {base_raw_dir}")
    os.makedirs(base_raw_dir, exist_ok=True)

    for class_name in CLASSES:
        class_dir = os.path.join(base_raw_dir, class_name)
        os.makedirs(class_dir, exist_ok=True)
        category = class_name.split("_")[0]
        base_color = PALETTES.get(category, (128, 128, 128))

        # Intentionally vary counts slightly to test class imbalance detection
        count = num_per_class
        if "burned_socket" in class_name:
            count = 10  # underrepresented class example
        elif "pipe_leak" in class_name:
            count = 40  # dominant class example

        for i in range(1, count + 1):
            img = Image.new("RGB", (256, 256), color=(240, 240, 245))
            draw = ImageDraw.Draw(img)
            # Draw decorative shapes
            draw.rectangle([30, 30, 226, 226], fill=base_color, outline=(20, 20, 20), width=2)
            draw.text((40, 40), f"{class_name}\nSample #{i}", fill=(255, 255, 255))
            
            file_path = os.path.join(class_dir, f"sample_{i:03d}.jpg")
            img.save(file_path, "JPEG")

    print(f"[SUCCESS] Mock raw dataset generated across {len(CLASSES)} classes.")

if __name__ == "__main__":
    raw_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "dataset", "raw"))
    generate_mock_raw_data(raw_path)
