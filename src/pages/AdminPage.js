import { supabase } from '../main.js'

export class AdminPage {
    constructor(supabase) {
        this.supabase = supabase
        this.isAdmin = false
        this.products = []
        this.orders = []
        this.analytics = {}
        this.showLoginForm = true // Default to showing login form
        this.isLoading = true
    }
    
    async init() {
        console.log('AdminPage - Initializing...')
        await this.checkAdminAccess()
        console.log('AdminPage - After checkAdminAccess: isAdmin =', this.isAdmin, 'showLoginForm =', this.showLoginForm)
        
        if (this.isAdmin) {
            console.log('AdminPage - Loading data for admin user...')
            await this.loadData()
            this.isLoading = false
            this.rerender()
        }
        this.setupEventListeners()
    }
    
    async checkAdminAccess() {
        try {
            const { data: { user } } = await this.supabase.auth.getUser()
            console.log('AdminPage - Current user:', user?.email)
            
            if (!user) {
                console.log('AdminPage - No user found')
                this.isAdmin = false
                this.showLoginForm = true
                return
            }
            
            const { data: profile, error } = await this.supabase
                .from('profiles')
                .select('is_admin')
                .eq('id', user.id)
                .single()
            
            console.log('AdminPage - Profile data:', profile)
            console.log('AdminPage - Profile error:', error)
            
            this.isAdmin = profile?.is_admin || false
            this.showLoginForm = !this.isAdmin // Show login form if NOT admin
            console.log('AdminPage - Admin status set to:', this.isAdmin)
            
        } catch (error) {
            console.error('AdminPage - Error checking admin access:', error)
            this.isAdmin = false
            this.showLoginForm = true
        }
    }
    
    async loadData() {
        await Promise.all([
            this.loadProducts(),
            this.loadOrders()
        ])
        await this.calculateAnalytics()
    }
    
    async loadProducts() {
        try {
            const { data, error } = await this.supabase
                .from('products')
                .select('*')
                .order('created_at', { ascending: false })
            
            if (error) throw error
            this.products = data || []
        } catch (error) {
            console.error('Error loading products:', error)
            this.products = []
        }
    }
    
    async loadOrders() {
        try {
            const { data, error } = await this.supabase
                .from('orders')
                .select(`
                    *,
                    order_items (
                        *,
                        products (name, arch_type)
                    )
                `)
                .order('created_at', { ascending: false })
            
            if (error) throw error
            this.orders = data || []
        } catch (error) {
            console.error('Error loading orders:', error)
            this.orders = []
        }
    }
    
    async calculateAnalytics() {
        try {
            const totalSales = this.orders.reduce((sum, order) => sum + parseFloat(order.total_amount), 0)
            const totalOrders = this.orders.length
            const totalProducts = this.products.length
            
            // Calculate top arch type
            const archTypeCounts = {}
            this.orders.forEach(order => {
                order.order_items?.forEach(item => {
                    const archType = item.products?.arch_type
                    if (archType) {
                        archTypeCounts[archType] = (archTypeCounts[archType] || 0) + item.quantity
                    }
                })
            })
            
            const topArchType = Object.keys(archTypeCounts).reduce((a, b) => 
                archTypeCounts[a] > archTypeCounts[b] ? a : b, 'flat')
            
            // Aggregate monthly sales
            const monthlySales = this.orders.reduce((acc, order) => {
                const month = new Date(order.created_at).toLocaleString('default', { month: 'long', year: 'numeric' });
                acc[month] = (acc[month] || 0) + parseFloat(order.total_amount);
                return acc;
            }, {});

            this.analytics = {
                totalSales,
                totalOrders,
                totalProducts,
                topArchType,
                archTypeCounts,
                monthlySales
            }
        } catch (error) {
            console.error('Error calculating analytics:', error)
            this.analytics = {
                totalSales: 0,
                totalOrders: 0,
                totalProducts: 0,
                topArchType: 'flat',
                archTypeCounts: {},
                monthlySales: {}
            }
        }
    }
    
