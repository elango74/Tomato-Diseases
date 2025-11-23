// Application State
let state = {
    selectedImage: null,
    imageFile: null,
    classLabels: ['Healthy', 'Early Blight', 'Late Blight', 'Septoria Leaf Spot', 'Target Spot'],
    apiEndpoint: 'http://localhost:5000/predict',
    demoMode: true
};

// DOM Elements
const elements = {
    uploadSection: document.getElementById('upload-section'),
    loadingSection: document.getElementById('loading-section'),
    resultsSection: document.getElementById('results-section'),
    uploadArea: document.getElementById('upload-area'),
    fileInput: document.getElementById('file-input'),
    browseBtn: document.getElementById('browse-btn'),
    previewArea: document.getElementById('preview-area'),
    imagePreview: document.getElementById('image-preview'),
    changeImageBtn: document.getElementById('change-image-btn'),
    detectBtn: document.getElementById('detect-btn'),
    newScanBtn: document.getElementById('new-scan-btn'),
    resultLabel: document.getElementById('result-label'),
    resultIcon: document.getElementById('result-icon'),
    confidenceBadge: document.getElementById('confidence-badge'),
    probabilitiesList: document.getElementById('probabilities-list'),
    recommendationText: document.getElementById('recommendation-text'),
    classLabelsInput: document.getElementById('class-labels'),
    updateLabelsBtn: document.getElementById('update-labels-btn'),
    apiEndpointInput: document.getElementById('api-endpoint'),
    demoModeCheckbox: document.getElementById('demo-mode'),
    progressFill: document.getElementById('progress-fill')
};

// Initialize Application
function init() {
    setupEventListeners();
    loadSettings();
}

// Setup Event Listeners
function setupEventListeners() {
    // File input
    elements.fileInput.addEventListener('change', handleFileSelect);
    elements.browseBtn.addEventListener('click', () => elements.fileInput.click());
    
    // Drag and drop
    elements.uploadArea.addEventListener('dragover', handleDragOver);
    elements.uploadArea.addEventListener('dragleave', handleDragLeave);
    elements.uploadArea.addEventListener('drop', handleDrop);
    elements.uploadArea.addEventListener('click', () => elements.fileInput.click());
    
    // Buttons
    elements.changeImageBtn.addEventListener('click', resetUpload);
    elements.detectBtn.addEventListener('click', detectDisease);
    elements.newScanBtn.addEventListener('click', resetUpload);
    
    // Settings
    elements.updateLabelsBtn.addEventListener('click', updateClassLabels);
    elements.demoModeCheckbox.addEventListener('change', (e) => {
        state.demoMode = e.target.checked;
    });
    elements.apiEndpointInput.addEventListener('change', (e) => {
        state.apiEndpoint = e.target.value;
    });
}

// Load Settings
function loadSettings() {
    elements.classLabelsInput.value = state.classLabels.join(', ');
    elements.apiEndpointInput.value = state.apiEndpoint;
    elements.demoModeCheckbox.checked = state.demoMode;
}

// Handle File Selection
function handleFileSelect(e) {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
        processImage(file);
    } else {
        showError('Please select a valid image file');
    }
}

// Handle Drag Over
function handleDragOver(e) {
    e.preventDefault();
    e.stopPropagation();
    elements.uploadArea.classList.add('dragover');
}

// Handle Drag Leave
function handleDragLeave(e) {
    e.preventDefault();
    e.stopPropagation();
    elements.uploadArea.classList.remove('dragover');
}

// Handle Drop
function handleDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    elements.uploadArea.classList.remove('dragover');
    
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
        processImage(file);
    } else {
        showError('Please drop a valid image file');
    }
}

// Process Image
function processImage(file) {
    state.imageFile = file;
    const reader = new FileReader();
    
    reader.onload = (e) => {
        state.selectedImage = e.target.result;
        elements.imagePreview.src = e.target.result;
        elements.uploadArea.style.display = 'none';
        elements.previewArea.classList.remove('hidden');
    };
    
    reader.readAsDataURL(file);
}

