export class HomePage {
    constructor() {
        this.name = 'home'
    }
    
    render() {
        return `
            <div class="max-w-6xl mx-auto">
                <!-- Hero Section -->
                <section class="text-center py-16">
                    <h1 class="text-5xl font-bold text-gray-800 mb-6">Walk with Confidence</h1>
                    <p class="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
                        Premium insoles designed for your unique foot type. Experience comfort, support, and improved posture with WalkWise.
                    </p>
                    <button id="shop-now-btn" class="bg-blue-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-blue-700 transition-colors">
                        Shop Now
                    </button>
                </section>

                <!-- Foot Types Education Section -->
                <section class="py-16 bg-white rounded-lg shadow-sm mb-12">
                    <h2 class="text-3xl font-bold text-center text-gray-800 mb-12">Understanding Your Foot Type</h2>
                    
                    <div class="grid md:grid-cols-3 gap-8">
                        <!-- Flat Foot -->
                        <div class="text-center p-6">
                            <div class="w-32 h-32 mx-auto mb-6 bg-gradient-to-br from-red-100 to-red-200 rounded-full flex items-center justify-center">
                                <svg class="w-16 h-16 text-red-600" viewBox="0 0 100 100" fill="currentColor">
                                    <path d="M20 80 Q50 70 80 80 L80 85 Q50 75 20 85 Z"/>
                                </svg>
                            </div>
                            <h3 class="text-xl font-bold text-gray-800 mb-4">Flat Foot (Low Arch)</h3>
                            <p class="text-gray-600 mb-4">
                                Your foot has little to no arch, causing the entire sole to touch the ground. This can lead to overpronation and foot fatigue.
                            </p>
                            <div class="text-sm text-gray-500">
                                <p><strong>Common Issues:</strong></p>
                                <ul class="list-disc list-inside text-left">
                                    <li>Foot and ankle pain</li>
                                    <li>Shin splints</li>
                                    <li>Knee and hip problems</li>
                                    <li>Lower back pain</li>
                                </ul>
                            </div>
                        </div>

                        <!-- Medium Arch -->
                        <div class="text-center p-6">
                            <div class="w-32 h-32 mx-auto mb-6 bg-gradient-to-br from-green-100 to-green-200 rounded-full flex items-center justify-center">
                                <svg class="w-16 h-16 text-green-600" viewBox="0 0 100 100" fill="currentColor">
                                    <path d="M20 80 Q50 60 80 80 L80 85 Q50 65 20 85 Z"/>
                                </svg>
                            </div>
                            <h3 class="text-xl font-bold text-gray-800 mb-4">Normal Foot (Medium Arch)</h3>
                            <p class="text-gray-600 mb-4">
                                You have a normal arch height with good natural shock absorption and stability. This is the most biomechanically efficient foot type.
                            </p>
                            <div class="text-sm text-gray-500">
                                <p><strong>Characteristics:</strong></p>
                                <ul class="list-disc list-inside text-left">
                                    <li>Balanced weight distribution</li>
                                    <li>Good shock absorption</li>
                                    <li>Natural stability</li>
                                    <li>Less prone to injuries</li>
                                </ul>
                            </div>
                        </div>

                        <!-- High Arch -->
                        <div class="text-center p-6">
                            <div class="w-32 h-32 mx-auto mb-6 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center">
                                <svg class="w-16 h-16 text-blue-600" viewBox="0 0 100 100" fill="currentColor">
                                    <path d="M20 80 Q50 40 80 80 L80 85 Q50 45 20 85 Z"/>
                                </svg>
                            </div>
                            <h3 class="text-xl font-bold text-gray-800 mb-4">High Arch (Cavus Foot)</h3>
                            <p class="text-gray-600 mb-4">
                                Your foot has a very pronounced arch, which can cause supination and concentrate pressure on the heel and ball of foot.
                            </p>
                            <div class="text-sm text-gray-500">
                                <p><strong>Common Issues:</strong></p>
                                <ul class="list-disc list-inside text-left">
                                    <li>Heel and forefoot pain</li>
                                    <li>Ankle instability</li>
                                    <li>Calluses and corns</li>
                                    <li>Stress fractures</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </section>

                <!-- Features Section -->
                <section class="py-16">
                    <h2 class="text-3xl font-bold text-center text-gray-800 mb-12">Why Choose WalkWise?</h2>
                    
                    <div class="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                        <div class="text-center">
                            <div class="w-16 h-16 mx-auto mb-4 bg-blue-100 rounded-full flex items-center justify-center">
                                <i class="fas fa-user-md text-blue-600 text-2xl"></i>
                            </div>
                            <h3 class="font-semibold text-gray-800 mb-2">Podiatrist Approved</h3>
                            <p class="text-gray-600 text-sm">Designed with medical professionals for optimal foot health</p>
                        </div>
                        
                        <div class="text-center">
                            <div class="w-16 h-16 mx-auto mb-4 bg-green-100 rounded-full flex items-center justify-center">
                                <i class="fas fa-leaf text-green-600 text-2xl"></i>
                            </div>
                            <h3 class="font-semibold text-gray-800 mb-2">Premium Materials</h3>
                            <p class="text-gray-600 text-sm">High-quality, breathable materials for lasting comfort</p>
                        </div>
                        
                        <div class="text-center">
                            <div class="w-16 h-16 mx-auto mb-4 bg-purple-100 rounded-full flex items-center justify-center">
                                <i class="fas fa-robot text-purple-600 text-2xl"></i>
                            </div>
                            <h3 class="font-semibold text-gray-800 mb-2">AI Analysis</h3>
                            <p class="text-gray-600 text-sm">Get personalized recommendations with our AI foot scanner</p>
                        </div>
                        
                        <div class="text-center">
                            <div class="w-16 h-16 mx-auto mb-4 bg-orange-100 rounded-full flex items-center justify-center">
                                <i class="fas fa-shipping-fast text-orange-600 text-2xl"></i>
                            </div>
                            <h3 class="font-semibold text-gray-800 mb-2">Fast Delivery</h3>
                            <p class="text-gray-600 text-sm">Quick shipping with real-time tracking via BlueDart</p>
                        </div>
                    </div>
                </section>

                <!-- CTA Section -->
                <section class="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg p-12 text-center">
                    <h2 class="text-3xl font-bold mb-4">Ready to Transform Your Walk?</h2>
                    <p class="text-xl mb-8 opacity-90">Join thousands of satisfied customers who've improved their foot health with WalkWise</p>
                    <div class="space-x-4">
                        <button id="start-shopping-btn" class="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors">
                            Start Shopping
                        </button>
                        <button id="ai-analysis-btn" class="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors">
                            Try AI Analysis
                        </button>
                    </div>
                </section>
            </div>
        `
    }
    
    init() {
        const shopNowBtn = document.getElementById('shop-now-btn')
        const startShoppingBtn = document.getElementById('start-shopping-btn')
        const aiAnalysisBtn = document.getElementById('ai-analysis-btn')
        
        if (shopNowBtn) {
            shopNowBtn.addEventListener('click', () => {
                document.querySelector('[data-page="shop"]').click()
            })
        }
        
        if (startShoppingBtn) {
            startShoppingBtn.addEventListener('click', () => {
                document.querySelector('[data-page="shop"]').click()
            })
        }
        
        if (aiAnalysisBtn) {
            aiAnalysisBtn.addEventListener('click', () => {
                document.querySelector('[data-page="ai-analysis"]').click()
            })
        }
    }
}
