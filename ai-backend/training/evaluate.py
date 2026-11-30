import os
import sys
import json
from pathlib import Path
import numpy as np
import torch
import torch.nn as nn
from torch.utils.data import DataLoader
from torchvision import datasets, models
import matplotlib
matplotlib.use("Agg")  # Non-interactive backend safe for servers and scripts
import matplotlib.pyplot as plt

# Ensure repo root is in Python path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

if sys.stdout.encoding != "utf-8":
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass

from app.ml.preprocessing import get_val_transforms, DEFAULT_IMAGE_SIZE


def load_model_and_labels(model_path: Path, labels_path: Path, device: torch.device):
    """Loads model weights, architecture, and class mapping."""
    if not model_path.exists() or not labels_path.exists():
        raise FileNotFoundError(f"Missing model file ({model_path}) or labels ({labels_path}). Train model first.")

    with open(labels_path, "r", encoding="utf-8") as f:
        labels_map = json.load(f)
    # Convert keys to int if saved as string
    idx_to_class = {int(k): v for k, v in labels_map.items()}

    checkpoint = torch.load(model_path, map_location=device)
    architecture = checkpoint.get("architecture", "mobilenet_v2")
    num_classes = len(idx_to_class)

    if architecture == "mobilenet_v2":
        model = models.mobilenet_v2()
        in_features = model.classifier[1].in_features
        model.classifier = nn.Sequential(
            nn.Dropout(p=0.3),
            nn.Linear(in_features, num_classes),
        )
    elif architecture == "efficientnet_b0":
        model = models.efficientnet_b0()
        in_features = model.classifier[1].in_features
        model.classifier = nn.Sequential(
            nn.Dropout(p=0.3),
            nn.Linear(in_features, num_classes),
        )
    else:
        raise ValueError(f"Unknown architecture in checkpoint: {architecture}")

    model.load_state_dict(checkpoint["model_state_dict"])
    model.to(device)
    model.eval()

    return model, idx_to_class


