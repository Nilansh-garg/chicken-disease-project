// Classification Page JavaScript
let base_data = "";
let currentImage = null;

// DOM Elements
const uploadBtn = document.getElementById('uploadBtn');
const fileInput = document.getElementById('fileInput');
const predictBtn = document.getElementById('predictBtn');
const photo = document.getElementById('photo');
const video = document.getElementById('video');
const placeholder = document.getElementById('placeholder');
const canvas = document.getElementById('canvas');
const loading = document.getElementById('loading');
const progressContainer = document.getElementById('progressContainer');
const resultsPlaceholder = document.getElementById('resultsPlaceholder');
const resultsContent = document.getElementById('resultsContent');

// Upload Button Click
if (uploadBtn) {
    uploadBtn.addEventListener('click', () => {
        fileInput.click();
    });
}

// File Input Change
if (fileInput) {
    fileInput.addEventListener('change', handleFileSelect);
}

// Predict Button Click
if (predictBtn) {
    predictBtn.addEventListener('click', () => {
        if (base_data) {
            sendPredictionRequest(base_data);
        }
    });
}

// Handle File Selection
function handleFileSelect(event) {
    const file = event.target.files[0];
    
    if (!file) return;
    
    // Validate file type
    if (!file.type.match('image.*')) {
        showNotification('Please select a valid image file', 'error');
        return;
    }
    
    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
        showNotification('Image size should be less than 10MB', 'error');
        return;
    }
    
    const reader = new FileReader();
    
    reader.onload = function(e) {
        const url = e.target.result;
        const img = new Image();
        img.crossOrigin = 'Anonymous';
        
        img.onload = function() {
            // Create canvas and convert to base64
            const tempCanvas = document.createElement('canvas');
            const ctx = tempCanvas.getContext('2d');
            
            // Set canvas size to image size
            tempCanvas.width = this.width;
            tempCanvas.height = this.height;
            
            // Draw image on canvas
            ctx.drawImage(this, 0, 0);
            
            // Get base64 data
            base_data = tempCanvas.toDataURL('image/jpeg', 0.95).replace(/^data:image.+;base64,/, '');
            
            // Display preview
            photo.src = url;
            photo.style.display = 'block';
            placeholder.style.display = 'none';
            
            if (video) {
                video.style.display = 'none';
            }
            
            // Enable predict button
            predictBtn.disabled = false;
            predictBtn.style.opacity = '1';
            
            showNotification('Image uploaded successfully!', 'success');
        };
        
        img.onerror = function() {
            showNotification('Error loading image', 'error');
        };
        
        img.src = url;
    };
    
    reader.onerror = function() {
        showNotification('Error reading file', 'error');
    };
    
    reader.readAsDataURL(file);
}

// Send Prediction Request
function sendPredictionRequest(base64Data) {
    if (!base64Data) {
        showNotification('Please upload an image first', 'error');
        return;
    }
    
    const url = document.getElementById('url').value || '/predict';
    
    // Show loading
    loading.style.display = 'flex';
    progressContainer.style.display = 'block';
    predictBtn.disabled = true;
    predictBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Analyzing...';
    
    // Make AJAX request
    fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*'
        },
        body: JSON.stringify({ image: base64Data })
    })
    .then(response => {
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
    })
    .then(data => {
        displayResults(data);
        showNotification('Analysis complete!', 'success');
    })
    .catch(error => {
        console.error('Error:', error);
        showNotification('Error analyzing image. Please try again.', 'error');
        
        // Display error message
        resultsPlaceholder.style.display = 'none';
        resultsContent.style.display = 'block';
        
        document.getElementById('resultMain').innerHTML = `
            <div style="padding: 2rem; text-align: center; color: #ef4444;">
                <i class="fas fa-exclamation-circle" style="font-size: 3rem; margin-bottom: 1rem;"></i>
                <h3>Analysis Failed</h3>
                <p>${error.message}</p>
            </div>
        `;
    })
    .finally(() => {
        loading.style.display = 'none';
        progressContainer.style.display = 'none';
        predictBtn.disabled = false;
        predictBtn.innerHTML = '<i class="fas fa-brain"></i> Analyze';
    });
}