    async updateProductStatus(productId, status) {
        try {
            const { error } = await this.supabase
                .from('products')
                .update({ in_stock: status })
                .eq('id', productId)
            
            if (error) throw error
            
            // Reload products
            await this.loadProducts()
            this.rerenderProductsList()
        } catch (error) {
            console.error('Error updating product status:', error)
            alert('Failed to update product status')
        }
    }
    
    async updateOrderStatus(orderId, status) {
        try {
            const { error } = await this.supabase
                .from('orders')
                .update({ status })
                .eq('id', orderId)
            
            if (error) throw error
            
            // Reload orders
            await this.loadOrders()
            this.renderOrdersTable()
        } catch (error) {
            console.error('Error updating order status:', error)
            alert('Failed to update order status')
        }
    }
    
    render() {
        if (!this.isAdmin) {
            if (this.showLoginForm) {
                return `
                    <div class="max-w-md mx-auto">
                        <div class="bg-white rounded-lg shadow-sm p-8 text-center">
                            <h1 class="text-2xl font-bold text-gray-800 mb-2">Admin Login</h1>
                            <form id="admin-login-form">
                                <div class="mb-4">
                                    <label for="admin-email" class="block text-sm font-medium text-gray-700">Email</label>
                                    <input type="email" id="admin-email" class="block w-full p-2 pl-10 text-sm text-gray-700 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent" placeholder="your@email.com">
                                </div>
                                <div class="mb-4">
                                    <label for="admin-password" class="block text-sm font-medium text-gray-700">Password</label>
                                    <input type="password" id="admin-password" class="block w-full p-2 pl-10 text-sm text-gray-700 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent" placeholder="password">
                                </div>
                                <button id="admin-login-btn" class="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                                    Login
                                </button>
                                <div id="admin-login-error" class="text-red-600 text-sm mt-2 hidden"></div>
                            </form>
                        </div>
                    </div>
                `
            } else {
                return `
                    <div class="max-w-md mx-auto">
                        <div class="bg-white rounded-lg shadow-sm p-8 text-center">
                            <i class="fas fa-shield-alt text-red-600 text-4xl mb-4"></i>
                            <h1 class="text-2xl font-bold text-gray-800 mb-2">Access Denied</h1>
                            <p class="text-gray-600 mb-6">You don't have admin privileges to access this page.</p>
                            <button id="back-to-home" class="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                                ← Back to Home
                            </button>
                        </div>
                    </div>
                `
            }
        }

        if (this.isLoading) {
            return this.renderLoadingSpinner();
        }
        
        return this.renderAdminDashboard()
    }
    
