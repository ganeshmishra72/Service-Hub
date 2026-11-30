import os
import sys
from PIL import Image
import torch

# Ensure repo root is in Python path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.ml.preprocessing import (
    get_train_transforms,
    get_val_transforms,
    preprocess_image_tensor,
    denormalize_tensor,
    DEFAULT_IMAGE_SIZE,
)


def test_val_transforms():
    img = Image.new("RGB", (300, 400), color=(100, 150, 200))
    tensor = preprocess_image_tensor(img, image_size=DEFAULT_IMAGE_SIZE)

    assert isinstance(tensor, torch.Tensor)
    assert tensor.shape == (1, 3, DEFAULT_IMAGE_SIZE, DEFAULT_IMAGE_SIZE)
    # Check normalization range
    assert tensor.mean().abs() < 2.0


def test_train_transforms_augmentation():
    img = Image.new("RGB", (250, 250), color=(180, 100, 50))
    train_transform = get_train_transforms(image_size=DEFAULT_IMAGE_SIZE)

    t1 = train_transform(img)
    t2 = train_transform(img)

    assert t1.shape == (3, DEFAULT_IMAGE_SIZE, DEFAULT_IMAGE_SIZE)
    assert t2.shape == (3, DEFAULT_IMAGE_SIZE, DEFAULT_IMAGE_SIZE)

    # Invert to PIL
    pil_img = denormalize_tensor(t1)
    assert isinstance(pil_img, Image.Image)
    assert pil_img.size == (DEFAULT_IMAGE_SIZE, DEFAULT_IMAGE_SIZE)
