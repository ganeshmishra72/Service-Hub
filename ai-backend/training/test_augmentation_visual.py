import os
import sys
from pathlib import Path
from PIL import Image, ImageDraw

# Ensure repo root is in Python path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

# Ensure UTF-8 output on Windows consoles
if sys.stdout.encoding != "utf-8":
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass

from app.ml.preprocessing import (
    get_train_transforms,
    get_val_transforms,
    load_as_rgb_image,
    preprocess_image_tensor,
    denormalize_tensor,
    DEFAULT_IMAGE_SIZE,
)


def find_or_create_sample_image(dataset_dir: Path) -> Path:
    """Finds an existing training image or creates a test sample if none exists."""
    train_dir = dataset_dir / "train"
    if train_dir.exists():
        for img_path in train_dir.rglob("*.jpg"):
            return img_path

    # Fallback: create temporary source image
    temp_dir = dataset_dir / "temp"
    temp_dir.mkdir(parents=True, exist_ok=True)
    sample_file = temp_dir / "demo_source.jpg"
    img = Image.new("RGB", (300, 300), color=(220, 230, 242))
    draw = ImageDraw.Draw(img)
    draw.rectangle([60, 60, 240, 240], fill=(70, 130, 180), outline=(20, 20, 20), width=4)
    draw.text((75, 130), "Source Pipe Sample", fill=(255, 255, 255))
    img.save(sample_file, "JPEG")
    return sample_file


def run_visual_augmentation_test():
    print("=" * 70)
    print("       SERVICE HUB — MODULE 12 VISUAL AUGMENTATION TEST            ")
    print("=" * 70)

    project_root = Path(__file__).resolve().parent.parent
    dataset_dir = project_root / "training" / "dataset"
    output_dir = project_root / "training" / "augmented_samples"
    output_dir.mkdir(parents=True, exist_ok=True)

    source_path = find_or_create_sample_image(dataset_dir)
    print(f"[*] Input Source Image: {source_path}")
    source_img = load_as_rgb_image(source_path)

    # 1. Test Inference Preprocessing (Deterministic validation transform)
    print("\n[Step 1] Testing Validation/Inference Preprocessing (Deterministic)...")
    val_tensor = preprocess_image_tensor(source_img, image_size=DEFAULT_IMAGE_SIZE)
    print(f"  ✓ Output Tensor Shape: {tuple(val_tensor.shape)} (Expected: (1, 3, 224, 224))")
    print(f"  ✓ Value Range: min={val_tensor.min():.2f}, max={val_tensor.max():.2f}")
    assert val_tensor.shape == (1, 3, DEFAULT_IMAGE_SIZE, DEFAULT_IMAGE_SIZE)

    val_restored = denormalize_tensor(val_tensor)
    val_save_path = output_dir / "00_val_deterministic.jpg"
    val_restored.save(val_save_path)
    print(f"  ✓ Saved validation reference image to: {val_save_path.name}")

    # 2. Test Training Data Augmentation (Random variations)
    print("\n[Step 2] Generating 6 Random Training Augmentation Samples...")
    train_transform = get_train_transforms(image_size=DEFAULT_IMAGE_SIZE)

    augmented_images = [val_restored]  # First slot is original resized
    titles = ["Original (Validation)"]

    for i in range(1, 7):
        aug_tensor = train_transform(source_img)
        aug_pil = denormalize_tensor(aug_tensor)
        augmented_images.append(aug_pil)
        titles.append(f"Augmented #{i}")

        individual_path = output_dir / f"augmented_sample_{i:02d}.jpg"
        aug_pil.save(individual_path)
        print(f"  ✓ Saved variation #{i} -> {individual_path.name}")

    # 3. Create Side-by-Side Comparison Grid
    print("\n[Step 3] Assembling Multi-Panel Comparison Grid...")
    grid_cols = 4
    grid_rows = 2
    thumb_w, thumb_h = DEFAULT_IMAGE_SIZE, DEFAULT_IMAGE_SIZE
    padding = 10
    label_h = 24

    cell_w = thumb_w + padding * 2
    cell_h = thumb_h + label_h + padding * 2

    canvas_w = cell_w * grid_cols
    canvas_h = cell_h * grid_rows
    grid_canvas = Image.new("RGB", (canvas_w, canvas_h), color=(25, 30, 40))
    draw = ImageDraw.Draw(grid_canvas)

    for idx, (img_item, title) in enumerate(zip(augmented_images, titles)):
        col = idx % grid_cols
        row = idx // grid_cols
        x = col * cell_w + padding
        y = row * cell_h + padding

        # Draw label
        draw.text((x + 6, y + 2), title, fill=(200, 220, 255))
        # Paste image
        grid_canvas.paste(img_item, (x, y + label_h))

    grid_path = output_dir / "augmentation_comparison_grid.jpg"
    grid_canvas.save(grid_path, "JPEG", quality=95)

    print(f"\n[SUCCESS] Generated visual comparison montage!")
    print(f"  👉 View the grid at: {grid_path}")
    print("=" * 70)


if __name__ == "__main__":
    run_visual_augmentation_test()
