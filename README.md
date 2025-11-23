# 🍅 Tomato Disease Detection AI

An intelligent web application that uses deep learning to detect diseases in tomato plants from leaf images. Built with TensorFlow/Keras for the backend model and a modern, responsive frontend.

![Tomato Disease Detection](https://img.shields.io/badge/AI-Disease%20Detection-red)
![Python](https://img.shields.io/badge/Python-3.8+-blue)
![TensorFlow](https://img.shields.io/badge/TensorFlow-2.15-orange)
![Flask](https://img.shields.io/badge/Flask-3.0-green)

## ✨ Features

- **🔍 Real-time Disease Detection**: Upload tomato leaf images and get instant AI-powered diagnosis
- **📊 Detailed Analysis**: View confidence scores and probability distributions for all disease classes
- **💡 Smart Recommendations**: Receive actionable treatment advice based on detected diseases
- **🎨 Beautiful UI**: Modern, responsive design with smooth animations
- **🌓 Dark Mode Support**: Automatic theme switching based on system preferences
- **📱 Mobile Friendly**: Works seamlessly on all devices
- **🚀 Fast Processing**: Optimized model inference for quick results

## 🦠 Detectable Diseases

The model can identify the following tomato plant conditions:

1. **Healthy** - No disease detected
2. **Early Blight** - Fungal disease causing dark spots
3. **Late Blight** - Serious fungal infection
4. **Septoria Leaf Spot** - Common leaf disease
5. **Target Spot** - Fungal disease with characteristic patterns

## 🛠️ Technology Stack

### Backend
- **Python 3.8+**
- **Flask** - Web framework
- **TensorFlow/Keras** - Deep learning model
- **Pillow** - Image processing
- **NumPy** - Numerical computations

### Frontend
- **HTML5/CSS3** - Structure and styling
- **Vanilla JavaScript** - Interactive functionality
- **Modern CSS Variables** - Theming system
- **Custom Animations** - Engaging user experience

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- Python 3.8 or higher
- pip (Python package manager)
- A modern web browser (Chrome, Firefox, Safari, or Edge)

## 🚀 Installation & Setup

### Step 1: Clone or Download the Project

```bash
cd "Tomato Disease Prediction"
```

### Step 2: Install Python Dependencies

```bash
pip install -r requirements.txt
```

**Note**: If you encounter any issues, try installing packages individually:

```bash
pip install flask==3.0.0
pip install flask-cors==4.0.0
pip install tensorflow==2.15.0
pip install pillow==10.1.0
pip install numpy==1.26.2
```

### Step 3: Verify Model File

Ensure the `tomato_disease_detection_model.h5` file is in the project root directory. This is your trained model file.

### Step 4: Start the Backend Server

```bash
python app.py
```

You should see output like:

```
============================================================
🍅 Tomato Disease Detection API Server
============================================================
✓ Model loaded from: tomato_disease_detection_model.h5
✓ Available classes: Healthy, Early Blight, Late Blight, Septoria Leaf Spot, Target Spot
✓ Image input size: (299, 299)
============================================================
Starting Flask server on http://localhost:5000
API Endpoints:
  - POST /predict  : Upload image for disease detection
  - GET  /health   : Check server health
  - GET  /classes  : Get available disease classes
============================================================
```

### Step 5: Open the Frontend

1. Open `index.html` in your web browser
2. Or use a local server (recommended):

```bash
# Using Python's built-in server
python -m http.server 8000
```

Then navigate to `http://localhost:8000` in your browser.

### Step 6: Configure the Application

1. In the web interface, click on **"⚙️ Advanced Settings"**
2. **Uncheck "Demo Mode"** to use the real backend API
3. Ensure the API endpoint is set to: `http://localhost:5000/predict`
4. Click outside the settings to save

## 📖 Usage Guide

### Making a Prediction

1. **Upload an Image**
   - Click the upload area or drag and drop a tomato leaf image
   - Supported formats: JPG, PNG, WebP
   - Best results with clear, well-lit, close-up images

2. **Analyze**
   - Click the **"Detect Disease"** button
   - Watch the unique tomato animation while the AI analyzes your image
   - The progress bar shows real-time processing status

3. **View Results**
   - See the predicted disease with confidence percentage
   - Review detailed probability distributions for all classes
   - Read personalized treatment recommendations

4. **New Scan**
   - Click **"New Scan"** to analyze another image

### Demo Mode

If you want to test the UI without running the backend:

1. Keep **"Demo Mode"** checked in Advanced Settings
2. Upload any image and click "Detect Disease"
3. The app will simulate predictions with random data

## 🔌 API Documentation

### POST /predict

Upload an image for disease detection.

**Request:**
- Method: `POST`
- Content-Type: `multipart/form-data`
- Body: `image` (file)

**Response:**
```json
{
  "predicted_class": "Early Blight",
  "confidence": 0.8523,
  "probabilities": {
    "Healthy": 0.0234,
    "Early Blight": 0.8523,
    "Late Blight": 0.0456,
    "Septoria Leaf Spot": 0.0567,
    "Target Spot": 0.0220
  },
  "success": true
}
```

### GET /health

Check server health and model status.

**Response:**
```json
{
  "status": "healthy",
  "model_loaded": true,
  "model_path": "tomato_disease_detection_model.h5"
}
```

### GET /classes

Get list of available disease classes.

**Response:**
```json
{
  "classes": ["Healthy", "Early Blight", "Late Blight", "Septoria Leaf Spot", "Target Spot"],
  "count": 5
}
```

## 🎨 Customization

### Changing Disease Classes

If you have a model trained on different classes:

1. Update the `class_labels` list in `app.py`:
```python
class_labels = ['Your', 'Custom', 'Classes', 'Here']
```

2. Update the frontend in Advanced Settings or modify `app.js`:
```javascript
classLabels: ['Your', 'Custom', 'Classes', 'Here']
```

3. Update recommendations in `app.js` `getRecommendations()` function

### Styling

All styles are in `style.css` using CSS custom properties (variables). You can easily customize:

- Colors: Modify the `:root` variables
- Animations: Adjust keyframes and durations
- Layout: Change spacing and sizing variables

## 🐛 Troubleshooting

### Backend Issues

**Problem**: Model fails to load
- **Solution**: Verify the `.h5` file exists and isn't corrupted
- Check TensorFlow version compatibility

**Problem**: CORS errors
- **Solution**: Ensure `flask-cors` is installed and CORS is enabled in `app.py`

**Problem**: Port 5000 already in use
- **Solution**: Change the port in `app.py`:
```python
app.run(host='0.0.0.0', port=5001)
```
And update the frontend API endpoint accordingly.

### Frontend Issues

**Problem**: "Cannot connect to backend server"
- **Solution**: 
  1. Verify the backend is running
  2. Check the API endpoint in Advanced Settings
  3. Ensure no firewall is blocking the connection

**Problem**: Images not uploading
- **Solution**: Check file format (must be image/*)
- Try a different image format

## 📁 Project Structure

```
Tomato Disease Prediction/
├── app.py                              # Flask backend server
├── requirements.txt                     # Python dependencies
├── tomato_disease_detection_model.h5   # Trained model file
├── index.html                          # Main HTML file
├── style.css                           # Styles and animations
├── app.js                              # Frontend JavaScript
└── README.md                           # This file
```

## 🔒 Security Notes

- This is a development server. For production:
  - Use a production WSGI server (gunicorn, uWSGI)
  - Add authentication if needed
  - Implement rate limiting
  - Use HTTPS
  - Validate and sanitize all inputs

## 🤝 Contributing

Contributions are welcome! Here are some ways you can help:

- Report bugs and issues
- Suggest new features
- Improve documentation
- Submit pull requests

## 📄 License

This project is open source and available for educational purposes.

## 🙏 Acknowledgments

- TensorFlow team for the deep learning framework
- Flask team for the web framework
- The agricultural AI research community

## 📞 Support

If you encounter any issues or have questions:

1. Check the Troubleshooting section
2. Review the API documentation
3. Ensure all dependencies are correctly installed
4. Verify the model file is not corrupted

## 🎯 Future Enhancements

- [ ] Support for multiple plant types
- [ ] Batch image processing
- [ ] Historical analysis tracking
- [ ] Export results as PDF
- [ ] Mobile app version
- [ ] Multi-language support
- [ ] Integration with agricultural databases

---

**Made with ❤️ for healthier tomato crops**
