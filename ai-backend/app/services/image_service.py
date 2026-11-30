import io
from PIL import Image, ImageOps


class ImageProcessingError(Exception):
    """Raised when image processing fails."""
    pass


def preprocess_image(image_bytes: bytes, max_size: tuple[int, int] = (1024, 1024)) -> Image.Image:
    """
    Validates, re-orients (EXIF), converts to RGB, and resizes an uploaded image.
    
    Args:
        image_bytes: Raw binary bytes of uploaded image.
        max_size: Maximum (width, height) bounding box.
        
    Returns:
        Pillow Image object in RGB mode ready for Gemini API.
    """
    if not image_bytes or len(image_bytes) == 0:
        raise ImageProcessingError("Empty image file provided.")

    try:
        img = Image.open(io.BytesIO(image_bytes))
        img.verify()  # Verify file is not corrupt
    except Exception as e:
        raise ImageProcessingError(f"Invalid or corrupted image format: {e}")

    # Re-open after verify() because verify() invalidates the image object
    img = Image.open(io.BytesIO(image_bytes))

    try:
        # Correct phone camera orientation from EXIF tags
        img = ImageOps.exif_transpose(img)
    except Exception:
        # Ignore EXIF errors if metadata is missing/malformed
        pass

    # Convert to standard RGB (handles PNG transparency / alpha channels, CMYK, etc.)
    if img.mode != "RGB":
        img = img.convert("RGB")

    # Resize keeping aspect ratio to save bandwidth and token processing time
    img.thumbnail(max_size, Image.Resampling.LANCZOS)

    return img
