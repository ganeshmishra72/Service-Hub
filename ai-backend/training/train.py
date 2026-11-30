import os
import sys
import json
import time
from pathlib import Path
from collections import Counter
import yaml
import torch
import torch.nn as nn
from torch.utils.data import DataLoader
from torchvision import datasets, models
from torchvision.models import MobileNet_V2_Weights, EfficientNet_B0_Weights

# Ensure repo root is in Python path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

# Ensure UTF-8 output on Windows consoles
if sys.stdout.encoding != "utf-8":
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass

from app.ml.preprocessing import get_train_transforms, get_val_transforms


def load_config(config_path: Path) -> dict:
    with open(config_path, "r", encoding="utf-8") as f:
        return yaml.safe_load(f)


def build_model(architecture: str, num_classes: int, freeze_backbone: bool, dropout_rate: float):
    """Initializes pretrained CNN and replaces classifier head for target classes."""
    if architecture.lower() == "mobilenet_v2":
        weights = MobileNet_V2_Weights.DEFAULT
        model = models.mobilenet_v2(weights=weights)
        if freeze_backbone:
            for param in model.features.parameters():
                param.requires_grad = False
        in_features = model.classifier[1].in_features
        model.classifier = nn.Sequential(
            nn.Dropout(p=dropout_rate),
            nn.Linear(in_features, num_classes),
        )
    elif architecture.lower() == "efficientnet_b0":
        weights = EfficientNet_B0_Weights.DEFAULT
        model = models.efficientnet_b0(weights=weights)
        if freeze_backbone:
            for param in model.features.parameters():
                param.requires_grad = False
        in_features = model.classifier[1].in_features
        model.classifier = nn.Sequential(
            nn.Dropout(p=dropout_rate),
            nn.Linear(in_features, num_classes),
        )
    else:
        raise ValueError(f"Unsupported architecture: {architecture}")

    return model


def compute_class_weights(dataset: datasets.ImageFolder, device: torch.device) -> torch.Tensor:
    """Computes inverse class frequencies to penalize majority classes."""
    targets = dataset.targets
    counts = Counter(targets)
    total_samples = len(targets)
    num_classes = len(counts)

    weights = [
        total_samples / (num_classes * counts[i]) if counts[i] > 0 else 1.0
        for i in range(num_classes)
    ]
    return torch.tensor(weights, dtype=torch.float32).to(device)


