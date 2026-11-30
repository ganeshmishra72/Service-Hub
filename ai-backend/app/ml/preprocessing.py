import io
from pathlib import Path
from typing import Union
from PIL import Image, ImageOps
import torch
from torchvision import transforms

# Standard ImageNet normalization parameters for MobileNetV2 / EfficientNet
IMAGENET_MEAN = [0.485, 0.456, 0.406]
IMAGENET_STD = [0.229, 0.224, 0.225]
DEFAULT_IMAGE_SIZE = 224


def get_train_transforms(image_size: int = DEFAULT_IMAGE_SIZE) -> transforms.Compose:
    """
    Returns image transformation pipeline with data augmentation for CNN training:
    - Random Horizontal Flip (50% chance)
    - Random Rotation (+-15 degrees)
    - Color Jitter (Brightness +-20%, Contrast +-20%, Saturation +-10%)
    - Random Resized Crop / Zoom (Scale 80% to 100%)
    - Tensor conversion & ImageNet normalization
    """
    return transforms.Compose([
        transforms.RandomResizedCrop(image_size, scale=(0.8, 1.0)),
        transforms.RandomHorizontalFlip(p=0.5),
        transforms.RandomRotation(degrees=15),
        transforms.ColorJitter(brightness=0.2, contrast=0.2, saturation=0.1),
        transforms.ToTensor(),
        transforms.Normalize(mean=IMAGENET_MEAN, std=IMAGENET_STD),
    ])


def get_val_transforms(image_size: int = DEFAULT_IMAGE_SIZE) -> transforms.Compose:
    """
    Returns deterministic transformation pipeline for validation and inference.
    NO random augmentation is applied here to guarantee consistent evaluation.
    """
    resize_target = int(image_size * 1.143)  # Standard ~256 for 224 crop
    return transforms.Compose([
        transforms.Resize(resize_target),
        transforms.CenterCrop(image_size),
        transforms.ToTensor(),
        transforms.Normalize(mean=IMAGENET_MEAN, std=IMAGENET_STD),
    ])


def load_as_rgb_image(image_input: Union[bytes, str, Path, Image.Image]) -> Image.Image:
    """
    Loads, corrects EXIF orientation, and converts any input to a clean RGB Pillow Image.
    """
    if isinstance(image_input, Image.Image):
        img = image_input
    elif isinstance(image_input, bytes):
        img = Image.open(io.BytesIO(image_input))
    elif isinstance(image_input, (str, Path)):
        img = Image.open(str(image_input))
    else:
        raise TypeError(f"Unsupported image input type: {type(image_input)}")

    # Correct phone camera orientation
    try:
        img = ImageOps.exif_transpose(img)
    except Exception:
        pass

    # Ensure 3-channel RGB mode
    if img.mode != "RGB":
        img = img.convert("RGB")

    return img


def preprocess_image_tensor(
    image_input: Union[bytes, str, Path, Image.Image],
    image_size: int = DEFAULT_IMAGE_SIZE,
) -> torch.Tensor:
    """
    Prepares a single image for CNN model inference.
    
    Returns:
        torch.Tensor of shape (1, 3, image_size, image_size) with batch dimension.
    """
    img = load_as_rgb_image(image_input)
    val_transforms = get_val_transforms(image_size=image_size)
    tensor = val_transforms(img)
    # Add batch dimension: (3, H, W) -> (1, 3, H, W)
    return tensor.unsqueeze(0)


def denormalize_tensor(tensor: torch.Tensor) -> Image.Image:
    """
    Inverts ImageNet normalization to convert a (3, H, W) or (1, 3, H, W)
    PyTorch tensor back to a viewable RGB Pillow Image.
    """
    if tensor.dim() == 4:
        tensor = tensor.squeeze(0)

    # Invert: img = (tensor * std) + mean
    mean = torch.tensor(IMAGENET_MEAN).view(3, 1, 1).to(tensor.device)
    std = torch.tensor(IMAGENET_STD).view(3, 1, 1).to(tensor.device)
    denorm = tensor * std + mean
    denorm = torch.clamp(denorm, 0.0, 1.0)

    to_pil = transforms.ToPILImage()
    return to_pil(denorm)
