import { createClient } from '@supabase/supabase-js'
import { HomePage } from './pages/HomePage.js'
import { ShopPage } from './pages/ShopPage.js'
import { AIAnalysisPage } from './pages/AIAnalysisPage.js'
import { TrackingPage } from './pages/TrackingPage.js'
import { CheckoutPage } from './pages/CheckoutPage.js'
import { AdminPage } from './pages/AdminPage.js'
import { AuthModal } from './components/AuthModal.js'
import { CartManager } from './utils/CartManager.js'

// Initialize Supabase client
// Replace with your actual Supabase URL and anon key
const supabaseUrl = 'https://flxquxkuuasfhwswoxbi.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZseHF1eGt1dWFzZmh3c3dveGJpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY4MzE5NjgsImV4cCI6MjA3MjQwNzk2OH0.cs7-P8lRcrmydQcg1QjPX0DCrcd5g7Y_S7Opw43m29o'
const supabase = createClient(supabaseUrl, supabaseKey)

class WalkWiseApp {
    constructor() {
        this.currentPage = 'home'
        this.user = null
        this.cartManager = new CartManager()
        this.authModal = new AuthModal(supabase)
        this.isAdmin = false
        
        this.pages = {
            home: new HomePage(),
            shop: new ShopPage(this.cartManager, this),
            'ai-analysis': new AIAnalysisPage(),
            tracking: new TrackingPage(supabase),
            checkout: new CheckoutPage(supabase, this.cartManager),
            admin: new AdminPage(supabase)
        }
        
        this.init()
    }
    