def train_model(config_path: Path = None):
    project_root = Path(__file__).resolve().parent.parent
    if config_path is None:
        config_path = project_root / "training" / "config.yaml"

    cfg = load_config(config_path)

    # Set seeds
    torch.manual_seed(42)
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

    print("=" * 70)
    print("      SERVICE HUB — CNN TRANSFER LEARNING TRAINER                  ")
    print("=" * 70)
    print(f"[*] Target Architecture:   {cfg['model']['architecture']}")
    print(f"[*] Compute Device:        {device} {'(GPU Acceleration Enabled)' if device.type == 'cuda' else '(CPU)'}")
    print(f"[*] Batch Size:            {cfg['training']['batch_size']}")
    print(f"[*] Max Epochs:            {cfg['training']['num_epochs']}")
    print(f"[*] Early Stop Patience:   {cfg['training']['early_stopping_patience']}")

    # Paths
    train_dir = project_root / cfg["dataset"]["train_dir"]
    val_dir = project_root / cfg["dataset"]["val_dir"]
    output_dir = project_root / cfg["output"]["output_dir"]
    output_dir.mkdir(parents=True, exist_ok=True)

    if not train_dir.exists() or not val_dir.exists():
        print(f"[ERROR] Dataset splits not found. Please run Module 11 prepare_dataset.py first.")
        sys.exit(1)

    # Transforms & Datasets
    image_size = cfg["dataset"]["image_size"]
    train_transform = get_train_transforms(image_size)
    val_transform = get_val_transforms(image_size)

    train_dataset = datasets.ImageFolder(str(train_dir), transform=train_transform)
    val_dataset = datasets.ImageFolder(str(val_dir), transform=val_transform)

    class_names = train_dataset.classes
    num_classes = len(class_names)
    print(f"[*] Loaded {len(train_dataset)} training samples, {len(val_dataset)} validation samples across {num_classes} classes.")

    # Save labels mapping: { "0": "class_name", ... }
    labels_path = output_dir / cfg["output"]["labels_filename"]
    labels_map = {idx: name for idx, name in enumerate(class_names)}
    with open(labels_path, "w", encoding="utf-8") as f:
        json.dump(labels_map, f, indent=2)
    print(f"[*] Saved class labels mapping to: {labels_path}")

    # DataLoaders (num_workers=0 on Windows avoids multiprocessing errors)
    batch_size = cfg["training"]["batch_size"]
    train_loader = DataLoader(train_dataset, batch_size=batch_size, shuffle=True, num_workers=0)
    val_loader = DataLoader(val_dataset, batch_size=batch_size, shuffle=False, num_workers=0)

    # Model & Loss
    model = build_model(
        architecture=cfg["model"]["architecture"],
        num_classes=num_classes,
        freeze_backbone=cfg["model"]["freeze_backbone"],
        dropout_rate=cfg["model"]["dropout_rate"],
    ).to(device)

    if cfg["training"].get("use_class_weights", True):
        class_weights = compute_class_weights(train_dataset, device)
        criterion = nn.CrossEntropyLoss(weight=class_weights)
        print("  ✓ Applied inverse class weights to handle dataset imbalance.")
    else:
        criterion = nn.CrossEntropyLoss()

    optimizer = torch.optim.AdamW(
        filter(lambda p: p.requires_grad, model.parameters()),
        lr=cfg["training"]["learning_rate"],
        weight_decay=cfg["training"]["weight_decay"],
    )

    sched_cfg = cfg["training"]["lr_scheduler"]
    scheduler = torch.optim.lr_scheduler.ReduceLROnPlateau(
        optimizer,
        mode="min",
        factor=sched_cfg["factor"],
        patience=sched_cfg["patience"],
        min_lr=sched_cfg["min_lr"],
    )

    # Tracking metrics
    best_val_loss = float("inf")
    best_val_acc = 0.0
    patience_counter = 0
    max_patience = cfg["training"]["early_stopping_patience"]
    history = {"train_loss": [], "train_acc": [], "val_loss": [], "val_acc": [], "lr": []}
    model_save_path = output_dir / cfg["output"]["model_filename"]

    print("\n" + "=" * 70)
    print(f"{'Epoch':<8} | {'Train Loss':<12} | {'Train Acc':<10} | {'Val Loss':<10} | {'Val Acc':<9} | {'Status':<12}")
    print("-" * 70)

    start_time = time.time()

    for epoch in range(1, cfg["training"]["num_epochs"] + 1):
        # --- TRAINING PHASE ---
        model.train()
        running_train_loss = 0.0
        train_correct = 0

        for images, labels in train_loader:
            images, labels = images.to(device), labels.to(device)
            optimizer.zero_grad()
            outputs = model(images)
            loss = criterion(outputs, labels)
            loss.backward()
            optimizer.step()

            running_train_loss += loss.item() * images.size(0)
            _, preds = torch.max(outputs, 1)
            train_correct += torch.sum(preds == labels.data).item()

        epoch_train_loss = running_train_loss / len(train_dataset)
        epoch_train_acc = train_correct / len(train_dataset)

        # --- VALIDATION PHASE ---
        model.eval()
        running_val_loss = 0.0
        val_correct = 0

        with torch.no_grad():
            for images, labels in val_loader:
                images, labels = images.to(device), labels.to(device)
                outputs = model(images)
                loss = criterion(outputs, labels)

                running_val_loss += loss.item() * images.size(0)
                _, preds = torch.max(outputs, 1)
                val_correct += torch.sum(preds == labels.data).item()

        epoch_val_loss = running_val_loss / len(val_dataset)
        epoch_val_acc = val_correct / len(val_dataset)

        current_lr = optimizer.param_groups[0]["lr"]
        scheduler.step(epoch_val_loss)

        history["train_loss"].append(round(epoch_train_loss, 4))
        history["train_acc"].append(round(epoch_train_acc, 4))
        history["val_loss"].append(round(epoch_val_loss, 4))
        history["val_acc"].append(round(epoch_val_acc, 4))
        history["lr"].append(current_lr)

        # Early stopping and checkpointing
        if epoch_val_loss < best_val_loss:
            best_val_loss = epoch_val_loss
            best_val_acc = epoch_val_acc
            patience_counter = 0
            status_str = "⭐ Best Model"

            checkpoint = {
                "epoch": epoch,
                "architecture": cfg["model"]["architecture"],
                "num_classes": num_classes,
                "class_names": class_names,
                "class_to_idx": train_dataset.class_to_idx,
                "model_state_dict": model.state_dict(),
                "val_loss": best_val_loss,
                "val_acc": best_val_acc,
            }
            torch.save(checkpoint, model_save_path)
        else:
            patience_counter += 1
            status_str = f"Patience {patience_counter}/{max_patience}"

        print(
            f"{epoch:<8} | {epoch_train_loss:<12.4f} | {epoch_train_acc*100:<9.1f}% | "
            f"{epoch_val_loss:<10.4f} | {epoch_val_acc*100:<8.1f}% | {status_str:<12}"
        )

        if patience_counter >= max_patience:
            print(f"\n[!] Early stopping triggered: validation loss did not improve for {max_patience} consecutive epochs.")
            break

    total_time = time.time() - start_time

    # Save history
    history_path = output_dir / cfg["output"]["history_filename"]
    with open(history_path, "w", encoding="utf-8") as f:
        json.dump(history, f, indent=2)

    print("-" * 70)
    print(f"\n[SUCCESS] Training completed in {total_time:.1f} seconds!")
    print(f"  • Best Validation Accuracy: {best_val_acc * 100:.2f}%")
    print(f"  • Best Validation Loss:     {best_val_loss:.4f}")
    print(f"  • Best Model Saved To:      {model_save_path}")
    print(f"  • Training Log Saved To:    {history_path}")
    print("=" * 70)


if __name__ == "__main__":
    train_model()