// Reset Upload
function resetUpload() {
    state.selectedImage = null;
    state.imageFile = null;
    elements.fileInput.value = '';
    elements.imagePreview.src = '';
    elements.uploadArea.style.display = 'block';
    elements.previewArea.classList.add('hidden');
    showSection('upload');
}

// Detect Disease
async function detectDisease() {
    if (!state.imageFile) {
        showError('Please select an image first');
        return;
    }
    
    showSection('loading');
    startLoadingAnimation();
    
    try {
        let result;
        if (state.demoMode) {
            // Simulate backend delay
            result = await simulateBackend();
        } else {
            // Call real backend API
            result = await callBackendAPI();
        }
        
        // Show results after animation completes
        setTimeout(() => {
            stopLoadingAnimation();
            displayResults(result);
        }, 500);
        
    } catch (error) {
        console.error('Error during detection:', error);
        stopLoadingAnimation();
        showError(error.message || 'Failed to detect disease. Please try again.');
        resetUpload();
    }
}

// Simulate Backend (Demo Mode)
function simulateBackend() {
    return new Promise((resolve) => {
        setTimeout(() => {
            // Generate random probabilities
            const probabilities = {};
            let sum = 0;
            
            state.classLabels.forEach(label => {
                const value = Math.random();
                probabilities[label] = value;
                sum += value;
            });
            
            // Normalize probabilities
            Object.keys(probabilities).forEach(key => {
                probabilities[key] = probabilities[key] / sum;
            });
            
            // Find predicted class
            let maxProb = 0;
            let predictedClass = state.classLabels[0];
            
            Object.entries(probabilities).forEach(([label, prob]) => {
                if (prob > maxProb) {
                    maxProb = prob;
                    predictedClass = label;
                }
            });
            
            resolve({
                predicted_class: predictedClass,
                confidence: maxProb,
                probabilities: probabilities
            });
        }, 2500);
    });
}

// Call Backend API
async function callBackendAPI() {
    const formData = new FormData();
    formData.append('image', state.imageFile);
    
    try {
        const response = await fetch(state.apiEndpoint, {
            method: 'POST',
            body: formData
        });
        
        if (!response.ok) {
            let errorMessage = 'Backend API error';
            try {
                const errorData = await response.json();
                errorMessage = errorData.error || errorMessage;
            } catch (e) {
                errorMessage = `Server returned ${response.status}: ${response.statusText}`;
            }
            throw new Error(errorMessage);
        }
        
        const result = await response.json();
        
        // Validate response structure
        if (!result.predicted_class || !result.probabilities) {
            throw new Error('Invalid response format from server');
        }
        
        return result;
    } catch (error) {
        if (error.name === 'TypeError' && error.message.includes('fetch')) {
            throw new Error('Cannot connect to backend server. Make sure it is running at ' + state.apiEndpoint);
        }
        throw error;
    }
}

// Display Results
function displayResults(result) {
    const { predicted_class, confidence, probabilities } = result;
    
    // Set result icon based on prediction
    const iconMap = {
        'Healthy': '✅',
        'Early Blight': '⚠️',
        'Late Blight': '🔴',
        'Septoria Leaf Spot': '⚠️',
        'Target Spot': '🎯'
    };
    
    elements.resultIcon.textContent = iconMap[predicted_class] || '🍅';
    elements.resultLabel.textContent = predicted_class;
    elements.confidenceBadge.textContent = `${(confidence * 100).toFixed(1)}% Confidence`;
    
    // Display probabilities
    elements.probabilitiesList.innerHTML = '';
    
    // Sort probabilities by value
    const sortedProbs = Object.entries(probabilities).sort((a, b) => b[1] - a[1]);
    
    sortedProbs.forEach(([label, prob], index) => {
        const item = document.createElement('div');
        item.className = `probability-item ${index === 0 ? 'top' : ''}`;
        
        const labelSpan = document.createElement('span');
        labelSpan.className = 'probability-label';
        labelSpan.textContent = label;
        
        const barContainer = document.createElement('div');
        barContainer.className = 'probability-bar-container';
        
        const bar = document.createElement('div');
        bar.className = 'probability-bar';
        bar.style.width = `${prob * 100}%`;
        
        barContainer.appendChild(bar);
        
        const valueSpan = document.createElement('span');
        valueSpan.className = 'probability-value';
        valueSpan.textContent = `${(prob * 100).toFixed(1)}%`;
        
        item.appendChild(labelSpan);
        item.appendChild(barContainer);
        item.appendChild(valueSpan);
        
        elements.probabilitiesList.appendChild(item);
    });
    
    // Display recommendations
    const recommendations = getRecommendations(predicted_class);
    elements.recommendationText.textContent = recommendations;
    
    showSection('results');
}

