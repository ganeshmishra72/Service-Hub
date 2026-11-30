import os
import json
import logging
from pathlib import Path
from typing import Dict, Optional, Tuple
import torch
import torch.nn as nn
from torchvision import models

logger = logging.getLogger(__name__)

DEFAULT_MODEL_DIR = Path(__file__).resolve().parent.parent.parent / "models" / "service_classifier" / "v1"


class ModelLoader:
    """
    Singleton in-memory model manager for the Service HUB CNN classifier.
    Loads PyTorch weights once at startup to guarantee sub-30ms inference latency.
    """
    _instance: Optional["ModelLoader"] = None

    def __new__(cls, *args, **kwargs):
        if cls._instance is None:
            cls._instance = super(ModelLoader, cls).__new__(cls)
            cls._instance._initialized = False
        return cls._instance

    def __init__(self, model_dir: Optional[Path] = None):
        if self._initialized:
            return

        self.model_dir = Path(model_dir) if model_dir else DEFAULT_MODEL_DIR
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        self.model: Optional[nn.Module] = None
        self.idx_to_class: Dict[int, str] = {}
        self.class_to_idx: Dict[str, int] = {}
        self.metadata: Dict = {}
        self._is_loaded = False
        self._loaded_mtime = 0.0
        self._initialized = True

    def load(self, force_reload: bool = False) -> None:
        """Loads weights, labels, and metadata from disk and executes warm-up pass."""
        model_file = self.model_dir / "best_model.pth"
        labels_file = self.model_dir / "labels.json"
        metadata_file = self.model_dir / "metadata.json"

        if not model_file.exists():
            raise FileNotFoundError(f"Model checkpoint not found at: {model_file}")
        if not labels_file.exists():
            raise FileNotFoundError(f"Labels file not found at: {labels_file}")

        file_mtime = model_file.stat().st_mtime
        if self._is_loaded and not force_reload and file_mtime <= self._loaded_mtime:
            return

        # 1. Load Labels & Metadata
        with open(labels_file, "r", encoding="utf-8") as f:
            raw_labels = json.load(f)
            self.idx_to_class = {int(k): v for k, v in raw_labels.items()}
            self.class_to_idx = {v: int(k) for k, v in raw_labels.items()}

        if metadata_file.exists():
            with open(metadata_file, "r", encoding="utf-8") as f:
                self.metadata = json.load(f)

        num_classes = len(self.idx_to_class)

        # 2. Reconstruct Architecture & Load Weights
        checkpoint = torch.load(model_file, map_location=self.device)
        arch = checkpoint.get("architecture", "mobilenet_v2")

        if arch == "mobilenet_v2":
            self.model = models.mobilenet_v2()
            in_features = self.model.classifier[1].in_features
            self.model.classifier = nn.Sequential(
                nn.Dropout(p=0.3),
                nn.Linear(in_features, num_classes),
            )
        elif arch == "efficientnet_b0":
            self.model = models.efficientnet_b0()
            in_features = self.model.classifier[1].in_features
            self.model.classifier = nn.Sequential(
                nn.Dropout(p=0.3),
                nn.Linear(in_features, num_classes),
            )
        else:
            raise ValueError(f"Unsupported model architecture: {arch}")

        self.model.load_state_dict(checkpoint["model_state_dict"])
        self.model.to(self.device)
        self.model.eval()

        # 3. Warm-up Inference Pass (Eliminates cold-start latency for the first user)
        dummy_input = torch.zeros(1, 3, 224, 224).to(self.device)
        with torch.no_grad():
            _ = self.model(dummy_input)

        self._is_loaded = True
        self._loaded_mtime = file_mtime
        logger.info(f"Loaded {arch} ({self.metadata.get('version', 'v1')}) successfully on {self.device}.")

    @property
    def is_loaded(self) -> bool:
        return self._is_loaded

    def predict_tensor(self, tensor: torch.Tensor, temperature: float = 0.40) -> Tuple[int, float, Dict[str, float]]:
        """
        Runs inference on preprocessed tensor of shape (1, 3, 224, 224).
        Uses temperature scaling (default T=0.40) to calibrate Softmax probabilities.
        
        Returns:
            Tuple of (top1_idx, top1_confidence, all_class_probabilities_dict)
        """
        if not self._is_loaded:
            self.load()

        tensor = tensor.to(self.device)
        with torch.no_grad():
            outputs = self.model(tensor)
            max_logit = float(outputs.max().item())
            # Temperature scaling for calibrated probability distribution across 12 classes
            temp_scaled = outputs / max(0.05, float(temperature))
            probs = torch.softmax(temp_scaled, dim=1).squeeze(0)

        top1_idx = int(torch.argmax(probs).item())
        top1_conf = float(probs[top1_idx].item())

        # Out-of-Distribution (OOD) Guard:
        # If max logit is low or negative (< 0.5), the visual features do not match in-domain classes.
        # Cap confidence via sigmoid energy to prevent artificial softmax inflation on out-of-domain images.
        if max_logit < 0.5:
            top1_conf = min(top1_conf, float(torch.sigmoid(torch.tensor(max_logit)).item()))

        all_probs = {
            self.idx_to_class[i]: float(probs[i].item())
            for i in range(len(self.idx_to_class))
        }

        return top1_idx, top1_conf, all_probs

    def get_category_for_class(self, class_name: str) -> str:
        """Maps problem class to high-level Service HUB category."""
        if self.metadata and "taxonomy_mapping" in self.metadata:
            return self.metadata["taxonomy_mapping"].get(class_name, "OTHER")
        category_prefix = class_name.split("_")[0].upper()
        return category_prefix if category_prefix in ["PLUMBING", "ELECTRICAL", "AC", "CARPENTRY", "CLEANING"] else "OTHER"


# Global singleton instance
service_model_loader = ModelLoader()
