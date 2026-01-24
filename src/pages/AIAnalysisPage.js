import { supabase } from '../main.js'

export class AIAnalysisPage {
    constructor() {
        this.name = 'ai-analysis'
        this.analysisResult = null
        this.isAnalyzing = false
        this.uploadedFile = null
    }
    
    render() {
        return `
            <div class="max-w-4xl mx-auto">
                <div class="text-center mb-12">
                    <h1 class="text-4xl font-bold text-gray-800 mb-4">AI Foot Analysis</h1>
                    <p class="text-xl text-gray-600">Upload a photo or video of your foot to get personalized insole recommendations</p>
                </div>

                <!-- Upload Section -->
                <div class="bg-white rounded-lg shadow-sm p-8 mb-8">
                    <div class="text-center">
                        <div id="upload-area" class="border-2 border-dashed border-gray-300 rounded-lg p-12 hover:border-blue-400 transition-colors cursor-pointer">
                            <div id="upload-content">
                                <i class="fas fa-cloud-upload-alt text-gray-400 text-6xl mb-4"></i>
                                <h3 class="text-xl font-semibold text-gray-700 mb-2">Upload Foot Photo/Video</h3>
                                <p class="text-gray-500 mb-4">Drag and drop your file here or click to browse</p>
                                <p class="text-sm text-gray-400">Supports: JPG, PNG, MP4, MOV (Max 10MB)</p>
                            </div>
                            <input type="file" id="file-input" class="hidden" accept="image/*,video/*">
                        </div>
                        
                        <div id="file-preview" class="hidden mt-6">
                            <div class="relative inline-block">
                                <img id="preview-image" class="max-w-xs rounded-lg shadow-md" style="display: none;">
                                <video id="preview-video" class="max-w-xs rounded-lg shadow-md" controls style="display: none;"></video>
                                <button id="remove-file" class="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-8 h-8 flex items-center justify-center hover:bg-red-600">
                                    <i class="fas fa-times"></i>
                                </button>
                            </div>
                            <div class="mt-4">
                                <button id="analyze-btn" class="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors">
                                    <i class="fas fa-brain mr-2"></i>
                                    Analyze My Foot
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- How It Works -->
                <div class="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-8 mb-8">
                    <h2 class="text-2xl font-bold text-gray-800 mb-6 text-center">How AI Analysis Works</h2>
                    <div class="grid md:grid-cols-3 gap-6">
                        <div class="text-center">
                            <div class="w-16 h-16 mx-auto mb-4 bg-blue-100 rounded-full flex items-center justify-center">
                                <i class="fas fa-camera text-blue-600 text-2xl"></i>
                            </div>
                            <h3 class="font-semibold text-gray-800 mb-2">1. Capture</h3>
                            <p class="text-gray-600 text-sm">Take a clear photo of your foot from the side or bottom view</p>
                        </div>
                        <div class="text-center">
                            <div class="w-16 h-16 mx-auto mb-4 bg-purple-100 rounded-full flex items-center justify-center">
                                <i class="fas fa-brain text-purple-600 text-2xl"></i>
                            </div>
                            <h3 class="font-semibold text-gray-800 mb-2">2. Analyze</h3>
                            <p class="text-gray-600 text-sm">Our AI analyzes arch height, foot shape, and pressure points</p>
                        </div>
                        <div class="text-center">
                            <div class="w-16 h-16 mx-auto mb-4 bg-green-100 rounded-full flex items-center justify-center">
                                <i class="fas fa-bullseye text-green-600 text-2xl"></i>
                            </div>
                            <h3 class="font-semibold text-gray-800 mb-2">3. Recommend</h3>
                            <p class="text-gray-600 text-sm">Get personalized insole recommendations based on your foot type</p>
                        </div>
                    </div>
                </div>

                <!-- Analysis Results -->
                <div id="analysis-results" class="hidden">
                    <div class="bg-white rounded-lg shadow-sm p-8">
                        <h2 class="text-2xl font-bold text-gray-800 mb-6">Analysis Results</h2>
                        
                        <div class="grid md:grid-cols-2 gap-8">
                            <!-- Foot Analysis -->
                            <div>
                                <h3 class="text-lg font-semibold text-gray-800 mb-4">Your Foot Analysis</h3>
                                <div id="foot-analysis-content">
                                    <!-- Content will be populated by JavaScript -->
                                </div>
                            </div>
                            
                            <!-- Recommendations -->
                            <div>
                                <h3 class="text-lg font-semibold text-gray-800 mb-4">Recommended Products</h3>
                                <div id="recommendations-content">
                                    <!-- Content will be populated by JavaScript -->
                                </div>
                            </div>
                        </div>
                        
                        <div class="mt-8 text-center">
                            <button id="shop-recommendations" class="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors mr-4">
                                Shop Recommended Products
                            </button>
                            <button id="new-analysis" class="border border-gray-300 text-gray-700 px-8 py-3 rounded-lg hover:bg-gray-50 transition-colors">
                                Try New Analysis
                            </button>
                        </div>
                    </div>
                </div>

                <!-- Loading State -->
                <div id="analysis-loading" class="hidden">
                    <div class="bg-white rounded-lg shadow-sm p-8 text-center">
                        <div class="animate-spin w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
                        <h3 class="text-lg font-semibold text-gray-800 mb-2">Analyzing Your Foot...</h3>
                        <p class="text-gray-600">Our AI is processing your image. This may take a few moments.</p>
                    </div>
                </div>

                <!-- Tips Section -->
                <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mt-8">
                    <h3 class="text-lg font-semibold text-yellow-800 mb-3">
                        <i class="fas fa-lightbulb mr-2"></i>
                        Tips for Best Results
                    </h3>
                    <ul class="text-yellow-700 text-sm space-y-1">
                        <li>• Take photos in good lighting conditions</li>
                        <li>• Ensure your foot is clean and clearly visible</li>
                        <li>• Capture side view for arch analysis</li>
                        <li>• Include your entire foot in the frame</li>
                        <li>• Avoid shadows or reflections</li>
                    </ul>
                </div>
            </div>
        `
    }
    
