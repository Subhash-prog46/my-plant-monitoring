document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-input');
    const uploadContent = document.getElementById('upload-content');
    const previewContent = document.getElementById('preview-content');
    const imagePreview = document.getElementById('image-preview');
    const actionArea = document.getElementById('action-area');
    const changeImageBtn = document.getElementById('change-image-btn');
    const analyzeBtn = document.getElementById('analyze-btn');
    
    // Sections
    const uploadSection = document.querySelector('.upload-section');
    const loadingState = document.getElementById('loading-state');
    const resultSection = document.getElementById('result-section');
    const newAnalysisBtn = document.getElementById('new-analysis-btn');

    // Result Elements
    const diseaseNameEl = document.getElementById('disease-name');
    const confidenceTextEl = document.getElementById('confidence-text');
    const confidenceFillEl = document.getElementById('confidence-fill');
    const healthBadgeEl = document.getElementById('health-badge');

    let currentFile = null;

    // --- Drag and Drop Handlers ---
    
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, preventDefaults, false);
    });

    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    ['dragenter', 'dragover'].forEach(eventName => {
        dropZone.addEventListener(eventName, () => dropZone.classList.add('drag-over'), false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, () => dropZone.classList.remove('drag-over'), false);
    });

    dropZone.addEventListener('drop', handleDrop, false);
    dropZone.addEventListener('click', () => {
        if (!currentFile) fileInput.click();
    });

    fileInput.addEventListener('change', function() {
        if (this.files && this.files[0]) {
            handleFiles(this.files[0]);
        }
    });

    function handleDrop(e) {
        let dt = e.dataTransfer;
        let files = dt.files;
        if (files && files[0]) {
            handleFiles(files[0]);
        }
    }

    function handleFiles(file) {
        const validTypes = ['image/jpeg', 'image/png', 'image/jpg'];
        if (!validTypes.includes(file.type)) {
            alert('Please upload a valid image file (JPG, PNG).');
            return;
        }

        currentFile = file;
        
        // Show preview
        const reader = new FileReader();
        reader.onload = (e) => {
            imagePreview.src = e.target.result;
            uploadContent.classList.add('hidden');
            previewContent.classList.remove('hidden');
            actionArea.classList.remove('hidden');
            dropZone.style.border = 'none';
            dropZone.style.padding = '0';
        }
        reader.readAsDataURL(file);
    }

    // --- Actions ---

    changeImageBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        resetUpload();
        fileInput.click();
    });

    newAnalysisBtn.addEventListener('click', () => {
        resetUpload();
        resultSection.classList.add('hidden');
        uploadSection.classList.remove('hidden');
    });

    function resetUpload() {
        currentFile = null;
        fileInput.value = '';
        imagePreview.src = '';
        
        uploadContent.classList.remove('hidden');
        previewContent.classList.add('hidden');
        actionArea.classList.add('hidden');
        
        dropZone.style.border = '';
        dropZone.style.padding = '';
        
        // Reset results UI
        confidenceFillEl.style.width = '0%';
    }

    // --- API Call ---

    analyzeBtn.addEventListener('click', async () => {
        if (!currentFile) return;

        // Switch to loading state
        uploadSection.classList.add('hidden');
        loadingState.classList.remove('hidden');

        const formData = new FormData();
        formData.append('image', currentFile);

        try {
            // Adjust port if your backend runs on a different one
            const response = await fetch('http://localhost:8000/predict', {
                method: 'POST',
                body: formData
            });

            if (!response.ok) {
                throw new Error('API Error');
            }

            const data = await response.json();
            
            // Hide loading, show result
            loadingState.classList.add('hidden');
            resultSection.classList.remove('hidden');
            
            displayResult(data);

        } catch (error) {
            console.error('Error:', error);
            alert('Failed to analyze the image. Make sure the backend server is running on localhost:8000.');
            
            // Reset state
            loadingState.classList.add('hidden');
            uploadSection.classList.remove('hidden');
        }
    });

    function displayResult(data) {
        // data.disease, data.confidence
        const isHealthy = data.disease.toLowerCase() === 'healthy';
        
        diseaseNameEl.textContent = data.disease;
        
        // Setup Badge
        healthBadgeEl.textContent = isHealthy ? 'Healthy Plant' : 'Condition Detected';
        healthBadgeEl.className = 'badge ' + (isHealthy ? 'healthy' : 'diseased');
        
        // Adjust coloring based on condition
        diseaseNameEl.style.color = isHealthy ? 'var(--primary)' : 'var(--error)';
        confidenceTextEl.style.color = isHealthy ? 'var(--primary)' : 'var(--error)';
        confidenceFillEl.style.background = isHealthy ? 'var(--primary)' : 'var(--error)';

        // Animate Confidence Bar
        const percentage = Math.round(data.confidence * 100);
        
        // Small delay to allow CSS transition to catch up
        setTimeout(() => {
            confidenceTextEl.textContent = `${percentage}%`;
            confidenceFillEl.style.width = `${percentage}%`;
        }, 100);
    }
});
