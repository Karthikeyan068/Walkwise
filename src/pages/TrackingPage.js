import { supabase } from '../main.js'

export class TrackingPage {
    constructor(supabase) {
        this.name = 'tracking'
        this.supabase = supabase
        this.trackingData = null
        this.orders = []
        this.currentOrder = null
    }
    
    render() {
        return `
            <div class="max-w-4xl mx-auto">
                <div class="text-center mb-12">
                    <h1 class="text-4xl font-bold text-gray-800 mb-4">Track Your Order</h1>
                    <p class="text-xl text-gray-600">Enter your order ID to get real-time tracking information</p>
                </div>

                <!-- Order ID Input -->
                <div class="bg-white rounded-lg shadow-sm p-8 mb-8">
                    <div class="max-w-md mx-auto">
                        <label class="block text-sm font-medium text-gray-700 mb-2">Order ID</label>
                        <div class="flex space-x-4">
                            <input type="text" id="order-id-input" placeholder="Enter your order ID" 
                                   class="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                            <button id="track-btn" class="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors">
                                <i class="fas fa-search mr-2"></i>
                                Track
                            </button>
                        </div>
                        <p class="text-sm text-gray-500 mt-2">Order ID can be found in your confirmation email</p>
                    </div>
                </div>

                <!-- Tracking Results -->
                <div id="tracking-results" class="hidden">
                    <div class="bg-white rounded-lg shadow-sm p-8 mb-8">
                        <div class="flex items-center justify-between mb-6">
                            <h2 class="text-2xl font-bold text-gray-800">Order Status</h2>
                            <span id="order-status-badge" class="px-4 py-2 rounded-full text-sm font-semibold"></span>
                        </div>
                        
                        <!-- Order Details -->
                        <div id="order-details" class="grid md:grid-cols-2 gap-8 mb-8">
                            <!-- Order Info -->
                            <div>
                                <h3 class="text-lg font-semibold text-gray-800 mb-4">Order Information</h3>
                                <div id="order-info-content" class="space-y-3">
                                    <!-- Content populated by JavaScript -->
                                </div>
                            </div>
                            
                            <!-- Shipping Info -->
                            <div>
                                <h3 class="text-lg font-semibold text-gray-800 mb-4">Shipping Information</h3>
                                <div id="shipping-info-content" class="space-y-3">
                                    <!-- Content populated by JavaScript -->
                                </div>
                            </div>
                        </div>
                        
                        <!-- Tracking Timeline -->
                        <div>
                            <h3 class="text-lg font-semibold text-gray-800 mb-6">Tracking Timeline</h3>
                            <div id="tracking-timeline" class="space-y-4">
                                <!-- Timeline populated by JavaScript -->
                            </div>
                        </div>
                        
                        <!-- Live Tracking Map (Placeholder) -->
                        <div class="mt-8">
                            <h3 class="text-lg font-semibold text-gray-800 mb-4">Live Tracking</h3>
                            <div class="bg-gray-100 rounded-lg h-64 flex items-center justify-center">
                                <div class="text-center">
                                    <i class="fas fa-map-marker-alt text-gray-400 text-4xl mb-4"></i>
                                    <p class="text-gray-600">Live tracking map will appear here</p>
                                    <p class="text-sm text-gray-500">Powered by BlueDart API</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Error State -->
                <div id="tracking-error" class="hidden">
                    <div class="bg-red-50 border border-red-200 rounded-lg p-8 text-center">
                        <i class="fas fa-exclamation-triangle text-red-500 text-4xl mb-4"></i>
                        <h3 class="text-xl font-semibold text-red-800 mb-2">Order Not Found</h3>
                        <p class="text-red-700 mb-4">We couldn't find an order with that ID. Please check and try again.</p>
                        <button id="try-again-btn" class="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition-colors">
                            Try Again
                        </button>
                    </div>
                </div>

                <!-- Loading State -->
                <div id="tracking-loading" class="hidden">
                    <div class="bg-white rounded-lg shadow-sm p-8 text-center">
                        <div class="animate-spin w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
                        <h3 class="text-lg font-semibold text-gray-800 mb-2">Fetching Order Details...</h3>
                        <p class="text-gray-600">Please wait while we retrieve your order information</p>
                    </div>
                </div>

                <!-- Recent Orders (for logged-in users) -->
                <div id="recent-orders" class="bg-white rounded-lg shadow-sm p-8">
                    <h2 class="text-2xl font-bold text-gray-800 mb-6">Your Recent Orders</h2>
                    <div id="recent-orders-content">
                        <!-- Content populated by JavaScript -->
                    </div>
                </div>
            </div>
        `
    }
    
