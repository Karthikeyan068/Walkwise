import { supabase } from '../main.js'

export class CheckoutPage {
    constructor(supabase, cartManager) {
        this.name = 'checkout'
        this.supabase = supabase
        this.cartManager = cartManager
        this.razorpayLoaded = false
        this.cart = []
        this.total = 0
        this.isProcessing = false
    }
    
    render() {
        const cart = this.cartManager.getCart()
        const totalPrice = this.cartManager.getTotalPrice()
        const totalItems = this.cartManager.getTotalItems()
        
        if (cart.length === 0) {
            return `
                <div class="max-w-2xl mx-auto text-center py-16">
                    <i class="fas fa-shopping-cart text-gray-300 text-6xl mb-4"></i>
                    <h2 class="text-2xl font-bold text-gray-800 mb-4">Your cart is empty</h2>
                    <p class="text-gray-600 mb-8">Add some products to your cart before checking out</p>
                    <button id="continue-shopping" class="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors">
                        Continue Shopping
                    </button>
                </div>
            `
        }
        
        return `
            <div class="max-w-6xl mx-auto">
                <h1 class="text-3xl font-bold text-gray-800 mb-8">Checkout</h1>
                
                <div class="grid lg:grid-cols-2 gap-8">
                    <!-- Order Summary -->
                    <div class="bg-white rounded-lg shadow-sm p-6">
                        <h2 class="text-xl font-bold text-gray-800 mb-6">Order Summary</h2>
                        
                        <div class="space-y-4 mb-6">
                            ${cart.map(item => `
                                <div class="flex items-center justify-between py-3 border-b">
                                    <div class="flex-1">
                                        <h4 class="font-medium text-gray-800">${item.name}</h4>
                                        <p class="text-sm text-gray-500">${item.arch} Arch • Qty: ${item.quantity}</p>
                                    </div>
                                    <div class="text-right">
                                        <p class="font-semibold text-gray-800">₹${(item.price * item.quantity).toLocaleString()}</p>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                        
                        <div class="border-t pt-4 space-y-2">
                            <div class="flex justify-between text-gray-600">
                                <span>Subtotal (${totalItems} items)</span>
                                <span>₹${totalPrice.toLocaleString()}</span>
                            </div>
                            <div class="flex justify-between text-gray-600">
                                <span>Shipping</span>
                                <span class="text-green-600">Free</span>
                            </div>
                            <div class="flex justify-between text-gray-600">
                                <span>Tax (18% GST)</span>
                                <span>₹${Math.round(totalPrice * 0.18).toLocaleString()}</span>
                            </div>
                            <div class="flex justify-between text-xl font-bold text-gray-800 pt-2 border-t">
                                <span>Total</span>
                                <span>₹${Math.round(totalPrice * 1.18).toLocaleString()}</span>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Checkout Form -->
                    <div class="bg-white rounded-lg shadow-sm p-6">
                        <h2 class="text-xl font-bold text-gray-800 mb-6">Shipping Information</h2>
                        
                        <form id="checkout-form" class="space-y-4">
                            <div class="grid md:grid-cols-2 gap-4">
                                <div>
                                    <label class="block text-sm font-medium text-gray-700 mb-1">First Name</label>
                                    <input type="text" id="firstName" required 
                                           class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                                </div>
                                <div>
                                    <label class="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
                                    <input type="text" id="lastName" required 
                                           class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                                </div>
                            </div>
                            
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                <input type="email" id="email" required 
                                       class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                            </div>
                            
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                                <input type="tel" id="phone" required 
                                       class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                            </div>
                            
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-1">Address</label>
                                <textarea id="address" rows="3" required 
                                          class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"></textarea>
                            </div>
                            
                            <div class="grid md:grid-cols-2 gap-4">
                                <div>
                                    <label class="block text-sm font-medium text-gray-700 mb-1">City</label>
                                    <input type="text" id="city" required 
                                           class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                                </div>
                                <div>
                                    <label class="block text-sm font-medium text-gray-700 mb-1">PIN Code</label>
                                    <input type="text" id="pincode" required pattern="[0-9]{6}"
                                           class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                                </div>
                            </div>
                            
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-1">State</label>
                                <select id="state" required 
                                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                                    <option value="">Select State</option>
                                    <option value="Andhra Pradesh">Andhra Pradesh</option>
                                    <option value="Karnataka">Karnataka</option>
                                    <option value="Kerala">Kerala</option>
                                    <option value="Tamil Nadu">Tamil Nadu</option>
                                    <option value="Maharashtra">Maharashtra</option>
                                    <option value="Gujarat">Gujarat</option>
                                    <option value="Rajasthan">Rajasthan</option>
                                    <option value="Delhi">Delhi</option>
                                    <option value="West Bengal">West Bengal</option>
                                    <option value="Uttar Pradesh">Uttar Pradesh</option>
                                </select>
                            </div>
                            
                            <!-- Payment Method -->
                            <div class="pt-6 border-t">
                                <h3 class="text-lg font-semibold text-gray-800 mb-4">Payment Method</h3>
                                <div class="space-y-3">
                                    <label class="flex items-center">
                                        <input type="radio" name="payment" value="razorpay" checked 
                                               class="text-blue-600 focus:ring-blue-500">
                                        <span class="ml-3 flex items-center">
                                            <img src="https://razorpay.com/favicon.png" alt="Razorpay" class="w-6 h-6 mr-2">
                                            Credit/Debit Card, UPI, Net Banking
                                        </span>
                                    </label>
                                    <label class="flex items-center">
                                        <input type="radio" name="payment" value="cod" 
                                               class="text-blue-600 focus:ring-blue-500">
                                        <span class="ml-3">Cash on Delivery</span>
                                    </label>
                                </div>
                            </div>
                            
                            <button type="submit" id="place-order-btn" 
                                    class="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors mt-6">
                                <i class="fas fa-lock mr-2"></i>
                                Place Order - ₹${Math.round(totalPrice * 1.18).toLocaleString()}
                            </button>
                        </form>
                    </div>
                </div>
                
                <!-- Security Notice -->
                <div class="mt-8 bg-green-50 border border-green-200 rounded-lg p-4">
                    <div class="flex items-center">
                        <i class="fas fa-shield-alt text-green-600 mr-3"></i>
                        <div>
                            <h4 class="font-semibold text-green-800">Secure Checkout</h4>
                            <p class="text-green-700 text-sm">Your payment information is encrypted and secure. We never store your card details.</p>
                        </div>
                    </div>
                </div>
            </div>
        `
    }
    
    async init() {
        await this.loadRazorpay()
        this.setupEventListeners()
        this.prefillUserData()
    }
    
    async loadRazorpay() {
        if (this.razorpayLoaded) return
        
        return new Promise((resolve) => {
            const script = document.createElement('script')
            script.src = 'https://checkout.razorpay.com/v1/checkout.js'
            script.onload = () => {
                this.razorpayLoaded = true
                resolve()
            }
            document.head.appendChild(script)
        })
    }
    
    async prefillUserData() {
        const { data: { user } } = await this.supabase.auth.getUser()
        if (user) {
            const emailField = document.getElementById('email')
            if (emailField) {
                emailField.value = user.email
            }
            
            if (user.user_metadata?.full_name) {
                const names = user.user_metadata.full_name.split(' ')
                const firstNameField = document.getElementById('firstName')
                const lastNameField = document.getElementById('lastName')
                
                if (firstNameField && names[0]) firstNameField.value = names[0]
                if (lastNameField && names[1]) lastNameField.value = names.slice(1).join(' ')
            }
        }
    }
    
    setupEventListeners() {
        const continueShoppingBtn = document.getElementById('continue-shopping')
        const checkoutForm = document.getElementById('checkout-form')
        
        if (continueShoppingBtn) {
            continueShoppingBtn.addEventListener('click', () => {
                document.querySelector('[data-page="shop"]').click()
            })
        }
        
        if (checkoutForm) {
            checkoutForm.addEventListener('submit', (e) => {
                e.preventDefault()
                this.handleCheckout()
            })
        }
    }
    
    async handleCheckout() {
        const placeOrderBtn = document.getElementById('place-order-btn');
        if (this.isProcessing) return; // Prevent double submission

        this.isProcessing = true;
        placeOrderBtn.disabled = true;
        placeOrderBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Processing...';

        const form = document.getElementById('checkout-form')
        const formData = new FormData(form)
        const paymentMethod = formData.get('payment')
        
        const orderData = {
            firstName: formData.get('firstName') || document.getElementById('firstName').value,
            lastName: formData.get('lastName') || document.getElementById('lastName').value,
            email: formData.get('email') || document.getElementById('email').value,
            phone: formData.get('phone') || document.getElementById('phone').value,
            address: formData.get('address') || document.getElementById('address').value,
            city: formData.get('city') || document.getElementById('city').value,
            pincode: formData.get('pincode') || document.getElementById('pincode').value,
            state: formData.get('state') || document.getElementById('state').value,
            items: this.cartManager.getCart(),
            totalAmount: Math.round(this.cartManager.getTotalPrice() * 1.18),
            paymentMethod: paymentMethod
        }
        
        if (paymentMethod === 'razorpay') {
            this.initiateRazorpayPayment(orderData)
        } else {
            this.placeCODOrder(orderData)
        }
    }
    
    async initiateRazorpayPayment(orderData) {
        try {
            const order = await this.createOrder(orderData)
            const options = {
                key: 'YOUR_RAZORPAY_KEY_ID', // Replace with your Razorpay key
                amount: orderData.totalAmount * 100, // Amount in paise
                currency: 'INR',
                name: 'WalkWise',
                description: 'Premium Insoles Purchase',
                image: '/favicon.ico',
                handler: async (response) => {
                    await this.updateOrderPayment(order.id, response.razorpay_payment_id)
                    await this.handlePaymentSuccess(orderData, response)
                },
                prefill: {
                    name: `${orderData.firstName} ${orderData.lastName}`,
                    email: orderData.email,
                    contact: orderData.phone
                },
                theme: {
                    color: '#2563eb'
                }
            }
            
            const rzp = new Razorpay(options)
            rzp.open()
        } catch (error) {
            console.error('Payment initiation failed:', error)
            alert('Payment initiation failed. Please try again.')
            this.resetPlaceOrderButton()
        }
    }
    
    async placeCODOrder(orderData) {
        try {
            const order = await this.createOrder(orderData)
            await this.updateOrderPayment(order.id, `COD_${Date.now()}`, 'confirmed')
            this.cartManager.clearCart()
            this.showOrderSuccess(`COD_${Date.now()}`)
        } catch (error) {
            console.error('Order placement failed:', error)
            alert('Order placement failed. Please try again.')
            this.resetPlaceOrderButton()
        }
    }
    
    async createOrder(orderData) {
        try {
            const { data: { user } } = await this.supabase.auth.getUser()
            if (!user) throw new Error('User not authenticated')
            
            // Create order in database
            const { data: order, error: orderError } = await this.supabase
                .from('orders')
                .insert({
                    user_id: user.id,
                    total_amount: (this.cartManager.getTotalPrice() * 1.18).toFixed(2),
                    status: 'pending',
                    shipping_info: {
                        name: orderData.firstName + ' ' + orderData.lastName,
                        email: orderData.email,
                        phone: orderData.phone,
                        address: orderData.address,
                        city: orderData.city,
                        state: orderData.state,
                        pincode: orderData.pincode
                    }
                })
                .select()
                .single()
            
            if (orderError) throw orderError
            
            // Create order items
            const orderItems = this.cartManager.getCart().map(item => ({
                order_id: order.id,
                product_id: item.id,
                quantity: item.quantity,
                price: item.price // Price in paise
            }))
            
            const { error: itemsError } = await this.supabase
                .from('order_items')
                .insert(orderItems)
            
            if (itemsError) throw itemsError
            
            return order
        } catch (error) {
            console.error('Error creating order:', error)
            throw error
        }
    }
    
    async updateOrderPayment(orderId, paymentId, status = 'confirmed') {
        try {
            const { error } = await this.supabase
                .from('orders')
                .update({ 
                    payment_id: paymentId,
                    status: status,
                    tracking_id: `TRK${Date.now()}`
                })
                .eq('id', orderId)
            
            if (error) throw error
        } catch (error) {
            console.error('Error updating order payment:', error)
            throw error
        }
    }
    
    async handlePaymentSuccess(orderData, paymentResponse) {
        try {
            this.cartManager.clearCart()
            this.showOrderSuccess(paymentResponse.razorpay_payment_id)
        } catch (error) {
            console.error('Order save failed:', error)
            alert('Payment successful but order save failed. Please contact support.')
        }
    }
    
    resetPlaceOrderButton() {
        const placeOrderBtn = document.getElementById('place-order-btn');
        if (placeOrderBtn) {
            const totalPrice = this.cartManager.getTotalPrice();
            placeOrderBtn.disabled = false;
            placeOrderBtn.innerHTML = `
                <i class="fas fa-lock mr-2"></i>
                Place Order - ₹${Math.round(totalPrice * 1.18).toLocaleString()}
            `;
        }
        this.isProcessing = false;
    }
    
    showOrderSuccess(orderId) {
        const mainContent = document.getElementById('main-content')
        mainContent.innerHTML = `
            <div class="max-w-2xl mx-auto text-center py-16">
                <div class="w-20 h-20 mx-auto mb-6 bg-green-100 rounded-full flex items-center justify-center">
                    <i class="fas fa-check text-green-600 text-3xl"></i>
                </div>
                <h2 class="text-3xl font-bold text-gray-800 mb-4">Order Placed Successfully!</h2>
                <p class="text-gray-600 mb-2">Thank you for your purchase. Your order has been confirmed.</p>
                <p class="text-lg font-semibold text-blue-600 mb-8">Order ID: ${orderId}</p>
                <div class="space-x-4">
                    <button id="track-order" class="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors">
                        Track Your Order
                    </button>
                    <button id="continue-shopping-success" class="border border-gray-300 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-50 transition-colors">
                        Continue Shopping
                    </button>
                </div>
            </div>
        `
        
        document.getElementById('track-order').addEventListener('click', () => {
            document.querySelector('[data-page="tracking"]').click()
        })
        
        document.getElementById('continue-shopping-success').addEventListener('click', () => {
            document.querySelector('[data-page="shop"]').click()
        })
    }
}
