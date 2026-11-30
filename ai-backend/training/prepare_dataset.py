import os
import sys
import shutil
import random
from pathlib import Path
from PIL import Image

# Ensure UTF-8 output on Windows consoles
if sys.stdout.encoding != "utf-8":
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass

# Target 12 Classes for Service HUB
TARGET_CLASSES = [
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

# Split ratios
TRAIN_RATIO = 0.70
VAL_RATIO = 0.15
TEST_RATIO = 0.15
RANDOM_SEED = 42

VALID_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".bmp"}


def validate_and_load_image(file_path: Path) -> Image.Image | None:
    """Validates that the file is a readable image and converts it to RGB."""
    try:
        with Image.open(file_path) as img:
            img.verify()
        with Image.open(file_path) as img:
            return img.convert("RGB")
    except Exception:
        return None


def prepare_and_split_dataset(raw_dir: Path, output_base: Path):
    """
    Scans raw directory, validates images, standardizes filenames,
    and splits into train/validation/test sets (70/15/15).
    """
    random.seed(RANDOM_SEED)

    train_dir = output_base / "train"
    val_dir = output_base / "validation"
    test_dir = output_base / "test"

    print("=" * 65)
    print("      SERVICE HUB — DATASET PREPARATION & 70/15/15 SPLITTER      ")
    print("=" * 65)
    print(f"[*] Raw Source Directory:  {raw_dir}")
    print(f"[*] Target Train Dir:      {train_dir}")
    print(f"[*] Target Validation Dir: {val_dir}")
    print(f"[*] Target Test Dir:       {test_dir}\n")

    if not raw_dir.exists():
        print(f"[ERROR] Raw directory '{raw_dir}' does not exist.")
        print("Run 'python training/generate_mock_dataset.py' or download raw images first.")
        sys.exit(1)

    # Clean previous splits to avoid stale files
    for split_path in [train_dir, val_dir, test_dir]:
        if split_path.exists():
            shutil.rmtree(split_path)
        split_path.mkdir(parents=True, exist_ok=True)

    total_processed = 0
    total_corrupted = 0
    split_counts = {"train": 0, "val": 0, "test": 0}

    for class_name in TARGET_CLASSES:
        src_class_dir = raw_dir / class_name
        if not src_class_dir.exists():
            print(f"[-] Class folder missing in raw/: '{class_name}' (skipping)")
            continue

        # Collect valid image files
        valid_files = []
        for file in src_class_dir.iterdir():
            if file.is_file() and file.suffix.lower() in VALID_EXTENSIONS:
                valid_files.append(file)

        if not valid_files:
            print(f"[WARN] No valid images found in: {class_name}")
            continue

        # Shuffle deterministically
        random.shuffle(valid_files)

        n_total = len(valid_files)
        n_train = int(n_total * TRAIN_RATIO)
        n_val = int(n_total * VAL_RATIO)
        # Ensure at least 1 image in val and test if total >= 3
        if n_total >= 3:
            n_val = max(1, n_val)
            n_train = min(n_train, n_total - 2)

        train_files = valid_files[:n_train]
        val_files = valid_files[n_train : n_train + n_val]
        test_files = valid_files[n_train + n_val :]

        # Destination folders
        (train_dir / class_name).mkdir(parents=True, exist_ok=True)
        (val_dir / class_name).mkdir(parents=True, exist_ok=True)
        (test_dir / class_name).mkdir(parents=True, exist_ok=True)

        # Helper to process and write
        def process_batch(files, dest_dir, split_name):
            nonlocal total_processed, total_corrupted
            count = 0
            for idx, src_file in enumerate(files, start=1):
                img = validate_and_load_image(src_file)
                if img is None:
                    total_corrupted += 1
                    continue
                
                # Deterministic naming: <class_name>_0001.jpg
                out_name = f"{class_name}_{idx:04d}.jpg"
                dest_file = dest_dir / class_name / out_name
                img.save(dest_file, "JPEG", quality=95)
                count += 1
                total_processed += 1
            split_counts[split_name] += count
            return count

        c_train = process_batch(train_files, train_dir, "train")
        c_val = process_batch(val_files, val_dir, "val")
        c_test = process_batch(test_files, test_dir, "test")

        print(f"  ✓ {class_name:30s} -> Train: {c_train:3d} | Val: {c_val:2d} | Test: {c_test:2d} (Total: {n_total})")

    print("\n" + "=" * 65)
    print(f"[SUCCESS] Dataset preparation finished!")
    print(f"  - Total images processed: {total_processed}")
    print(f"  - Corrupt files skipped:  {total_corrupted}")
    print(f"  - Train Split (70%):      {split_counts['train']}")
    print(f"  - Validation Split (15%): {split_counts['val']}")
    print(f"  - Test Split (15%):       {split_counts['test']}")
    print("=" * 65)


if __name__ == "__main__":
    script_dir = Path(__file__).resolve().parent
    raw_folder = script_dir / "dataset" / "raw"
    output_folder = script_dir / "dataset"
    prepare_and_split_dataset(raw_folder, output_folder)