    async init() {
        await this.loadUserOrders()
        this.setupEventListeners()
    }
    
    async loadUserOrders() {
        try {
            const { data: { user } } = await this.supabase.auth.getUser()
            if (!user) {
                this.orders = []
                return
            }
            
            const { data, error } = await this.supabase
                .from('orders')
                .select(`
                    *,
                    order_items (
                        *,
                        products (name, arch_type)
                    )
                `)
                .eq('user_id', user.id)
                .order('created_at', { ascending: false })
            
            if (error) throw error
            
            this.orders = data || []
        } catch (error) {
            console.error('Error loading orders:', error)
            this.orders = []
        }
    }
    
    setupEventListeners() {
        const trackBtn = document.getElementById('track-btn')
        const orderInput = document.getElementById('order-id-input')
        const tryAgainBtn = document.getElementById('try-again-btn')
        
        trackBtn.addEventListener('click', () => {
            this.trackOrder()
        })
        
        orderInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.trackOrder()
            }
        })
        
        if (tryAgainBtn) {
            tryAgainBtn.addEventListener('click', () => {
                this.resetTracking()
            })
        }
    }
    
    async trackOrder() {
        const orderId = document.getElementById('order-id-input').value.trim()
        
        if (!orderId) {
            alert('Please enter an order ID')
            return
        }
        
        // Show loading state
        this.showLoadingState()
        
        try {
            // Fetch order from Supabase
            const { data, error } = await this.supabase
                .from('orders')
                .select(`
                    *,
                    order_items (
                        *,
                        products (name, arch_type, image_url)
                    )
                `)
                .eq('id', orderId)
                .single()
            
            if (error || !data) {
                this.showErrorState()
                return
            }
            
            this.currentOrder = data
            this.renderOrderDetails()
            
        } catch (error) {
            console.error('Tracking error:', error)
            this.showErrorState()
        }
    }
    
    showLoadingState() {
        document.getElementById('tracking-loading').classList.remove('hidden')
        document.getElementById('tracking-results').classList.add('hidden')
        document.getElementById('tracking-error').classList.add('hidden')
    }
    
    showErrorState() {
        document.getElementById('tracking-loading').classList.add('hidden')
        document.getElementById('tracking-results').classList.add('hidden')
        document.getElementById('tracking-error').classList.remove('hidden')
    }
    
    renderOrderDetails() {
        document.getElementById('tracking-loading').classList.add('hidden')
        document.getElementById('tracking-error').classList.add('hidden')
        document.getElementById('tracking-results').classList.remove('hidden')
        
        const { order, order_items } = this.currentOrder
        
        // Update status badge
        const statusBadge = document.getElementById('order-status-badge')
        statusBadge.textContent = this.formatStatus(order.status)
        statusBadge.className = `px-4 py-2 rounded-full text-sm font-semibold ${this.getStatusBadgeClass(order.status)}`
        
        // Update order info
        const orderInfoContent = document.getElementById('order-info-content')
        orderInfoContent.innerHTML = `
            <div class="flex justify-between">
                <span class="text-gray-600">Order ID:</span>
                <span class="font-semibold">${order.id}</span>
            </div>
            <div class="flex justify-between">
                <span class="text-gray-600">Order Date:</span>
                <span class="font-semibold">${new Date(order.created_at).toLocaleDateString()}</span>
            </div>
            <div class="flex justify-between">
                <span class="text-gray-600">Total Amount:</span>
                <span class="font-semibold">₹${order.totalAmount.toLocaleString()}</span>
            </div>
            <div class="flex justify-between">
                <span class="text-gray-600">Payment Status:</span>
                <span class="font-semibold ${order.payment_status === 'completed' ? 'text-green-600' : 'text-yellow-600'}">
                    ${order.payment_status === 'completed' ? 'Paid' : 'Pending'}
                </span>
            </div>
        `
        
        // Update shipping info
        const shippingInfoContent = document.getElementById('shipping-info-content')
        shippingInfoContent.innerHTML = `
            <div class="flex justify-between">
                <span class="text-gray-600">Tracking Number:</span>
                <span class="font-semibold">${order.tracking_number}</span>
            </div>
            <div class="flex justify-between">
                <span class="text-gray-600">Estimated Delivery:</span>
                <span class="font-semibold">${new Date(order.estimated_delivery).toLocaleDateString()}</span>
            </div>
            <div class="text-gray-600">Shipping Address:</div>
            <div class="font-semibold text-sm">
                ${order.shipping_address}<br>
                ${order.shipping_city}, ${order.shipping_state} ${order.shipping_pincode}
            </div>
        `
        
        // Update timeline
        const timelineContainer = document.getElementById('tracking-timeline')
        timelineContainer.innerHTML = order_items.map((item, index) => `
            <div class="flex items-start space-x-4">
                <div class="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                    index === order_items.length - 1 ? 'bg-blue-600' : 'bg-green-600'
                }">
                    <i class="fas fa-check text-white text-sm"></i>
                </div>
                <div class="flex-1 pb-8">
                    <div class="flex items-center justify-between">
                        <h4 class="font-semibold text-gray-800">${item.product.name}</h4>
                        <span class="text-sm text-gray-500">${new Date(item.created_at).toLocaleString()}</span>
                    </div>
                    <p class="text-gray-600 text-sm">${item.product.arch_type}</p>
                    <p class="text-gray-500 text-xs">${item.product.image_url}</p>
                </div>
            </div>
        `).join('')
    }
    
    formatStatus(status) {
        const statusMap = {
            confirmed: 'Order Confirmed',
            processing: 'Processing',
            shipped: 'Shipped',
            out_for_delivery: 'Out for Delivery',
            delivered: 'Delivered'
        }
        return statusMap[status] || status
    }
    
    getStatusBadgeClass(status) {
        const classMap = {
            confirmed: 'bg-blue-100 text-blue-800',
            processing: 'bg-yellow-100 text-yellow-800',
            shipped: 'bg-purple-100 text-purple-800',
            out_for_delivery: 'bg-orange-100 text-orange-800',
            delivered: 'bg-green-100 text-green-800'
        }
        return classMap[status] || 'bg-gray-100 text-gray-800'
    }
    
    async loadRecentOrders() {
        const { data: { user } } = await this.supabase.auth.getUser()
        const recentOrdersContent = document.getElementById('recent-orders-content')
        
        if (!user) {
            recentOrdersContent.innerHTML = `
                <div class="text-center py-8">
                    <i class="fas fa-sign-in-alt text-gray-300 text-4xl mb-4"></i>
                    <p class="text-gray-600">Please log in to view your recent orders</p>
                    <button id="login-prompt" class="mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                        Log In
                    </button>
                </div>
            `
            
            document.getElementById('login-prompt').addEventListener('click', () => {
                document.getElementById('auth-btn').click()
            })
            return
        }
        
        try {
            const { data: orders, error } = await this.supabase
                .from('orders')
                .select('*')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false })
                .limit(5)
            
            if (error) throw error
            
            if (orders.length === 0) {
                recentOrdersContent.innerHTML = `
                    <div class="text-center py-8">
                        <i class="fas fa-shopping-bag text-gray-300 text-4xl mb-4"></i>
                        <p class="text-gray-600">No orders found</p>
                        <button id="start-shopping" class="mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                            Start Shopping
                        </button>
                    </div>
                `
                
                document.getElementById('start-shopping').addEventListener('click', () => {
                    document.querySelector('[data-page="shop"]').click()
                })
            } else {
                recentOrdersContent.innerHTML = `
                    <div class="space-y-4">
                        ${orders.map(order => `
                            <div class="border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer" 
                                 onclick="this.trackSpecificOrder('${order.id}')">
                                <div class="flex justify-between items-start">
                                    <div>
                                        <h4 class="font-semibold text-gray-800">Order #${order.id}</h4>
                                        <p class="text-sm text-gray-600">${new Date(order.created_at).toLocaleDateString()}</p>
                                        <p class="text-sm text-gray-500">${order.items?.length || 0} items</p>
                                    </div>
                                    <div class="text-right">
                                        <p class="font-semibold text-gray-800">₹${order.totalAmount.toLocaleString()}</p>
                                        <span class="text-xs px-2 py-1 rounded-full ${this.getStatusBadgeClass(order.status)}">
                                            ${this.formatStatus(order.status)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                `
            }
        } catch (error) {
            console.error('Error loading recent orders:', error)
            recentOrdersContent.innerHTML = `
                <div class="text-center py-8">
                    <i class="fas fa-exclamation-triangle text-red-300 text-4xl mb-4"></i>
                    <p class="text-red-600">Error loading recent orders</p>
                </div>
            `
        }
    }
    
    trackSpecificOrder(orderId) {
        document.getElementById('order-id-input').value = orderId
        this.trackOrder()
    }
    
    resetTracking() {
        document.getElementById('tracking-error').classList.add('hidden')
        document.getElementById('order-id-input').value = ''
        document.getElementById('order-id-input').focus()
    }
}
