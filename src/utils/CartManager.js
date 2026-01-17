export class CartManager {
    constructor() {
        this.cart = this.loadCart()
        this.updateCallbacks = []
    }
    
    loadCart() {
        const saved = localStorage.getItem('walkwise-cart')
        return saved ? JSON.parse(saved) : []
    }
    
    saveCart() {
        localStorage.setItem('walkwise-cart', JSON.stringify(this.cart))
        this.notifyUpdate()
    }
    
    addToCart(product) {
        const existingItem = this.cart.find(item => item.id == product.id)
        
        if (existingItem) {
            existingItem.quantity += 1
        } else {
            this.cart.push({
                ...product,
                quantity: 1
            })
        }
        
        this.saveCart()
    }
    
    removeFromCart(productId) {
        this.cart = this.cart.filter(item => item.id != productId)
        this.saveCart()
    }
    
    updateQuantity(productId, change) {
        const item = this.cart.find(item => item.id == productId)
        if (item) {
            item.quantity += change
            if (item.quantity <= 0) {
                this.removeFromCart(productId)
            } else {
                this.saveCart()
            }
        }
    }
    
    getCart() {
        return this.cart
    }
    
    getTotalPrice() {
        return this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
    }
    
    getTotalItems() {
        return this.cart.reduce((sum, item) => sum + item.quantity, 0)
    }
    
    clearCart() {
        this.cart = []
        this.saveCart()
    }
    
    onUpdate(callback) {
        this.updateCallbacks.push(callback)
    }
    
    notifyUpdate() {
        this.updateCallbacks.forEach(callback => callback())
    }
}
