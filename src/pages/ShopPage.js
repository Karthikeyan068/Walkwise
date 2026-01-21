import { supabase } from '../main.js'

export class ShopPage {
    constructor(cartManager, app) {
        this.cartManager = cartManager
        this.app = app
        this.products = []
        this.filteredProducts = []
        this.currentFilter = 'all'
    }
    
    async init() {
        await this.loadProducts()
        this.setupEventListeners()
    }
    
    async loadProducts() {
        // Load mock data first for immediate display
        this.loadMockProducts()
        
        // Try to load from database
        try {
            const { data, error } = await supabase
                .from('products')
                .select('*')
                .eq('in_stock', true)
                .order('created_at', { ascending: true })
            
            if (data && data.length > 0) {
                // Convert database products to match our format
                this.products = data.map(product => ({
                    id: product.id,
                    name: product.name,
                    arch: this.capitalizeArch(product.arch_type),
                    price: Math.round(product.price / 100*100), // Convert paise to rupees
                    originalPrice: Math.round(product.price / 100*100) + 500, // Add discount simulation
                    image: product.image_url || 'https://i.pinimg.com/1200x/66/3f/29/663f29bfa5ba0648ba7f0d1f69e01eff.jpg',
                    description: product.description,
                    features: this.getFeaturesByArch(product.arch_type),
                    rating: 4.5 + Math.random() * 0.4, // Random rating 4.5-4.9
                    reviews: Math.floor(Math.random() * 200) + 50
                }))
                this.filteredProducts = [...this.products]
                this.updateProductsDisplay()
            }
        } catch (error) {
            console.log('Using mock data for products:', error.message)
        }
    }
    
    capitalizeArch(archType) {
        return archType.charAt(0).toUpperCase() + archType.slice(1)
    }
    
    getFeaturesByArch(archType) {
        const features = {
            flat: ['Motion Control', 'Deep Heel Cup', 'Arch Support', 'Breathable Material'],
            medium: ['Balanced Support', 'All-Day Comfort', 'Versatile Use', 'Premium Foam'],
            high: ['Extra Cushioning', 'Pressure Relief', 'Heel Support', 'Flexible Design']
        }
        return features[archType] || ['Premium Quality', 'Comfortable', 'Durable', 'Supportive']
    }
    
    loadMockProducts() {
        this.products = [
            {
                id: 'flat-comfort',
                name: 'ComfortFlat Pro',
                arch: 'Flat',
                price: 2499,
                originalPrice: 3499,
                image: 'https://i.pinimg.com/1200x/66/3f/29/663f29bfa5ba0648ba7f0d1f69e01eff.jpg',
                description: 'Specially designed for flat feet with enhanced arch support and motion control.',
                features: ['Motion Control', 'Deep Heel Cup', 'Arch Support', 'Breathable Material'],
                rating: 4.8,
                reviews: 156
            },
            {
                id: 'flat-sport',
                name: 'ActiveFlat Sport',
                arch: 'Flat',
                price: 2999,
                originalPrice: 3999,
                image: 'https://i.pinimg.com/1200x/66/3f/29/663f29bfa5ba0648ba7f0d1f69e01eff.jpg',
                description: 'Athletic insoles for flat-footed individuals who lead an active lifestyle.',
                features: ['Sport Performance', 'Shock Absorption', 'Moisture Wicking', 'Durable'],
                rating: 4.7,
                reviews: 89
            },
            {
                id: 'medium-comfort',
                name: 'BalanceComfort',
                arch: 'Medium',
                price: 2299,
                originalPrice: 2999,
                image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400&h=300&fit=crop',
                description: 'Perfect balance of comfort and support for normal arch feet.',
                features: ['Balanced Support', 'All-Day Comfort', 'Versatile Use', 'Premium Foam'],
                rating: 4.9,
                reviews: 234
            },
            {
                id: 'medium-active',
                name: 'ActiveBalance Pro',
                arch: 'Medium',
                price: 2799,
                originalPrice: 3499,
                image: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=400&h=300&fit=crop',
                description: 'Enhanced performance insoles for medium arch feet during sports and activities.',
                features: ['Performance Boost', 'Energy Return', 'Stability', 'Lightweight'],
                rating: 4.6,
                reviews: 178
            },
            {
                id: 'high-support',
                name: 'ArchSupport Max',
                arch: 'High',
                price: 2699,
                originalPrice: 3299,
                image: 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=300&fit=crop',
                description: 'Maximum cushioning and support for high arch feet to prevent pressure points.',
                features: ['Extra Cushioning', 'Pressure Relief', 'Heel Support', 'Flexible Design'],
                rating: 4.8,
                reviews: 145
            },
            {
                id: 'high-premium',
                name: 'PremiumArch Elite',
                arch: 'High',
                price: 3299,
                originalPrice: 4199,
                image: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=400&h=300&fit=crop',
                description: 'Premium insoles with advanced materials for high arch foot comfort.',
                features: ['Premium Materials', 'Custom Fit', 'Long Lasting', 'Medical Grade'],
                rating: 4.9,
                reviews: 92
            }
        ]
        this.filteredProducts = [...this.products]
    }