    async init() {
        this.setupEventListeners()
        this.setupCartListeners()
        this.authModal.init() // Initialize the auth modal
        await this.checkAuthState()
        
        // Clean up URL parameters that Supabase might have added
        if (window.location.search || window.location.hash) {
            const cleanUrl = window.location.origin + window.location.pathname
            window.history.replaceState({}, document.title, cleanUrl)
        }
        
        console.log('WalkWise app initialized')
    }
    
    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault()
                const page = e.target.getAttribute('data-page')
                this.loadPage(page)
            })
        })
        
        // Auth button
        document.getElementById('auth-btn').addEventListener('click', () => {
            if (this.user) {
                this.logout()
            } else {
                this.authModal.show()
            }
        })
        
        // Admin button
        document.getElementById('admin-btn').addEventListener('click', () => {
            this.loadPage('admin')
        })
    }
    
    setupCartListeners() {
        const cartBtn = document.getElementById('cart-btn')
        const closeCart = document.getElementById('close-cart')
        const cartOverlay = document.getElementById('cart-overlay')
        const checkoutBtn = document.getElementById('checkout-btn')
        
        cartBtn.addEventListener('click', () => this.toggleCart())
        closeCart.addEventListener('click', () => this.closeCart())
        cartOverlay.addEventListener('click', () => this.closeCart())
        checkoutBtn.addEventListener('click', () => {
            this.closeCart()
            this.loadPage('checkout')
        })
        
        // Listen for cart updates
        this.cartManager.onUpdate(() => {
            this.updateCartUI()
        })
    }
    
    async checkAuthState() {
        const { data: { user } } = await supabase.auth.getUser()
        this.user = user
        if (this.user) {
            await this.checkIfAdmin()
        }
        this.updateAuthUI()
        
        // Load appropriate page based on user status
        if (this.user && this.isAdmin) {
            this.loadPage('admin')
        } else if (!this.user) {
            this.loadPage('home')
        }
        
        // Listen for auth changes
        supabase.auth.onAuthStateChange(async (event, session) => {
            console.log('Auth state changed:', event, session?.user?.email)
            this.user = session?.user || null
            
            if (this.user) {
                // Wait for admin check to complete before redirecting
                await this.checkIfAdmin()
                console.log('Admin status:', this.isAdmin)
                
                // Redirect based on admin status
                if (this.isAdmin) {
                    console.log('Redirecting admin to dashboard')
                    this.loadPage('admin')
                } else {
                    console.log('Regular user, staying on current page or going to shop')
                    // Don't redirect regular users, let them stay where they are
                }
            } else {
                this.isAdmin = false
                this.loadPage('home')
            }
            
            this.updateAuthUI()
        })
    }
    
    async checkIfAdmin() {
        if (!this.user) {
            this.isAdmin = false
            return
        }
        
        try {
            console.log('Checking admin status for user:', this.user.email)
            
            // First check if profile exists, if not create it
            let { data: profile, error } = await supabase
                .from('profiles')
                .select('is_admin')
                .eq('id', this.user.id)
                .single()
            
            if (error && error.code === 'PGRST116') {
                // Profile doesn't exist, create it
                console.log('Profile not found, creating profile for:', this.user.email)
                const isAdminEmail = this.user.email === 'karthikeyansubramanian.23csd@kongu.edu'
                
                const { data: newProfile, error: insertError } = await supabase
                    .from('profiles')
                    .insert({
                        id: this.user.id,
                        name: this.user.user_metadata?.full_name || 'User',
                        email: this.user.email,
                        is_admin: isAdminEmail
                    })
                    .select('is_admin')
                    .single()
                
                if (insertError) {
                    console.error('Error creating profile:', insertError)
                    this.isAdmin = false
                    return
                }
                
                profile = newProfile
            } else if (error) {
                console.error('Error fetching profile:', error)
                this.isAdmin = false
                return
            }
            
            this.isAdmin = profile?.is_admin || false
            console.log('Admin status determined:', this.isAdmin)
            
        } catch (error) {
            console.error('Error checking admin status:', error)
            this.isAdmin = false
        }
    }
    
    updateAuthUI() {
        const authBtn = document.getElementById('auth-btn')
        const navLinks = document.querySelector('.hidden.md\\:flex')
        const adminBtn = document.getElementById('admin-btn')
        const cartBtn = document.getElementById('cart-btn')
        
        if (this.user && this.isAdmin) {
            // Admin view - show only logout and admin dashboard label
            authBtn.textContent = 'Logout'
            authBtn.classList.remove('bg-blue-600', 'hover:bg-blue-700')
            authBtn.classList.add('bg-red-600', 'hover:bg-red-700')
            
            // Hide regular navigation
            navLinks.style.display = 'none'
            adminBtn.style.display = 'none'
            cartBtn.style.display = 'none'
            
            // Add admin dashboard label
            const brandDiv = document.querySelector('.flex.items-center.space-x-2')
            let adminLabel = document.getElementById('admin-label')
            if (!adminLabel) {
                adminLabel = document.createElement('span')
                adminLabel.id = 'admin-label'
                adminLabel.className = 'text-sm bg-red-100 text-red-800 px-2 py-1 rounded-full font-medium'
                adminLabel.textContent = 'Admin Dashboard'
                brandDiv.appendChild(adminLabel)
            }
            
        } else if (this.user) {
            // Regular user view
            authBtn.textContent = 'Logout'
            authBtn.classList.remove('bg-blue-600', 'hover:bg-blue-700')
            authBtn.classList.add('bg-red-600', 'hover:bg-red-700')
            
            // Show regular navigation
            navLinks.style.display = 'flex'
            adminBtn.style.display = 'block'
            cartBtn.style.display = 'block'
            
            // Remove admin label
            const adminLabel = document.getElementById('admin-label')
            if (adminLabel) {
                adminLabel.remove()
            }
            
        } else {
            // Not logged in
            authBtn.textContent = 'Login'
            authBtn.classList.remove('bg-red-600', 'hover:bg-red-700')
            authBtn.classList.add('bg-blue-600', 'hover:bg-blue-700')
            
            // Show regular navigation
            navLinks.style.display = 'flex'
            adminBtn.style.display = 'block'
            cartBtn.style.display = 'block'
            
            // Remove admin label
            const adminLabel = document.getElementById('admin-label')
            if (adminLabel) {
                adminLabel.remove()
            }
        }
    }
    
    logout() {
        // Update UI immediately for a faster perceived logout
        this.user = null
        this.isAdmin = false
        this.cartManager.clearCart()
        
        // Reset AdminPage state to prevent persistence issues
        if (this.pages.admin) {
            this.pages.admin.isAdmin = false
            this.pages.admin.showLoginForm = true
        }
        
        this.updateAuthUI() // Force UI update immediately
        this.loadPage('home')

        // Sign out in the background
        supabase.auth.signOut().catch(error => console.error('Error signing out:', error))
    }
    
    loadPage(pageName) {
        if (!this.pages[pageName]) return
        
        // Admin users can only access admin dashboard
        if (this.user && this.isAdmin && pageName !== 'admin') {
            console.log('Admin user trying to access non-admin page, redirecting to admin dashboard')
            pageName = 'admin'
        }
        
        this.currentPage = pageName
        const mainContent = document.getElementById('main-content')
        
        // Update active nav link
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('text-blue-600', 'font-semibold')
            if (link.getAttribute('data-page') === pageName) {
                link.classList.add('text-blue-600', 'font-semibold')
            }
        })
        
        // Load page content
        mainContent.innerHTML = this.pages[pageName].render()
        
        // Initialize page - AdminPage will handle its own re-rendering after data loads
        this.pages[pageName].init()
    }
    
    toggleCart() {
        const cartSidebar = document.getElementById('cart-sidebar')
        const cartOverlay = document.getElementById('cart-overlay')
        
        if (cartSidebar.classList.contains('translate-x-full')) {
            cartSidebar.classList.remove('translate-x-full')
            cartOverlay.classList.remove('hidden')
        } else {
            this.closeCart()
        }
    }
    
    closeCart() {
        const cartSidebar = document.getElementById('cart-sidebar')
        const cartOverlay = document.getElementById('cart-overlay')
        
        cartSidebar.classList.add('translate-x-full')
        cartOverlay.classList.add('hidden')
    }
    
    updateCartUI() {
        const cartCount = document.getElementById('cart-count')
        const cartItems = document.getElementById('cart-items')
        const cartTotal = document.getElementById('cart-total')
        const checkoutBtn = document.getElementById('checkout-btn')
        
        const cart = this.cartManager.getCart()
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0)
        const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
        
        // Update cart count
        if (totalItems > 0) {
            cartCount.textContent = totalItems
            cartCount.classList.remove('hidden')
        } else {
            cartCount.classList.add('hidden')
        }
        
        // Update cart items
        if (cart.length === 0) {
            cartItems.innerHTML = '<p class="text-gray-500 text-center">Your cart is empty</p>'
            checkoutBtn.disabled = true
        } else {
            cartItems.innerHTML = cart.map(item => `
                <div class="flex items-center justify-between py-3 border-b">
                    <div class="flex-1">
                        <h4 class="font-medium">${item.name}</h4>
                        <p class="text-sm text-gray-500">${item.arch} Arch</p>
                        <p class="text-blue-600 font-semibold">₹${item.price}</p>
                    </div>
                    <div class="flex items-center space-x-2">
                        <button class="decrease-qty w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center" data-id="${item.id}">-</button>
                        <span class="w-8 text-center">${item.quantity}</span>
                        <button class="increase-qty w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center" data-id="${item.id}">+</button>
                        <button class="remove-item text-red-500 ml-2" data-id="${item.id}">
                            <i class="fas fa-trash text-sm"></i>
                        </button>
                    </div>
                </div>
            `).join('')
            
            checkoutBtn.disabled = false
            
            // Add event listeners for cart item controls
            cartItems.querySelectorAll('.increase-qty').forEach(btn => {
                btn.addEventListener('click', () => {
                    this.cartManager.updateQuantity(btn.dataset.id, 1)
                })
            })
            
            cartItems.querySelectorAll('.decrease-qty').forEach(btn => {
                btn.addEventListener('click', () => {
                    this.cartManager.updateQuantity(btn.dataset.id, -1)
                })
            })
            
            cartItems.querySelectorAll('.remove-item').forEach(btn => {
                btn.addEventListener('click', () => {
                    this.cartManager.removeFromCart(btn.dataset.id)
                })
            })
        }
        
        // Update total
        cartTotal.textContent = `₹${totalPrice.toLocaleString()}`
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new WalkWiseApp()
})

export { supabase }