def evaluate_on_test_set(
    test_dir: Path,
    model_path: Path,
    labels_path: Path,
    output_dir: Path,
):
    print("=" * 75)
    print("       SERVICE HUB — CNN MODEL EVALUATION ON HELD-OUT TEST SET       ")
    print("=" * 75)

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"[*] Compute Device:  {device}")
    print(f"[*] Test Directory:  {test_dir}")
    print(f"[*] Model Weights:   {model_path}")

    model, idx_to_class = load_model_and_labels(model_path, labels_path, device)
    class_names = [idx_to_class[i] for i in range(len(idx_to_class))]
    num_classes = len(class_names)

    # Load test dataset with deterministic val transforms
    test_transform = get_val_transforms(DEFAULT_IMAGE_SIZE)
    test_dataset = datasets.ImageFolder(str(test_dir), transform=test_transform)
    test_loader = DataLoader(test_dataset, batch_size=16, shuffle=False, num_workers=0)

    print(f"[*] Evaluating {len(test_dataset)} test images across {num_classes} classes...\n")

    y_true = []
    y_pred = []
    top3_correct = 0

    with torch.no_grad():
        for images, labels in test_loader:
            images = images.to(device)
            outputs = model(images)
            probs = torch.softmax(outputs, dim=1)

            # Top-1
            _, preds = torch.max(probs, 1)
            y_true.extend(labels.cpu().numpy())
            y_pred.extend(preds.cpu().numpy())

            # Top-3
            if num_classes >= 3:
                _, top3_preds = torch.topk(probs, k=3, dim=1)
                for i in range(labels.size(0)):
                    if labels[i] in top3_preds[i]:
                        top3_correct += 1

    y_true = np.array(y_true)
    y_pred = np.array(y_pred)
    total_samples = len(y_true)

    # Compute Confusion Matrix
    cm = np.zeros((num_classes, num_classes), dtype=int)
    for t, p in zip(y_true, y_pred):
        cm[t, p] += 1

    # Per-class metrics
    class_metrics = []
    tp_total = np.diag(cm).sum()
    overall_acc = tp_total / total_samples
    top3_acc = (top3_correct / total_samples) if num_classes >= 3 else overall_acc

    for i in range(num_classes):
        tp = cm[i, i]
        fp = cm[:, i].sum() - tp
        fn = cm[i, :].sum() - tp
        support = cm[i, :].sum()

        precision = tp / (tp + fp) if (tp + fp) > 0 else 0.0
        recall = tp / (tp + fn) if (tp + fn) > 0 else 0.0
        f1 = (2 * precision * recall / (precision + recall)) if (precision + recall) > 0 else 0.0

        class_metrics.append({
            "class": class_names[i],
            "precision": round(float(precision), 3),
            "recall": round(float(recall), 3),
            "f1": round(float(f1), 3),
            "support": int(support),
        })

    # Macro averages
    macro_prec = np.mean([m["precision"] for m in class_metrics])
    macro_rec = np.mean([m["recall"] for m in class_metrics])
    macro_f1 = np.mean([m["f1"] for m in class_metrics])

    # Print Classification Report Table
    header = f"{'Class Name':<30} | {'Precision':>9} | {'Recall':>8} | {'F1-Score':>8} | {'Support':>7}"
    print(header)
    print("-" * len(header))
    for m in class_metrics:
        print(f"{m['class']:<30} | {m['precision']:>9.2f} | {m['recall']:>8.2f} | {m['f1']:>8.2f} | {m['support']:>7d}")
    print("-" * len(header))
    print(f"{'OVERALL ACCURACY':<30} | {overall_acc:>9.2%} | Top-3 Acc: {top3_acc:>6.2%} | {total_samples:>7d}")
    print(f"{'MACRO AVERAGE':<30} | {macro_prec:>9.2f} | {macro_rec:>8.2f} | {macro_f1:>8.2f} | {total_samples:>7d}")

    # Plot & Save Confusion Matrix
    output_dir.mkdir(parents=True, exist_ok=True)
    plot_path = output_dir / "confusion_matrix.png"

    plt.figure(figsize=(10, 8))
    plt.imshow(cm, interpolation="nearest", cmap=plt.cm.Blues)
    plt.title("Service HUB — Problem Classifier Confusion Matrix", fontsize=14, pad=15)
    plt.colorbar()

    tick_marks = np.arange(num_classes)
    clean_labels = [c.replace("plumbing_", "").replace("electrical_", "").replace("ac_", "").replace("carpentry_", "").replace("cleaning_", "") for c in class_names]
    plt.xticks(tick_marks, clean_labels, rotation=45, ha="right", fontsize=9)
    plt.yticks(tick_marks, clean_labels, fontsize=9)

    # Label values in cells
    thresh = cm.max() / 2.0 if cm.max() > 0 else 1
    for i in range(num_classes):
        for j in range(num_classes):
            plt.text(
                j, i, format(cm[i, j], "d"),
                ha="center", va="center",
                color="white" if cm[i, j] > thresh else "black",
                fontsize=9,
            )

    plt.ylabel("True Class (Ground Truth)", fontsize=11)
    plt.xlabel("Predicted Class by Model", fontsize=11)
    plt.tight_layout()
    plt.savefig(plot_path, dpi=200)
    plt.close()

    # Save JSON metrics report
    report = {
        "overall_accuracy": round(float(overall_acc), 4),
        "top3_accuracy": round(float(top3_acc), 4),
        "macro_precision": round(float(macro_prec), 4),
        "macro_recall": round(float(macro_rec), 4),
        "macro_f1": round(float(macro_f1), 4),
        "total_test_samples": int(total_samples),
        "per_class": class_metrics,
    }
    report_path = output_dir / "evaluation_metrics.json"
    with open(report_path, "w", encoding="utf-8") as f:
        json.dump(report, f, indent=2)

    print("\n" + "=" * 75)
    print("[SUCCESS] Evaluation completed!")
    print(f"  👉 Confusion Matrix saved to: {plot_path}")
    print(f"  👉 Metrics JSON saved to:     {report_path}")
    print("=" * 75)


if __name__ == "__main__":
    proj_root = Path(__file__).resolve().parent.parent
    evaluate_on_test_set(
        test_dir=proj_root / "training" / "dataset" / "test",
        model_path=proj_root / "models" / "service_classifier" / "v1" / "best_model.pth",
        labels_path=proj_root / "models" / "service_classifier" / "v1" / "labels.json",
        output_dir=proj_root / "models" / "service_classifier" / "v1",
    )