// Display Results
function displayResults(data) {
    resultsPlaceholder.style.display = 'none';
    resultsContent.style.display = 'block';
    
    // Clear previous results
    document.getElementById('resultMain').innerHTML = '';
    document.getElementById('resultDetails').innerHTML = '';
    document.getElementById('resultImage').innerHTML = '';
    
    try {
        // Display main result
        if (data && data[0]) {
            const result = data[0];
            const confidence = result.confidence || 0;
            const prediction = result.class || 'Unknown';
            
            const confidencePercent = (confidence * 100).toFixed(2);
            const confidenceColor = confidence > 0.8 ? '#10b981' : confidence > 0.5 ? '#f59e0b' : '#ef4444';
            
            document.getElementById('resultMain').innerHTML = `
                <div style="text-align: center; padding: 1rem;">
                    <div style="font-size: 1.25rem; color: #6b7280; margin-bottom: 0.5rem;">Classification Result</div>
                    <div style="font-size: 2.5rem; font-weight: 700; color: #1f2937; margin-bottom: 1rem;">${prediction}</div>
                    <div style="margin-bottom: 1rem;">
                        <div style="font-size: 1rem; color: #6b7280; margin-bottom: 0.5rem;">Confidence Score</div>
                        <div style="width: 100%; background: #e5e7eb; border-radius: 9999px; height: 30px; overflow: hidden;">
                            <div style="width: ${confidencePercent}%; background: ${confidenceColor}; height: 100%; border-radius: 9999px; display: flex; align-items: center; justify-content: center; color: white; font-weight: 600; transition: width 0.5s ease;">
                                ${confidencePercent}%
                            </div>
                        </div>
                    </div>
                    ${confidence > 0.8 ? 
                        '<div style="background: #d1fae5; color: #065f46; padding: 0.75rem; border-radius: 8px; margin-top: 1rem;"><i class="fas fa-check-circle"></i> High Confidence Detection</div>' : 
                        confidence > 0.5 ?
                        '<div style="background: #fef3c7; color: #92400e; padding: 0.75rem; border-radius: 8px; margin-top: 1rem;"><i class="fas fa-info-circle"></i> Moderate Confidence - Consider Retesting</div>' :
                        '<div style="background: #fee2e2; color: #991b1b; padding: 0.75rem; border-radius: 8px; margin-top: 1rem;"><i class="fas fa-exclamation-triangle"></i> Low Confidence - Retest Recommended</div>'
                    }
                </div>
            `;
        }
        
        // Display detailed JSON
        document.getElementById('resultDetails').innerHTML = `
            <div style="font-weight: 600; margin-bottom: 0.5rem; color: #1f2937;">Detailed Analysis</div>
            <pre style="margin: 0; overflow-x: auto; font-size: 0.875rem; color: #374151;">${JSON.stringify(data[0], null, 2)}</pre>
        `;
        
    } catch (error) {
        console.error('Error displaying results:', error);
        document.getElementById('resultMain').innerHTML = `
            <div style="padding: 2rem; text-align: center; color: #ef4444;">
                <i class="fas fa-exclamation-circle" style="font-size: 3rem; margin-bottom: 1rem;"></i>
                <h3>Error Displaying Results</h3>
                <p>Unable to parse the response data</p>
            </div>
        `;
    }
}

// Show Notification
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // Create notification
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    
    const colors = {
        success: '#10b981',
        error: '#ef4444',
        info: '#3b82f6',
        warning: '#f59e0b'
    };
    
    const icons = {
        success: 'fa-check-circle',
        error: 'fa-times-circle',
        info: 'fa-info-circle',
        warning: 'fa-exclamation-triangle'
    };
    
    notification.style.cssText = `
        position: fixed;
        top: 90px;
        right: 20px;
        background: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
        z-index: 10000;
        display: flex;
        align-items: center;
        gap: 0.75rem;
        border-left: 4px solid ${colors[type]};
        animation: slideIn 0.3s ease;
    `;
    
    notification.innerHTML = `
        <i class="fas ${icons[type]}" style="color: ${colors[type]}; font-size: 1.5rem;"></i>
        <span style="color: #1f2937; font-weight: 500;">${message}</span>
        <button onclick="this.parentElement.remove()" style="background: none; border: none; color: #6b7280; cursor: pointer; font-size: 1.25rem; margin-left: 0.5rem;">×</button>
    `;
    
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 5000);
}

// Add animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Drag and Drop Support
const imagePreview = document.getElementById('imagePreview');

if (imagePreview) {
    // Prevent default drag behaviors
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        imagePreview.addEventListener(eventName, preventDefaults, false);
        document.body.addEventListener(eventName, preventDefaults, false);
    });
    
    // Highlight drop area
    ['dragenter', 'dragover'].forEach(eventName => {
        imagePreview.addEventListener(eventName, () => {
            imagePreview.style.background = '#e0e7ff';
            imagePreview.style.borderColor = '#2563eb';
        }, false);
    });
    
    ['dragleave', 'drop'].forEach(eventName => {
        imagePreview.addEventListener(eventName, () => {
            imagePreview.style.background = '';
            imagePreview.style.borderColor = '';
        }, false);
    });
    
    // Handle drop
    imagePreview.addEventListener('drop', handleDrop, false);
}

function preventDefaults(e) {
    e.preventDefault();
    e.stopPropagation();
}

function handleDrop(e) {
    const dt = e.dataTransfer;
    const files = dt.files;
    
    if (files.length > 0) {
        fileInput.files = files;
        handleFileSelect({ target: { files: files } });
    }
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + U for upload
    if ((e.ctrlKey || e.metaKey) && e.key === 'u') {
        e.preventDefault();
        uploadBtn.click();
    }
    
    // Ctrl/Cmd + Enter for predict
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        if (!predictBtn.disabled) {
            predictBtn.click();
        }
    }
});

// Initialize
console.log('Classification page loaded');
console.log('Drag and drop images or click upload button');