    renderAdminDashboard() {
        return `
            <div class="max-w-7xl mx-auto">
                <div class="flex justify-between items-center mb-8">
                    <h1 class="text-3xl font-bold text-gray-800">Admin Dashboard</h1>
                </div>

                <!-- Analytics Cards -->
                <div class="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <div class="bg-white rounded-lg shadow-sm p-6">
                        <div class="flex items-center justify-between">
                            <div>
                                <p class="text-sm text-gray-600">Total Sales</p>
                                <p id="total-sales" class="text-2xl font-bold text-gray-800">₹${(this.analytics.totalSales || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                            </div>
                            <div class="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                                <i class="fas fa-rupee-sign text-green-600 text-xl"></i>
                            </div>
                        </div>
                    </div>
                    
                    <div class="bg-white rounded-lg shadow-sm p-6">
                        <div class="flex items-center justify-between">
                            <div>
                                <p class="text-sm text-gray-600">Total Orders</p>
                                <p id="total-orders" class="text-2xl font-bold text-gray-800">${this.analytics.totalOrders || 0}</p>
                            </div>
                            <div class="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                                <i class="fas fa-shopping-cart text-blue-600 text-xl"></i>
                            </div>
                        </div>
                    </div>
                    
                    <div class="bg-white rounded-lg shadow-sm p-6">
                        <div class="flex items-center justify-between">
                            <div>
                                <p class="text-sm text-gray-600">Active Products</p>
                                <p id="active-products" class="text-2xl font-bold text-gray-800">${this.analytics.totalProducts || 0}</p>
                            </div>
                            <div class="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                                <i class="fas fa-box text-purple-600 text-xl"></i>
                            </div>
                        </div>
                    </div>
                    
                    <div class="bg-white rounded-lg shadow-sm p-6">
                        <div class="flex items-center justify-between">
                            <div>
                                <p class="text-sm text-gray-600">Top Foot Type</p>
                                <p id="top-foot-type" class="text-2xl font-bold text-gray-800">${(this.analytics.topArchType || 'flat').charAt(0).toUpperCase() + (this.analytics.topArchType || 'flat').slice(1)}</p>
                            </div>
                            <div class="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                                <i class="fas fa-chart-bar text-orange-600 text-xl"></i>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Navigation Tabs -->
                <div class="bg-white rounded-lg shadow-sm mb-8">
                    <div class="border-b border-gray-200">
                        <nav class="flex space-x-8 px-6">
                            <button class="admin-tab py-4 px-2 border-b-2 font-medium text-sm active" data-tab="products">
                                Products
                            </button>
                            <button class="admin-tab py-4 px-2 border-b-2 font-medium text-sm" data-tab="orders">
                                Orders
                            </button>
                            <button class="admin-tab py-4 px-2 border-b-2 font-medium text-sm" data-tab="analytics">
                                Analytics
                            </button>
                        </nav>
                    </div>
                    
                    <!-- Tab Content -->
                    <div class="p-6">
                        <!-- Products Tab -->
                        <div id="products-tab" class="tab-content">
                            <div class="flex justify-between items-center mb-6">
                                <h2 class="text-xl font-bold text-gray-800">Product Management</h2>
                                <button id="add-product-btn" class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                                    <i class="fas fa-plus mr-2"></i>
                                    Add Product
                                </button>
                            </div>
                            
                            <div id="products-list" class="space-y-4">
                                ${this.products.map(product => `
                                    <div class="border rounded-lg p-4 flex items-center justify-between">
                                        <div class="flex-1">
                                            <h4 class="font-semibold text-gray-800">${product.name}</h4>
                                            <p class="text-sm text-gray-600">${product.arch_type} Arch • ₹${product.price.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                                            <p class="text-sm text-gray-500">Stock: ${product.in_stock} units</p>
                                        </div>
                                        <div class="flex items-center space-x-2">
                                            <span class="px-2 py-1 text-xs rounded-full ${product.in_stock ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}">
                                                ${product.in_stock ? 'In Stock' : 'Out of Stock'}
                                            </span>
                                            <button class="edit-product-btn text-blue-600 hover:text-blue-800 text-sm" data-id="${product.id}">
                                                Edit
                                            </button>
                                            <button class="toggle-status-btn text-red-600 hover:text-red-800 text-sm" data-id="${product.id}">
                                                ${product.in_stock ? 'Deactivate' : 'Activate'}
                                            </button>
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                        
                        <!-- Orders Tab -->
                        <div id="orders-tab" class="tab-content hidden">
                            <div class="flex justify-between items-center mb-6">
                                <h2 class="text-xl font-bold text-gray-800">Order Management</h2>
                                <div class="flex space-x-2">
                                    <select id="order-status-filter" class="px-3 py-2 border border-gray-300 rounded-lg">
                                        <option value="">All Orders</option>
                                        <option value="confirmed">Confirmed</option>
                                        <option value="processing">Processing</option>
                                        <option value="shipped">Shipped</option>
                                        <option value="delivered">Delivered</option>
                                    </select>
                                    <button id="refresh-orders" class="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors">
                                        <i class="fas fa-sync-alt"></i>
                                    </button>
                                </div>
                            </div>
                            
                            <div id="orders-list" class="space-y-4">
                                ${this.orders.map(order => `
                                    <div class="border rounded-lg p-4">
                                        <div class="flex justify-between items-start mb-3">
                                            <div>
                                                <h4 class="font-semibold text-gray-800">Order #${order.id}</h4>
                                                <p class="text-sm text-gray-600">${order.customer_name}</p>
                                                <p class="text-sm text-gray-500">${new Date(order.created_at).toLocaleDateString()}</p>
                                            </div>
                                            <div class="text-right">
                                                <p class="font-semibold text-gray-800">₹${parseFloat(order.total_amount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                                                <span class="text-xs px-2 py-1 rounded-full ${this.getStatusBadgeClass(order.status)}">
                                                    ${this.formatStatus(order.status)}
                                                </span>
                                            </div>
                                        </div>
                                        <div class="flex justify-between items-center">
                                            <p class="text-sm text-gray-600">${order.city}, ${order.state}</p>
                                            <button class="view-order-btn text-blue-600 hover:text-blue-800 text-sm" data-id="${order.id}">
                                                View Details
                                            </button>
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                        
                        <!-- Analytics Tab -->
                        <div id="analytics-tab" class="tab-content hidden">
                            <h2 class="text-xl font-bold text-gray-800 mb-6">Sales Analytics</h2>
                            
                            <div class="grid md:grid-cols-2 gap-8">
                                <!-- Foot Type Sales Chart -->
                                <div class="bg-gray-50 rounded-lg p-6">
                                    <h3 class="text-lg font-semibold text-gray-800 mb-4">Sales by Foot Type</h3>
                                    <div id="foot-type-chart" class="space-y-3">
                                        ${Object.keys(this.analytics.archTypeCounts).map(archType => `
                                            <div class="flex items-center justify-between">
                                                <span class="text-sm text-gray-600">${archType.charAt(0).toUpperCase() + archType.slice(1)} Arch</span>
                                                <div class="flex items-center space-x-2">
                                                    <div class="w-24 bg-gray-200 rounded-full h-2">
                                                        <div class="bg-blue-600 h-2 rounded-full" style="width: ${this.analytics.archTypeCounts[archType] / Object.values(this.analytics.archTypeCounts).reduce((a, b) => a + b, 0) * 100}%"></div>
                                                    </div>
                                                    <span class="text-sm font-semibold">${this.analytics.archTypeCounts[archType]}</span>
                                                </div>
                                            </div>
                                        `).join('')}
                                    </div>
                                </div>
                                
                                <!-- Monthly Sales -->
                                <div class="bg-gray-50 rounded-lg p-6">
                                    <h3 class="text-lg font-semibold text-gray-800 mb-4">Monthly Sales Trend</h3>
                                    <div id="monthly-sales-chart" class="space-y-3">
                                        ${Object.entries(this.analytics.monthlySales || {}).map(([month, sales]) => `
                                            <div class="flex items-center justify-between">
                                                <span class="text-sm text-gray-600">${month}</span>
                                                <span class="text-sm font-semibold">₹${sales.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                            </div>
                                        `).join('')}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `
    }
    
    setupEventListeners() {
        if (!this.isAdmin) {
            this.setupLoginListeners()
        } else {
            this.setupDashboardListeners()
        }
    }
    
    setupLoginListeners() {
        const loginForm = document.getElementById('admin-login-form')
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault()
                this.handleAdminLogin()
            })
        }
    }
    
    setupDashboardListeners() {
        // Tab switching
        document.querySelectorAll('.admin-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                this.switchTab(tab.dataset.tab)
            })
        })
        
        // Product management
        const addProductBtn = document.getElementById('add-product-btn')
        if (addProductBtn) {
            addProductBtn.addEventListener('click', () => {
                this.showAddProductModal()
            })
        }

        // Use event delegation for product and order buttons
        const mainContent = document.getElementById('main-content');
        mainContent.addEventListener('click', (e) => {
            if (e.target.matches('.edit-product-btn')) {
                this.editProduct(e.target.dataset.id);
            }
            if (e.target.matches('.toggle-status-btn')) {
                this.toggleProductStatus(e.target.dataset.id);
            }
            if (e.target.matches('.view-order-btn')) {
                this.viewOrderDetails(e.target.dataset.id);
            }
        });
        
        // Order management
        const orderFilter = document.getElementById('order-status-filter')
        const refreshOrders = document.getElementById('refresh-orders')
        
        if (orderFilter) {
            orderFilter.addEventListener('change', () => {
                this.filterOrders()
            })
        }
        
        if (refreshOrders) {
            refreshOrders.addEventListener('click', () => {
                this.loadOrders()
            })
        }
    }
    
    async handleAdminLogin() {
        const email = document.getElementById('admin-email').value
        const password = document.getElementById('admin-password').value
        const errorDiv = document.getElementById('admin-login-error')
        const loginBtn = document.getElementById('admin-login-btn')

        // Disable button and show spinner
        loginBtn.disabled = true;
        loginBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Logging in...';
        errorDiv.classList.add('hidden');
        
        try {
            const { error } = await this.supabase.auth.signInWithPassword({
                email,
                password
            })
            
            if (error) throw error
            
            // Check if user is admin after successful login
            await this.checkAdminAccess()
            
            if (this.isAdmin) {
                errorDiv.classList.add('hidden')
                // Re-render the page
                const mainContent = document.getElementById('main-content')
                mainContent.innerHTML = this.render()
                await this.init()
            } else {
                throw new Error('Access denied. Admin privileges required.')
            }
            
        } catch (error) {
            errorDiv.textContent = error.message || 'Invalid credentials or insufficient privileges'
            errorDiv.classList.remove('hidden')
            // Re-enable button on error
            loginBtn.disabled = false;
            loginBtn.innerHTML = 'Login';
        }
    }
    
    switchTab(tabName) {
        // Update tab buttons
        document.querySelectorAll('.admin-tab').forEach(tab => {
            tab.classList.remove('active', 'border-blue-500', 'text-blue-600')
            tab.classList.add('border-transparent', 'text-gray-500')
        })
        
        const activeTab = document.querySelector(`[data-tab="${tabName}"]`)
        activeTab.classList.add('active', 'border-blue-500', 'text-blue-600')
        activeTab.classList.remove('border-transparent', 'text-gray-500')
        
        // Update tab content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.add('hidden')
        })
        
        document.getElementById(`${tabName}-tab`).classList.remove('hidden')
        
        // Load data for the active tab
        if (tabName === 'orders') {
            this.loadOrders()
        } else if (tabName === 'analytics') {
            this.calculateAnalytics()
        }
    }
    
    async updateProductStatus(productId, status) {
        try {
            const { error } = await this.supabase
                .from('products')
                .update({ in_stock: status })
                .eq('id', productId)
            
            if (error) throw error
            
            // Reload products
            await this.loadProducts()
            this.rerenderProductsList()
        } catch (error) {
            console.error('Error updating product status:', error)
            alert('Failed to update product status')
        }
    }
    
    async updateOrderStatus(orderId, status) {
        try {
            const { error } = await this.supabase
                .from('orders')
                .update({ status })
                .eq('id', orderId)
            
            if (error) throw error
            
            // Reload orders
            await this.loadOrders()
            this.renderOrdersTable()
        } catch (error) {
            console.error('Error updating order status:', error)
            alert('Failed to update order status')
        }
    }
    
    getStatusBadgeClass(status) {
        const classMap = {
            confirmed: 'bg-blue-100 text-blue-800',
            processing: 'bg-yellow-100 text-yellow-800',
            shipped: 'bg-purple-100 text-purple-800',
            delivered: 'bg-green-100 text-green-800'
        }
        return classMap[status] || 'bg-gray-100 text-gray-800'
    }
    
    formatStatus(status) {
        const statusMap = {
            confirmed: 'Confirmed',
            processing: 'Processing',
            shipped: 'Shipped',
            delivered: 'Delivered'
        }
        return statusMap[status] || status
    }
    
    showAddProductModal(product = null) {
        const isEdit = product !== null;
        const modalTitle = isEdit ? 'Edit Product' : 'Add New Product';
        const buttonText = isEdit ? 'Save Changes' : 'Add Product';

        const modalHTML = `
            <div id="product-modal-overlay" class="fixed inset-0 bg-black bg-opacity-50 z-40"></div>
            <div id="product-modal" class="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg shadow-xl p-8 z-50 w-full max-w-md">
                <h2 class="text-2xl font-bold mb-6">${modalTitle}</h2>
                <form id="product-form">
                    <input type="hidden" id="product-id" value="${isEdit ? product.id : ''}">
                    <div class="mb-4">
                        <label for="product-name" class="block text-sm font-medium text-gray-700">Name</label>
                        <input type="text" id="product-name" value="${isEdit ? product.name : ''}" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm" required>
                    </div>
                    <div class="mb-4">
                        <label for="product-price" class="block text-sm font-medium text-gray-700">Price (in Rupees)</label>
                        <input type="number" id="product-price" value="${isEdit ? product.price : ''}" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm" required>
                    </div>
                    <div class="mb-4">
                        <label for="product-arch" class="block text-sm font-medium text-gray-700">Arch Type</label>
                        <select id="product-arch" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm">
                            <option value="flat" ${isEdit && product.arch_type === 'flat' ? 'selected' : ''}>Flat</option>
                            <option value="medium" ${isEdit && product.arch_type === 'medium' ? 'selected' : ''}>Medium</option>
                            <option value="high" ${isEdit && product.arch_type === 'high' ? 'selected' : ''}>High</option>
                        </select>
                    </div>
                     <div class="mb-4">
                        <label for="product-stock" class="block text-sm font-medium text-gray-700">Stock</label>
                        <input type="number" id="product-stock" value="${isEdit ? product.in_stock : '1'}" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm" required>
                    </div>
                    <div class="flex justify-end space-x-4 mt-8">
                        <button type="button" id="cancel-product-modal" class="px-4 py-2 bg-gray-200 rounded-lg">Cancel</button>
                        <button type="submit" class="px-4 py-2 bg-blue-600 text-white rounded-lg">${buttonText}</button>
                    </div>
                </form>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', modalHTML);

        document.getElementById('product-modal-overlay').addEventListener('click', () => this.closeProductModal());
        document.getElementById('cancel-product-modal').addEventListener('click', () => this.closeProductModal());
        document.getElementById('product-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleProductFormSubmit();
        });
    }

    closeProductModal() {
        document.getElementById('product-modal')?.remove();
        document.getElementById('product-modal-overlay')?.remove();
    }

    async handleProductFormSubmit() {
        const id = document.getElementById('product-id').value;
        const name = document.getElementById('product-name').value;
        const price = parseFloat(document.getElementById('product-price').value); 
        const arch_type = document.getElementById('product-arch').value;
        const in_stock = parseInt(document.getElementById('product-stock').value);

        const productData = { name, price, arch_type, in_stock };

        try {
            let error;
            if (id) {
                // Update
                const { error: updateError } = await this.supabase.from('products').update(productData).eq('id', id);
                error = updateError;
            } else {
                // Insert
                const { error: insertError } = await this.supabase.from('products').insert(productData);
                error = insertError;
            }

            if (error) throw error;

            this.closeProductModal();
            await this.loadProducts();
            this.rerenderProductsList();
        } catch (err) {
            console.error('Error saving product:', err);
            alert('Failed to save product. Check console for details.');
        }
    }

    rerender() {
        const mainContent = document.getElementById('main-content');
        if (mainContent) {
            mainContent.innerHTML = this.render();
            this.setupDashboardListeners();
        }
    }

    rerenderProductsList() {
        const productsListContainer = document.getElementById('products-list');
        if (productsListContainer) {
            productsListContainer.innerHTML = this.products.map(product => `
                <div class="border rounded-lg p-4 flex items-center justify-between">
                    <div class="flex-1">
                        <h4 class="font-semibold text-gray-800">${product.name}</h4>
                        <p class="text-sm text-gray-600">${product.arch_type} Arch • ₹${product.price.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                        <p class="text-sm text-gray-500">Stock: ${product.in_stock} units</p>
                    </div>
                    <div class="flex items-center space-x-2">
                        <span class="px-2 py-1 text-xs rounded-full ${product.in_stock ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}">
                            ${product.in_stock ? 'In Stock' : 'Out of Stock'}
                        </span>
                        <button class="edit-product-btn text-blue-600 hover:text-blue-800 text-sm" data-id="${product.id}">
                            Edit
                        </button>
                        <button class="toggle-status-btn text-red-600 hover:text-red-800 text-sm" data-id="${product.id}">
                            ${product.in_stock ? 'Deactivate' : 'Activate'}
                        </button>
                    </div>
                </div>
            `).join('');
        }
    }
    
    editProduct(productId) {
        const product = this.products.find(p => p.id == productId);
        if (product) {
            this.showAddProductModal(product);
        } else {
            console.error('Product not found for editing:', productId);
            alert('Could not find the product to edit.');
        }
    }

    async toggleProductStatus(productId) {
        const product = this.products.find(p => p.id == productId);
        if (product) {
            const newStatus = !product.in_stock;
            await this.updateProductStatus(productId, newStatus);
        } else {
            console.error('Product not found for status toggle:', productId);
            alert('Could not find the product to update.');
        }
    }
    
    viewOrderDetails(orderId) {
        const order = this.orders.find(o => o.id === orderId);
        if (!order) return;

        const modalHTML = `
            <div id="order-modal-overlay" class="fixed inset-0 bg-black bg-opacity-50 z-40"></div>
            <div id="order-modal" class="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg shadow-xl p-8 z-50 w-full max-w-lg">
                <h2 class="text-2xl font-bold mb-4">Order #${order.id}</h2>
                <p><strong>Customer:</strong> ${order.customer_name}</p>
                <p><strong>Date:</strong> ${new Date(order.created_at).toLocaleString()}</p>
                <p><strong>Total:</strong> ₹${parseFloat(order.total_amount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                <p><strong>Status:</strong> ${this.formatStatus(order.status)}</p>
                <h3 class="font-bold mt-4 mb-2">Items:</h3>
                <ul>
                    ${order.order_items.map(item => `<li>${item.quantity} x ${item.products.name} (${item.products.arch_type})</li>`).join('')}
                </ul>
                 <div class="flex justify-end mt-8">
                    <button type="button" id="close-order-modal" class="px-4 py-2 bg-gray-200 rounded-lg">Close</button>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', modalHTML);
        document.getElementById('order-modal-overlay').addEventListener('click', () => this.closeOrderModal());
        document.getElementById('close-order-modal').addEventListener('click', () => this.closeOrderModal());
    }

    closeOrderModal() {
        document.getElementById('order-modal')?.remove();
        document.getElementById('order-modal-overlay')?.remove();
    }
    
    filterOrders() {
        const filter = document.getElementById('order-status-filter').value;
    }
    
    renderLoadingSpinner() {
        return `
            <div class="flex justify-center items-center h-64">
                <div class="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-blue-500"></div>
            </div>
        `;
    }
}