    render() {
        return `
            <div class="max-w-6xl mx-auto">
                <div class="text-center mb-12">
                    <h1 class="text-4xl font-bold text-gray-800 mb-4">Premium Insoles Collection</h1>
                    <p class="text-xl text-gray-600">Find the perfect insoles for your foot type</p>
                </div>

                <!-- Filter Tabs -->
                <div class="flex justify-center mb-8">
                    <div class="bg-white rounded-lg shadow-sm p-2 flex space-x-2">
                        <button class="filter-btn px-6 py-2 rounded-lg font-medium transition-colors ${this.currentFilter === 'all' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:text-blue-600'}" data-filter="all">
                            All Products
                        </button>
                        <button class="filter-btn px-6 py-2 rounded-lg font-medium transition-colors ${this.currentFilter === 'flat' ? 'bg-red-600 text-white' : 'text-gray-600 hover:text-red-600'}" data-filter="flat">
                            Flat Arch
                        </button>
                        <button class="filter-btn px-6 py-2 rounded-lg font-medium transition-colors ${this.currentFilter === 'medium' ? 'bg-green-600 text-white' : 'text-gray-600 hover:text-green-600'}" data-filter="medium">
                            Medium Arch
                        </button>
                        <button class="filter-btn px-6 py-2 rounded-lg font-medium transition-colors ${this.currentFilter === 'high' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:text-blue-600'}" data-filter="high">
                            High Arch
                        </button>
                    </div>
                </div>

                <!-- Products Grid -->
                <div id="products-grid" class="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                    ${this.renderProducts()}
                </div>

                <!-- Empty State -->
                <div id="empty-state" class="text-center py-16 ${this.filteredProducts.length > 0 ? 'hidden' : ''}">
                    <i class="fas fa-search text-gray-300 text-6xl mb-4"></i>
                    <h3 class="text-xl font-semibold text-gray-600 mb-2">No products found</h3>
                    <p class="text-gray-500">Try adjusting your filter selection</p>
                </div>
            </div>
        `
    }
    
    renderProducts() {
        return this.filteredProducts.map(product => `
            <div class="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow overflow-hidden">
                <div class="relative">
                    <img src="${product.image}" alt="${product.name}" class="w-full h-48 object-cover">
                    <div class="absolute top-4 left-4">
                        <span class="px-3 py-1 text-xs font-semibold rounded-full ${this.getArchBadgeClass(product.arch)}">
                            ${product.arch} Arch
                        </span>
                    </div>
                    ${product.originalPrice > product.price ? `
                        <div class="absolute top-4 right-4">
                            <span class="bg-red-500 text-white px-2 py-1 text-xs font-semibold rounded">
                                SAVE ₹${product.originalPrice - product.price}
                            </span>
                        </div>
                    ` : ''}
                </div>
                
                <div class="p-6">
                    <h3 class="text-xl font-bold text-gray-800 mb-2">${product.name}</h3>
                    <p class="text-gray-600 text-sm mb-4">${product.description}</p>
                    
                    <!-- Rating -->
                    <div class="flex items-center mb-4">
                        <div class="flex text-yellow-400">
                            ${this.renderStars(product.rating)}
                        </div>
                        <span class="text-sm text-gray-500 ml-2">${product.rating.toFixed(1)} (${product.reviews} reviews)</span>
                    </div>
                    
                    <!-- Features -->
                    <div class="mb-4">
                        <div class="flex flex-wrap gap-2">
                            ${product.features.map(feature => `
                                <span class="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">${feature}</span>
                            `).join('')}
                        </div>
                    </div>
                    
                    <!-- Price -->
                    <div class="flex items-center justify-between mb-4">
                        <div>
                            <span class="text-2xl font-bold text-blue-600">₹${product.price.toLocaleString()}</span>
                            ${product.originalPrice > product.price ? `
                                <span class="text-sm text-gray-500 line-through ml-2">₹${product.originalPrice.toLocaleString()}</span>
                            ` : ''}
                        </div>
                    </div>
                    
                    <!-- Add to Cart Button -->
                    <button class="add-to-cart-btn w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors" 
                            data-product-id="${product.id}">
                        <i class="fas fa-shopping-cart mr-2"></i>
                        Add to Cart
                    </button>
                </div>
            </div>
        `).join('')
    }
    