    async init() {
        this.setupEventListeners()
    }
    
    async saveAnalysisResult(imageUrl, recommendedArchType, confidence) {
        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) {
                console.warn('User not authenticated, skipping analysis save')
                return
            }
            
            const { data, error } = await supabase
                .from('foot_analyses')
                .insert({
                    user_id: user.id,
                    image_url: imageUrl,
                    recommended_arch_type: recommendedArchType,
                    confidence: confidence
                })
                .select()
                .single()
            
            if (error) throw error
            
            console.log('Analysis saved successfully:', data)
            return data
        } catch (error) {
            console.error('Error saving analysis:', error)
        }
    }
    
    async getUserAnalyses() {
        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) return []
            
            const { data, error } = await supabase
                .from('foot_analyses')
                .select('*')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false })
            
            if (error) throw error
            return data || []
        } catch (error) {
            console.error('Error loading user analyses:', error)
            return []
        }
    }
    
    setupEventListeners() {
        const uploadArea = document.getElementById('upload-area')
        const fileInput = document.getElementById('file-input')
        const analyzeBtn = document.getElementById('analyze-btn')
        const removeFileBtn = document.getElementById('remove-file')
        
        // Upload area click
        uploadArea.addEventListener('click', () => {
            fileInput.click()
        })
        
        // Drag and drop
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault()
            uploadArea.classList.add('border-blue-400', 'bg-blue-50')
        })
        
        uploadArea.addEventListener('dragleave', () => {
            uploadArea.classList.remove('border-blue-400', 'bg-blue-50')
        })
        
        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault()
            uploadArea.classList.remove('border-blue-400', 'bg-blue-50')
            
            const files = e.dataTransfer.files
            if (files.length > 0) {
                this.handleFileSelect(files[0])
            }
        })
        
        // File input change
        fileInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                this.handleFileSelect(e.target.files[0])
            }
        })
        
        // Analyze button
        if (analyzeBtn) {
            analyzeBtn.addEventListener('click', () => {
                this.analyzeFootImage()
            })
        }
        
        // Remove file button
        if (removeFileBtn) {
            removeFileBtn.addEventListener('click', () => {
                this.removeFile()
            })
        }
    }
    
    handleFileSelect(file) {
        // Validate file type and size
        const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'video/mp4', 'video/mov']
        const maxSize = 10 * 1024 * 1024 // 10MB
        
        if (!validTypes.includes(file.type)) {
            alert('Please upload a valid image (JPG, PNG) or video (MP4, MOV) file.')
            return
        }
        
        if (file.size > maxSize) {
            alert('File size must be less than 10MB.')
            return
        }
        
        this.uploadedFile = file
        this.showFilePreview(file)
    }
    
    showFilePreview(file) {
        const filePreview = document.getElementById('file-preview')
        const previewImage = document.getElementById('preview-image')
        const previewVideo = document.getElementById('preview-video')
        
        const reader = new FileReader()
        reader.onload = (e) => {
            if (file.type.startsWith('image/')) {
                previewImage.src = e.target.result
                previewImage.style.display = 'block'
                previewVideo.style.display = 'none'
            } else if (file.type.startsWith('video/')) {
                previewVideo.src = e.target.result
                previewVideo.style.display = 'block'
                previewImage.style.display = 'none'
            }
        }
        reader.readAsDataURL(file)
        
        filePreview.classList.remove('hidden')
        this.setupEventListeners() // Re-setup listeners for new elements
    }
    
    removeFile() {
        this.uploadedFile = null
        const filePreview = document.getElementById('file-preview')
        const previewImage = document.getElementById('preview-image')
        const previewVideo = document.getElementById('preview-video')
        
        filePreview.classList.add('hidden')
        previewImage.src = ''
        previewVideo.src = ''
        
        // Reset file input
        document.getElementById('file-input').value = ''
    }
    
    async analyzeFootImage() {
        if (!this.uploadedFile) return
        
        // Show loading state
        document.getElementById('analysis-loading').classList.remove('hidden')
        document.getElementById('analysis-results').classList.add('hidden')
        
        // Simulate AI analysis (in real app, you'd send to AI service)
        setTimeout(() => {
            this.simulateAIAnalysis()
        }, 3000)
    }
    
    async simulateAIAnalysis() {
        // Hide loading state
        document.getElementById('analysis-loading').classList.add('hidden')
        
        // Generate mock analysis results
        const footTypes = ['flat', 'medium', 'high']
        const randomType = footTypes[Math.floor(Math.random() * footTypes.length)]
        
        this.analysisResult = {
            footType: randomType,
            archHeight: randomType === 'flat' ? 'Low' : randomType === 'medium' ? 'Normal' : 'High',
            confidence: Math.floor(Math.random() * 15) + 85, // 85-99%
            recommendations: this.getRecommendationsForType(randomType)
        }
        
        // Save analysis result to Supabase
        const imageUrl = URL.createObjectURL(this.uploadedFile)
        await this.saveAnalysisResult(imageUrl, this.analysisResult.footType, this.analysisResult.confidence)
        
        this.displayAnalysisResults()
    }
    
    getRecommendationsForType(footType) {
        const recommendations = {
            flat: [
                { id: 'flat-comfort', name: 'ComfortFlat Pro', price: 2499 },
                { id: 'flat-sport', name: 'ActiveFlat Sport', price: 2999 }
            ],
            medium: [
                { id: 'medium-comfort', name: 'BalanceComfort', price: 2299 },
                { id: 'medium-active', name: 'ActiveBalance Pro', price: 2799 }
            ],
            high: [
                { id: 'high-support', name: 'ArchSupport Max', price: 2699 },
                { id: 'high-premium', name: 'PremiumArch Elite', price: 3299 }
            ]
        }
        
        return recommendations[footType] || recommendations.medium
    }
    
    displayAnalysisResults() {
        const analysisContent = document.getElementById('foot-analysis-content')
        const recommendationsContent = document.getElementById('recommendations-content')
        
        // Display foot analysis
        analysisContent.innerHTML = `
            <div class="space-y-4">
                <div class="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <span class="font-medium">Foot Type:</span>
                    <span class="px-3 py-1 rounded-full text-sm font-semibold ${this.getArchBadgeClass(this.analysisResult.footType)}">
                        ${this.analysisResult.archHeight} Arch
                    </span>
                </div>
                <div class="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <span class="font-medium">Confidence:</span>
                    <span class="text-green-600 font-semibold">${this.analysisResult.confidence}%</span>
                </div>
                <div class="p-4 bg-blue-50 rounded-lg">
                    <h4 class="font-semibold text-blue-800 mb-2">Analysis Summary</h4>
                    <p class="text-blue-700 text-sm">${this.getAnalysisSummary()}</p>
                </div>
            </div>
        `
        
        // Display recommendations
        recommendationsContent.innerHTML = `
            <div class="space-y-4">
                ${this.analysisResult.recommendations.map(product => `
                    <div class="border rounded-lg p-4 hover:shadow-md transition-shadow">
                        <h4 class="font-semibold text-gray-800">${product.name}</h4>
                        <p class="text-blue-600 font-semibold">₹${product.price.toLocaleString()}</p>
                        <button class="mt-2 w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition-colors text-sm" 
                                onclick="this.viewProduct('${product.id}')">
                            View Product
                        </button>
                    </div>
                `).join('')}
            </div>
        `
        
        // Show results
        document.getElementById('analysis-results').classList.remove('hidden')
        
        // Setup result buttons
        this.setupResultButtons()
    }
    
    getArchBadgeClass(footType) {
        switch (footType) {
            case 'flat':
                return 'bg-red-100 text-red-800'
            case 'medium':
                return 'bg-green-100 text-green-800'
            case 'high':
                return 'bg-blue-100 text-blue-800'
            default:
                return 'bg-gray-100 text-gray-800'
        }
    }
    
    getAnalysisSummary() {
        const summaries = {
            flat: 'Your foot shows characteristics of a flat arch. We recommend insoles with enhanced arch support and motion control features to improve stability and reduce overpronation.',
            medium: 'Your foot has a normal arch height with good natural biomechanics. We recommend balanced support insoles that enhance comfort without over-correcting your natural gait.',
            high: 'Your foot shows a high arch structure. We recommend insoles with extra cushioning and pressure relief to distribute weight more evenly and reduce pressure points.'
        }
        
        return summaries[this.analysisResult.footType] || summaries.medium
    }
    
    setupResultButtons() {
        const shopBtn = document.getElementById('shop-recommendations')
        const newAnalysisBtn = document.getElementById('new-analysis')
        
        if (shopBtn) {
            shopBtn.addEventListener('click', () => {
                // Navigate to shop page with filter
                document.querySelector('[data-page="shop"]').click()
                // TODO: Apply filter based on analysis result
            })
        }
        
        if (newAnalysisBtn) {
            newAnalysisBtn.addEventListener('click', () => {
                this.resetAnalysis()
            })
        }
    }
    
    resetAnalysis() {
        this.removeFile()
        document.getElementById('analysis-results').classList.add('hidden')
        document.getElementById('analysis-loading').classList.add('hidden')
        this.analysisResult = null
    }
    
    viewProduct(productId) {
        // Navigate to shop and highlight specific product
        document.querySelector('[data-page="shop"]').click()
    }
}
