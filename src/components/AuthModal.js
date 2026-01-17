import { supabase } from '../main.js'

export class AuthModal {
    constructor(supabase) {
        this.supabase = supabase
        this.isLogin = true
        this.isVisible = false
    }
    
    render() {
        return `
            <div id="auth-modal" class="fixed inset-0 bg-black bg-opacity-50 z-50 hidden items-center justify-center">
                <div class="bg-white rounded-lg p-8 max-w-md w-full mx-4">
                    <div class="flex justify-between items-center mb-6">
                        <h2 id="auth-title" class="text-2xl font-bold text-gray-800">Login</h2>
                        <button id="close-auth-modal" class="text-gray-500 hover:text-gray-700">
                            <i class="fas fa-times text-xl"></i>
                        </button>
                    </div>
                    
                    <div id="auth-form-container">
                        <form id="auth-form" class="space-y-4">
                            <div id="name-field" class="hidden">
                                <label for="auth-name" class="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                                <input type="text" id="auth-name" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900" placeholder="Enter your full name">
                            </div>
                            
                            <div>
                                <label for="auth-email" class="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                <input type="email" id="auth-email" required class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900" placeholder="Enter your email">
                            </div>
                            
                            <div>
                                <label for="auth-password" class="block text-sm font-medium text-gray-700 mb-1">Password</label>
                                <input type="password" id="auth-password" required class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900" placeholder="Enter your password">
                            </div>
                            
                            <div id="auth-error" class="hidden bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded"></div>
                            <div id="auth-success" class="hidden bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded"></div>
                            
                            <button type="submit" id="auth-submit" class="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500">
                                Login
                            </button>
                        </form>
                        
                        <div class="mt-4 text-center">
                            <button id="auth-toggle" class="text-blue-600 hover:text-blue-800 text-sm">
                                Don't have an account? Sign up
                            </button>
                        </div>
                    </div>
                    
                    <!-- Email Verification Message -->
                    <div id="verification-message" class="hidden">
                        <div class="text-center">
                            <div class="mb-4">
                                <i class="fas fa-envelope-open-text text-blue-600 text-4xl mb-4"></i>
                                <h3 class="text-xl font-semibold text-gray-800 mb-2">Check Your Email</h3>
                                <p class="text-gray-600 mb-4">We've sent a verification link to your email address. Please check your inbox and click the link to verify your account.</p>
                            </div>
                            
                            <div class="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                                <div class="flex items-start">
                                    <i class="fas fa-info-circle text-blue-600 mt-1 mr-3"></i>
                                    <div class="text-left">
                                        <p class="text-sm text-blue-800 font-medium mb-1">What to do next:</p>
                                        <ul class="text-sm text-blue-700 space-y-1">
                                            <li>• Check your email inbox (and spam folder)</li>
                                            <li>• Click the verification link in the email</li>
                                            <li>• Return here to login once verified</li>
                                        </ul>
                                    </div>
                                </div>
                            </div>
                            
                            <div class="flex space-x-3">
                                <button id="resend-verification" class="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500">
                                    Resend Email
                                </button>
                                <button id="back-to-login" class="flex-1 bg-gray-200 text-gray-800 py-2 px-4 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500">
                                    Back to Login
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `
    }
    
    init() {
        document.body.insertAdjacentHTML('beforeend', this.render())
        this.setupEventListeners()
    }
    
    setupEventListeners() {
        const modal = document.getElementById('auth-modal')
        const closeBtn = document.getElementById('close-auth-modal')
        const authForm = document.getElementById('auth-form')
        const authToggle = document.getElementById('auth-toggle')
        const resendBtn = document.getElementById('resend-verification')
        const backToLoginBtn = document.getElementById('back-to-login')
        
        closeBtn.addEventListener('click', () => this.hide())
        modal.addEventListener('click', (e) => {
            if (e.target === modal) this.hide()
        })
        
        authToggle.addEventListener('click', () => this.toggleMode())
        authForm.addEventListener('submit', (e) => this.handleSubmit(e))
        resendBtn.addEventListener('click', () => this.resendVerification())
        backToLoginBtn.addEventListener('click', () => this.showAuthForm())
    }
    
    show() {
        const modal = document.getElementById('auth-modal')
        modal.classList.remove('hidden')
        modal.classList.add('flex')
        this.isVisible = true
    }
    
    hide() {
        const modal = document.getElementById('auth-modal')
        modal.classList.add('hidden')
        modal.classList.remove('flex')
        this.isVisible = false
        this.showAuthForm()
    }
    
    toggleMode() {
        this.isLogin = !this.isLogin
        this.updateUI()
    }
    
    updateUI() {
        const title = document.getElementById('auth-title')
        const nameField = document.getElementById('name-field')
        const submitBtn = document.getElementById('auth-submit')
        const toggleBtn = document.getElementById('auth-toggle')
        
        if (this.isLogin) {
            title.textContent = 'Login'
            nameField.classList.add('hidden')
            submitBtn.textContent = 'Login'
            toggleBtn.textContent = "Don't have an account? Sign up"
        } else {
            title.textContent = 'Sign Up'
            nameField.classList.remove('hidden')
            submitBtn.textContent = 'Sign Up'
            toggleBtn.textContent = 'Already have an account? Login'
        }
        
        this.clearMessages()
    }
    
    showAuthForm() {
        document.getElementById('auth-form-container').classList.remove('hidden')
        document.getElementById('verification-message').classList.add('hidden')
        this.clearMessages()
    }
    
    showVerificationMessage(email) {
        document.getElementById('auth-form-container').classList.add('hidden')
        document.getElementById('verification-message').classList.remove('hidden')
        this.currentEmail = email
    }
    
    clearMessages() {
        document.getElementById('auth-error').classList.add('hidden')
        document.getElementById('auth-success').classList.add('hidden')
    }
    
    showError(message) {
        const errorDiv = document.getElementById('auth-error')
        errorDiv.textContent = message
        errorDiv.classList.remove('hidden')
    }
    
    showSuccess(message) {
        const successDiv = document.getElementById('auth-success')
        successDiv.textContent = message
        successDiv.classList.remove('hidden')
    }
    
    async handleSubmit(e) {
        e.preventDefault()
        this.clearMessages()
        
        const email = document.getElementById('auth-email').value
        const password = document.getElementById('auth-password').value
        const name = document.getElementById('auth-name')?.value
        
        try {
            if (this.isLogin) {
                const { error } = await this.supabase.auth.signInWithPassword({
                    email,
                    password
                })
                if (error) throw error
                this.hide()
            } else {
                // Sign up the user with email confirmation
                const { data, error } = await this.supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        data: {
                            full_name: name
                        }
                    }
                })
                if (error) throw error
                
                // Show verification message instead of hiding modal
                this.showVerificationMessage(email)
            }
        } catch (error) {
            this.showError(error.message)
        }
    }
    
    async resendVerification() {
        if (!this.currentEmail) return
        
        try {
            const { error } = await this.supabase.auth.resend({
                type: 'signup',
                email: this.currentEmail
            })
            
            if (error) throw error
            
            this.showSuccess('Verification email sent successfully!')
        } catch (error) {
            this.showError('Failed to resend verification email: ' + error.message)
        }
    }
}
