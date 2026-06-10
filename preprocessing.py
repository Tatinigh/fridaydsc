"""
Preprocessing Pipeline for Handwritten Digit Recognition
=========================================================

This module handles all image preprocessing steps required before
feeding an image to the digit recognition model (MNIST-style).

Pipeline steps:
  1. Convert to grayscale
  2. Resize to 28x28 pixels
  3. Invert colors if needed (MNIST expects white digit on black background)
  4. Normalize using tf.keras.utils.normalize (matches training pipeline)
  5. Reshape for model input

Usage:
  from preprocessing import preprocess_image
  processed = preprocess_image(raw_image_bytes)
"""

import io
import numpy as np
import tensorflow as tf
from PIL import Image, ImageOps


def preprocess_image(image_bytes: bytes) -> np.ndarray:
    """
    Full preprocessing pipeline: raw image bytes → model-ready numpy array.

    Args:
        image_bytes: Raw bytes of the uploaded/drawn image (PNG/JPG).

    Returns:
        np.ndarray of shape (1, 28, 28, 1), normalized via tf.keras.utils.normalize,
        ready to be fed into the prediction model.
    """
    # Step 1: Load image from bytes
    image = Image.open(io.BytesIO(image_bytes))

    # Step 2: Convert to grayscale (single channel)
    image = image.convert("L")

    # Step 3: Resize to 28x28 (MNIST standard input size)
    # Using LANCZOS resampling for best quality when downscaling
    image = image.resize((28, 28), Image.Resampling.LANCZOS)

    # Step 4: Convert to numpy array (keep raw 0–255 values)
    img_array = np.array(image, dtype=np.float32)

    # Step 5: Invert if needed
    # Canvas drawings typically have a dark digit on a light/white background,
    # but MNIST expects white digit on black background.
    # Heuristic: if the mean pixel value is > 127.5, the background is light → invert.
    if np.mean(img_array) > 127.5:
        img_array = 255.0 - img_array

    # Step 6: Normalize using tf.keras.utils.normalize (matches training pipeline)
    img_array = img_array.reshape(1, 28, 28)
    img_array = tf.keras.utils.normalize(img_array, axis=1)

    # Step 7: Reshape for model input — (batch_size, height, width, channels)
    # Most CNN models expect a 4D tensor
    img_array = img_array.reshape(1, 28, 28, 1)  # if you get a shape mismatch error at runtime, change to reshape(1, 28, 28)

    return img_array


def preprocess_image_for_display(image_bytes: bytes) -> Image.Image:
    """
    Utility: preprocess and return a PIL Image for visual debugging.
    Useful during development to verify the pipeline output looks correct.

    Args:
        image_bytes: Raw bytes of the uploaded/drawn image.

    Returns:
        PIL Image object (28x28 grayscale) after preprocessing.
    """
    processed = preprocess_image(image_bytes)
    # Convert back from (1, 28, 28, 1) → (28, 28) for display
    display_array = (processed.squeeze() * 255).astype(np.uint8)
    return Image.fromarray(display_array, mode="L")
