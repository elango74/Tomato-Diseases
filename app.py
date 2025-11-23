from flask import Flask, request, jsonify
from flask_cors import CORS
import tensorflow as tf
from tensorflow.keras.preprocessing.image import img_to_array
from PIL import Image
import numpy as np
import io
import logging
import os

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)  # Enable CORS for frontend

# Global variables
model = None
class_labels = ['Healthy', 'Early Blight', 'Late Blight', 'Septoria Leaf Spot', 'Target Spot']
IMAGE_SIZE = (299, 299)
MODEL_PATH = 'tomato_disease_detection_model.h5'

def load_model_on_startup():
    """Load the TensorFlow model at startup"""
    global model
    try:
        if not os.path.exists(MODEL_PATH):
            logger.error(f"Model file not found at {MODEL_PATH}")
            return False
        
        logger.info("Loading TensorFlow model...")
        model = tf.keras.models.load_model(MODEL_PATH)
        logger.info("Model loaded successfully!")
        return True
    except Exception as e:
        logger.error(f"Error loading model: {str(e)}")
        return False

def preprocess_image(image_file):
    """
    Preprocess the uploaded image for model prediction
    
    Args:
        image_file: File object from request
        
    Returns:
        Preprocessed numpy array ready for prediction
    """
    try:
        # Read image file
        img = Image.open(io.BytesIO(image_file.read()))
        
        # Convert to RGB if necessary (handles RGBA, grayscale, etc.)
        if img.mode != 'RGB':
            img = img.convert('RGB')
        
        # Resize to model's expected input size
        img = img.resize(IMAGE_SIZE)
        
        # Convert to numpy array
        img_array = img_to_array(img)
        
        # Normalize pixel values to [0, 1] range
        img_array = img_array / 255.0
        
        # Add batch dimension (model expects 4D input: batch, height, width, channels)
        img_array = np.expand_dims(img_array, axis=0)
        
        return img_array
    except Exception as e:
        logger.error(f"Error preprocessing image: {str(e)}")
        raise

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'model_loaded': model is not None,
        'model_path': MODEL_PATH
    }), 200

@app.route('/predict', methods=['POST'])
def predict():
    """
    Main prediction endpoint
    
    Expected: multipart/form-data with 'image' field
    Returns: JSON with predicted_class, confidence, and probabilities
    """
    try:
        # Check if model is loaded
        if model is None:
            return jsonify({
                'error': 'Model not loaded. Please restart the server.'
            }), 503
        
        # Validate request
        if 'image' not in request.files:
            return jsonify({
                'error': 'No image provided. Please upload an image file.'
            }), 400
        
        file = request.files['image']
        
        # Check if file is empty
        if file.filename == '':
            return jsonify({
                'error': 'Empty filename. Please select a valid image.'
            }), 400
        
        logger.info(f"Processing image: {file.filename}")
        
        # Preprocess the image
        img_array = preprocess_image(file)
        
        # Make prediction
        logger.info("Running model prediction...")
        predictions = model.predict(img_array, verbose=0)
        
        # Get predicted class index
        predicted_class_idx = int(np.argmax(predictions, axis=-1)[0])
        predicted_class_name = class_labels[predicted_class_idx]
        confidence = float(predictions[0][predicted_class_idx])
        
        # Format all probabilities
        probabilities = {
            class_labels[i]: float(predictions[0][i]) 
            for i in range(len(class_labels))
        }
        
        logger.info(f"Prediction: {predicted_class_name} ({confidence:.2%} confidence)")
        
        # Return results
        return jsonify({
            'predicted_class': predicted_class_name,
            'confidence': confidence,
            'probabilities': probabilities,
            'success': True
        }), 200
    
    except Exception as e:
        logger.error(f"Error during prediction: {str(e)}")
        return jsonify({
            'error': f'Prediction failed: {str(e)}',
            'success': False
        }), 500

@app.route('/classes', methods=['GET'])
def get_classes():
    """Get list of available disease classes"""
    return jsonify({
        'classes': class_labels,
        'count': len(class_labels)
    }), 200

@app.errorhandler(404)
def not_found(error):
    return jsonify({
        'error': 'Endpoint not found',
        'available_endpoints': ['/predict', '/health', '/classes']
    }), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({
        'error': 'Internal server error',
        'message': str(error)
    }), 500

if __name__ == '__main__':
    # Load model before starting server
    print("=" * 60)
    print("🍅 Tomato Disease Detection API Server")
    print("=" * 60)
    
    if load_model_on_startup():
        print(f"✓ Model loaded from: {MODEL_PATH}")
        print(f"✓ Available classes: {', '.join(class_labels)}")
        print(f"✓ Image input size: {IMAGE_SIZE}")
        print("=" * 60)
        print("Starting Flask server on http://localhost:5000")
        print("API Endpoints:")
        print("  - POST /predict  : Upload image for disease detection")
        print("  - GET  /health   : Check server health")
        print("  - GET  /classes  : Get available disease classes")
        print("=" * 60)
        
        # Run the Flask app
        app.run(
            host='0.0.0.0',  # Allow external connections
            port=5000,
            debug=True,
            use_reloader=True
        )
    else:
        print("✗ Failed to load model. Please check:")
        print(f"  1. Model file exists at: {MODEL_PATH}")
        print("  2. TensorFlow is properly installed")
        print("  3. Model file is not corrupted")
        print("=" * 60)