    renderStars(rating) {
        const fullStars = Math.floor(rating)
        const hasHalfStar = rating % 1 !== 0
        const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0)
        
        return [
            ...Array(fullStars).fill('<i class="fas fa-star"></i>'),
            ...(hasHalfStar ? ['<i class="fas fa-star-half-alt"></i>'] : []),
            ...Array(emptyStars).fill('<i class="far fa-star"></i>')
        ].join('')
    }
    
    getArchBadgeClass(arch) {
        switch (arch.toLowerCase()) {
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
    
    setupEventListeners() {
        const mainContent = document.getElementById('main-content');
        if (!mainContent) return;

        mainContent.addEventListener('click', (e) => {
            const target = e.target.closest('button');
            if (!target) return;

            // Handle filter button clicks
            if (target.matches('.filter-btn')) {
                e.preventDefault();
                const filter = target.dataset.filter;
                this.applyFilter(filter);
                this.updateFilterButtons(target);
            }

            // Handle add to cart button clicks
            if (target.matches('.add-to-cart-btn')) {
                e.preventDefault();
                this.handleAddToCart(target);
            }
        });

        // Trigger animations
        document.querySelectorAll('[data-fade-in]').forEach(el => {
            el.classList.add('animate-fade-in-up');
        });
    }

    updateFilterButtons(activeBtn) {
        const filterBtns = document.querySelectorAll('.filter-btn');
        filterBtns.forEach(b => {
            b.classList.remove('bg-blue-600', 'bg-red-600', 'bg-green-600', 'text-white');
            b.classList.add('text-gray-600');
        });

        const filter = activeBtn.dataset.filter;
        if (filter === 'flat') {
            activeBtn.classList.add('bg-red-600', 'text-white');
        } else if (filter === 'medium') {
            activeBtn.classList.add('bg-green-600', 'text-white');
        } else { // 'all' or 'high'
            activeBtn.classList.add('bg-blue-600', 'text-white');
        }
        activeBtn.classList.remove('text-gray-600');
    }
    
    handleAddToCart(btn) {
        if (!this.app.user) {
            this.app.authModal.show();
            return;
        }

        const productId = btn.dataset.productId;
        const product = this.products.find(p => p.id == productId);
        
        if (product) {
            this.cartManager.addToCart(product);
            
            // Visual feedback
            const originalText = btn.innerHTML;
            btn.innerHTML = '<i class="fas fa-check mr-2"></i>Added!';
            btn.classList.add('bg-green-600');
            btn.classList.remove('bg-blue-600');
            
            setTimeout(() => {
                btn.innerHTML = originalText;
                btn.classList.remove('bg-green-600');
                btn.classList.add('bg-blue-600');
            }, 1500);
        }
    }
    
    applyFilter(filter) {
        this.currentFilter = filter
        
        if (filter === 'all') {
            this.filteredProducts = [...this.products]
        } else {
            this.filteredProducts = this.products.filter(product => 
                product.arch.toLowerCase() === filter
            )
        }
        
        this.updateProductsDisplay()
    }
    
    updateProductsDisplay() {
        const productsGrid = document.getElementById('products-grid')
        const emptyState = document.getElementById('empty-state')
        
        if (productsGrid) {
            productsGrid.innerHTML = this.renderProducts()
            
            if (this.filteredProducts.length === 0) {
                emptyState?.classList.remove('hidden')
            } else {
                emptyState?.classList.add('hidden')
            }

            // Trigger animations for new products
            document.querySelectorAll('[data-fade-in]').forEach(el => {
                el.classList.add('animate-fade-in-up');
            });
        }
    }
}
