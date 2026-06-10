# Friday DSC - Handwritten Digit Arithmetic Web App

A modern, responsive web application built for the Friday DSC club showcase. It allows users to input handwritten digits (via custom drawing canvases or file uploads), recognizes them using a trained Convolutional Neural Network (CNN) Keras model, and performs arithmetic operations (addition, subtraction, multiplication, and division) on the recognized digits.

---

## Features

- **Dual Input Panels**: Input two digits independently.
- **Two Input Methods**:
  - **Interactive Drawing Canvas**: Smooth custom drawing with brush size controls and a clear button.
  - **Drag-and-Drop / File Upload**: Support for PNG and JPG image uploads.
- **Sleek Dark Theme**: Styled with a premium Dark Zinc/Grey CSS theme.
- **Real-Time Recognition & Arithmetic**: Instantly displays the mathematical equation and results of the operations ($+$, $-$, $\times$, $\div$).
- **MNIST-like Preprocessing Pipeline**: Automatically resizes, converts to grayscale, inverts colors if the input background is light, and normalizes inputs to match the model's training distribution.

---

## Tech Stack

- **Frontend**: HTML5, Vanilla CSS3 (Dark Zinc theme), and Vanilla JavaScript.
- **Backend**: Flask (Python) with Flask-CORS to handle incoming image streams.
- **Machine Learning**: TensorFlow 2.19 & Keras (running inference via `models/digit_model.h5`).

---

## Project Structure

```text
Friday DSC/
│
├── app.py                  # Flask backend web server & /predict API endpoint
├── model.py                # Keras model loader & inference module
├── preprocessing.py        # Image processing pipeline (resizing, grayscale, normalize)
├── requirements.txt        # Python package dependencies
│
├── models/
│   └── digit_model.h5      # Trained CNN Keras model for digit classification
│
├── templates/
│   └── index.html          # Frontend single-page application structure
│
└── static/
    ├── css/
    │   └── style.css       # Custom modern dark theme styling
    └── js/
        └── app.js          # Drawing canvas logic, image upload handlers, and API calls
```

---

## Installation & Setup

### 1. Prerequisites
Ensure you have **Python 3.10 to 3.12** installed on your system.

### 2. Navigate to Project Directory
Open your terminal (PowerShell, Command Prompt, or Bash) and navigate to the project directory:
```bash
cd "Friday DSC"
```

### 3. Install Dependencies
Install the required packages using pip:
```bash
pip install -r requirements.txt
```
> **Note**: If there is a dependency conflict with pre-existing global packages, consider using a Python virtual environment (`python -m venv venv` followed by activating it).

---

## How to Run

1. Start the Flask application by running:
   ```bash
   python app.py
   ```
2. Once the server starts, open your browser and navigate to:
   [http://127.0.0.1:5000](http://127.0.0.1:5000)
3. Draw or upload a digit on both Panels, select an operation, and see the results!

---

## Troubleshooting & Model Integration Info

### Normalization
The model uses `tf.keras.utils.normalize(img_array, axis=1)` for L2 normalization along the row axis (matches training pipeline). Standard $0-1$ min-max scaling (`/ 255.0`) should not be used as it will degrade accuracy.

### Shape Mismatch
If you get a shape mismatch error from TensorFlow at runtime:
1. Open [preprocessing.py](file:///c:/Users/FusionGamingMasterPC/Stuff/My%20Projects/Friday%20DSC/preprocessing.py).
2. Locate the line under Step 7:
   ```python
   img_array = img_array.reshape(1, 28, 28, 1)
   ```
3. Change it to:
   ```python
   img_array = img_array.reshape(1, 28, 28)
   ```
   This adjusts the batch channel format to match models trained without the explicit channel dimension.