// Get Recommendations based on disease
function getRecommendations(disease) {
    const recommendationsMap = {
        'Healthy': 'Great news! Your tomato plant appears healthy. Continue with regular watering and maintain good air circulation around the plants.',
        'Early Blight': 'Early Blight detected. Remove affected leaves immediately. Apply a copper-based fungicide. Ensure proper spacing between plants for air circulation. Avoid overhead watering.',
        'Late Blight': 'Late Blight is a serious condition. Remove and destroy infected plants immediately to prevent spread. Apply fungicides containing chlorothalonil or copper. Improve air circulation and avoid wetting foliage.',
        'Septoria Leaf Spot': 'Septoria Leaf Spot detected. Remove infected leaves from the bottom of the plant first. Apply organic or copper-based fungicides. Mulch around plants to prevent soil splash. Rotate crops annually.',
        'Target Spot': 'Target Spot identified. Remove affected foliage. Apply fungicides with active ingredients like chlorothalonil. Ensure adequate plant spacing and avoid overhead irrigation. Consider crop rotation next season.'
    };
    
    return recommendationsMap[disease] || 'Consult with a local agricultural expert for specific treatment recommendations.';
}

// Update Class Labels
function updateClassLabels() {
    const labelsText = elements.classLabelsInput.value;
    const labels = labelsText.split(',').map(label => label.trim()).filter(label => label);
    
    if (labels.length === 0) {
        showError('Please enter at least one class label');
        return;
    }
    
    state.classLabels = labels;
    showSuccess('Class labels updated successfully!');
}

// Show Section
function showSection(section) {
    elements.uploadSection.classList.add('hidden');
    elements.loadingSection.classList.add('hidden');
    elements.resultsSection.classList.add('hidden');
    
    switch(section) {
        case 'upload':
            elements.uploadSection.classList.remove('hidden');
            break;
        case 'loading':
            elements.loadingSection.classList.remove('hidden');
            break;
        case 'results':
            elements.resultsSection.classList.remove('hidden');
            break;
    }
}

// Show Error Message
function showError(message) {
    alert('Error: ' + message);
}

// Show Success Message
function showSuccess(message) {
    alert('Success: ' + message);
}

// Loading Animation Functions
let loadingInterval = null;
let progressInterval = null;

function startLoadingAnimation() {
    // Animate progress bar
    let progress = 0;
    const progressFill = elements.progressFill;
    
    progressInterval = setInterval(() => {
        progress += Math.random() * 15;
        if (progress > 95) progress = 95; // Cap at 95% until actual completion
        progressFill.style.width = progress + '%';
    }, 300);
    
    // Animate loading text
    const loadingTexts = [
        'Analyzing leaf structure...',
        'Detecting disease patterns...',
        'Processing image features...',
        'Comparing with disease database...',
        'Calculating probabilities...',
        'Finalizing diagnosis...'
    ];
    
    let textIndex = 0;
    const loadingTextElement = document.querySelector('.loading-text');
    
    loadingInterval = setInterval(() => {
        textIndex = (textIndex + 1) % loadingTexts.length;
        loadingTextElement.textContent = loadingTexts[textIndex];
    }, 1500);
}

function stopLoadingAnimation() {
    if (loadingInterval) {
        clearInterval(loadingInterval);
        loadingInterval = null;
    }
    
    if (progressInterval) {
        clearInterval(progressInterval);
        progressInterval = null;
    }
    
    // Complete the progress bar
    if (elements.progressFill) {
        elements.progressFill.style.width = '100%';
    }
}

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}