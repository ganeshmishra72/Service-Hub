import sys
import statistics
from pathlib import Path

# Ensure UTF-8 output on Windows consoles
if sys.stdout.encoding != "utf-8":
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass


def analyze_dataset_splits(dataset_dir: Path):
    """
    Inspects train, validation, and test folders, counts samples per class,
    computes statistical balance metrics, and flags imbalanced classes.
    """
    print("=" * 75)
    print("        SERVICE HUB — DATASET AUDIT & CLASS IMBALANCE ANALYZER      ")
    print("=" * 75)

    splits = ["train", "validation", "test"]
    split_paths = {s: dataset_dir / s for s in splits}

    for s, p in split_paths.items():
        if not p.exists():
            print(f"[ERROR] Split directory missing: {p}")
            print("Please run 'python training/prepare_dataset.py' first.")
            return

    # Discover all classes across splits
    all_classes = set()
    for s, p in split_paths.items():
        for item in p.iterdir():
            if item.is_dir():
                all_classes.add(item.name)

    all_classes = sorted(list(all_classes))

    if not all_classes:
        print("[ERROR] No class directories found in dataset.")
        return

    # Tally counts per class per split
    table = []
    train_counts = []
    total_counts = []

    for c in all_classes:
        row = {"class": c}
        cls_total = 0
        for s in splits:
            c_dir = split_paths[s] / c
            count = len(list(c_dir.glob("*.jpg"))) if c_dir.exists() else 0
            row[s] = count
            cls_total += count
            if s == "train":
                train_counts.append(count)
        row["total"] = cls_total
        total_counts.append(cls_total)
        table.append(row)

    # Statistical Analysis on Training Set (what the model actually learns on)
    mean_train = statistics.mean(train_counts) if train_counts else 0
    stdev_train = statistics.stdev(train_counts) if len(train_counts) > 1 else 0
    min_train = min(train_counts) if train_counts else 0
    max_train = max(train_counts) if train_counts else 0

    # Print Table
    header = f"{'Class Name':<30} | {'Train':>7} | {'Val':>6} | {'Test':>6} | {'Total':>7} | {'Balance Status':<18}"
    print(header)
    print("-" * len(header))

    imbalanced_classes = []

    for row in table:
        c_train = row["train"]
        # Flagging logic:
        # Severe Under-represented: < 60% of average train count
        # Severe Over-represented: > 160% of average train count
        if mean_train > 0 and c_train < 0.60 * mean_train:
            status = "⚠️ UNDER-REPRESENTED"
            imbalanced_classes.append((row["class"], "low", c_train))
        elif mean_train > 0 and c_train > 1.60 * mean_train:
            status = "⚠️ OVER-REPRESENTED"
            imbalanced_classes.append((row["class"], "high", c_train))
        else:
            status = "✓ Balanced"

        print(
            f"{row['class']:<30} | {row['train']:>7} | {row['validation']:>6} | {row['test']:>6} | {row['total']:>7} | {status:<18}"
        )

    print("-" * len(header))
    print(
        f"{'TOTALS':<30} | {sum(train_counts):>7} | {sum(r['validation'] for r in table):>6} | {sum(r['test'] for r in table):>6} | {sum(total_counts):>7} |"
    )

    print("\n" + "=" * 75)
    print("                      STATISTICAL DISTRIBUTION                      ")
    print("=" * 75)
    print(f"  • Total Classes:            {len(all_classes)}")
    print(f"  • Mean Training Count:      {mean_train:.1f} images/class")
    print(f"  • Standard Deviation:       {stdev_train:.1f}")
    print(f"  • Min Training Count:       {min_train} (Ratio to max: {min_train/max_train:.2f})" if max_train > 0 else "")
    print(f"  • Max Training Count:       {max_train}")

    if imbalanced_classes:
        print("\n[!] CLASS IMBALANCE DETECTED:")
        for name, direction, count in imbalanced_classes:
            if direction == "low":
                print(f"    - {name}: only {count} images in train set (risk of low recall / false negatives).")
            else:
                print(f"    - {name}: {count} images in train set (risk of model bias).")
        print("\n[RECOMMENDED ACTIONS FOR MODULE 12 & 13]:")
        print("    1. Apply heavy Data Augmentation (Module 12) for under-represented classes.")
        print("    2. Use PyTorch/TensorFlow Weighted CrossEntropyLoss with class weights (Module 13).")
        print("    3. Collect additional public Roboflow samples for under-represented classes.")
    else:
        print("\n[EXCELLENT] Dataset is evenly balanced across all classes.")

    print("=" * 75)


if __name__ == "__main__":
    script_dir = Path(__file__).resolve().parent
    dataset_folder = script_dir / "dataset"
    analyze_dataset_splits(dataset_folder)
