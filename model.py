"""
Model Prediction Module
========================

This module encapsulates all ML model logic. Currently returns a
hardcoded placeholder digit. When the real model is ready, only
this file needs to change.

Integration instructions:
  1. Place your trained model file (e.g. digit_model.h5 or digit_model.pth)
     in the project root or a 'models/' directory.
  2. Uncomment the model loading code below.
  3. Replace the hardcoded return in predict_digit() with actual inference.
"""

import numpy as np

# ============================================================
# MODEL LOADING — Uncomment and adapt when model is ready
# ============================================================

# --- TensorFlow/Keras ---
import tensorflow as tf
MODEL_PATH = "models/digit_model.h5"
model = tf.keras.models.load_model(MODEL_PATH)

# --- PyTorch ---
# import torch
# MODEL_PATH = "models/digit_model.pth"
# model = torch.load(MODEL_PATH)
# model.eval()

# ============================================================


def predict_digit(preprocessed_image: np.ndarray) -> int:
    """
    Predict the digit from a preprocessed image array.

    Args:
        preprocessed_image: np.ndarray of shape (1, 28, 28, 1),
                            normalized to [0, 1]. Output of
                            preprocessing.preprocess_image().

    Returns:
        int: The predicted digit (0–9).

    -------------------------------------------------------
    TO INTEGRATE YOUR REAL MODEL:

    Replace the 'return 3' below with actual model inference.

    Example (TensorFlow/Keras):
        predictions = model.predict(preprocessed_image)
        return int(np.argmax(predictions[0]))

    Example (PyTorch):
        import torch
        tensor = torch.tensor(preprocessed_image).permute(0, 3, 1, 2)
        with torch.no_grad():
            output = model(tensor)
        return int(torch.argmax(output, dim=1).item())
    -------------------------------------------------------
    """
    predictions = model.predict(preprocessed_image)
    return int(np.argmax(predictions[0]))
