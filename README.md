# WalkWise - Premium Insoles E-commerce Platform

WalkWise is a comprehensive e-commerce platform specializing in premium insoles for different foot types. The platform features AI-powered foot analysis, secure payments via Razorpay, real-time order tracking with BlueDart, and a complete admin dashboard.

## Features

### Customer Experience
- **User Authentication**: Secure signup/login with Supabase
- **Product Catalog**: Browse insoles for flat, medium, and high arches
- **AI Foot Analysis**: Upload foot photos/videos for personalized recommendations
- **Shopping Cart**: Add/remove products with persistent storage
- **Secure Checkout**: Payment processing via Razorpay and Cash on Delivery
- **Order Tracking**: Real-time tracking with BlueDart API integration
- **Responsive Design**: Mobile-first design with Tailwind CSS

### Admin Experience
- **Admin Dashboard**: Comprehensive analytics and management
- **Product Management**: Add, edit, and manage product inventory
- **Order Management**: View and track all customer orders
- **Sales Analytics**: Track sales by foot type and monthly trends
- **Automatic Updates**: Order status updates via BlueDart API

## Tech Stack

- **Frontend**: HTML5, JavaScript (ES6+), Tailwind CSS
- **Backend**: Supabase (Authentication, Database)
- **Payments**: Razorpay API
- **Shipping**: BlueDart API
- **Build Tool**: Vite
- **Styling**: Tailwind CSS with PostCSS

## Project Structure

```
walkwise1/
├── src/
│   ├── components/
│   │   └── AuthModal.js          # Authentication modal
│   ├── pages/
│   │   ├── HomePage.js           # Landing page with foot type education
│   │   ├── ShopPage.js           # Product catalog with filtering
│   │   ├── AIAnalysisPage.js     # AI foot analysis feature
│   │   ├── CheckoutPage.js       # Checkout with Razorpay integration
│   │   ├── TrackingPage.js       # Order tracking with BlueDart
│   │   └── AdminPage.js          # Admin dashboard
│   ├── utils/
│   │   └── CartManager.js        # Shopping cart management
│   ├── main.js                   # Main application entry point
│   └── input.css                 # Tailwind CSS input file
├── dist/
│   └── output.css                # Compiled CSS
├── index.html                    # Main HTML file
├── package.json                  # Dependencies and scripts
├── tailwind.config.js            # Tailwind configuration
├── postcss.config.js             # PostCSS configuration
├── vite.config.js                # Vite configuration
└── README.md                     # This file
```

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Supabase account
- Razorpay account (for payments)
- BlueDart API access (for shipping)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd walkwise1
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Supabase**
   - Create a new project at [supabase.com](https://supabase.com)
   - Get your project URL and anon key
   - Update `src/main.js` with your Supabase credentials:
   ```javascript
   const supabaseUrl = 'YOUR_SUPABASE_URL'
   const supabaseKey = 'YOUR_SUPABASE_ANON_KEY'
   ```

4. **Set up Supabase Database**
   Create the following tables in your Supabase database:

   **Orders Table:**
   ```sql
   CREATE TABLE orders (
     id SERIAL PRIMARY KEY,
     order_id VARCHAR(255) UNIQUE NOT NULL,
     firstName VARCHAR(255) NOT NULL,
     lastName VARCHAR(255) NOT NULL,
     email VARCHAR(255) NOT NULL,
     phone VARCHAR(255) NOT NULL,
     address TEXT NOT NULL,
     city VARCHAR(255) NOT NULL,
     state VARCHAR(255) NOT NULL,
     pincode VARCHAR(10) NOT NULL,
     items JSONB NOT NULL,
     totalAmount INTEGER NOT NULL,
     paymentMethod VARCHAR(50) NOT NULL,
     status VARCHAR(50) DEFAULT 'confirmed',
     payment_status VARCHAR(50) DEFAULT 'pending',
     payment_id VARCHAR(255),
     created_at TIMESTAMP DEFAULT NOW()
   );
   ```

5. **Configure Payment Integration**
   - Get Razorpay API keys from [razorpay.com](https://razorpay.com)
   - Update `src/pages/CheckoutPage.js` with your Razorpay key:
   ```javascript
   key: 'YOUR_RAZORPAY_KEY_ID'
   ```

6. **Build CSS**
   ```bash
   npm run css
   ```

7. **Start development server**
   ```bash
   npm run dev
   ```

8. **Open in browser**
   Navigate to `http://localhost:5173`

## Usage

### Customer Flow
1. **Browse Products**: Visit the shop page to see insoles for different foot types
2. **AI Analysis** (Optional): Upload foot photos for personalized recommendations
3. **Add to Cart**: Select products and add them to your shopping cart
4. **Checkout**: Fill in shipping details and choose payment method
5. **Track Order**: Use order ID to track delivery status

### Admin Access
1. Navigate to the admin page
2. Login with credentials:
   - Email: `admin@walkwise.com`
   - Password: `admin123`
3. Manage products, view orders, and analyze sales data

## API Integrations

### Supabase
- User authentication and management
- Order storage and retrieval
- Real-time data synchronization

### Razorpay
- Secure payment processing
- Multiple payment methods (Cards, UPI, Net Banking)
- Automatic payment verification

### BlueDart (Simulated)
- Order tracking and status updates
- Estimated delivery dates
- Real-time location tracking

## Development

### Available Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run css` - Watch and compile Tailwind CSS

### Key Components

**Main Application (`src/main.js`)**
- Application initialization and routing
- Authentication state management
- Cart management integration

**Shop Page (`src/pages/ShopPage.js`)**
- Product catalog with filtering by foot type
- Add to cart functionality
- Product ratings and reviews

**AI Analysis (`src/pages/AIAnalysisPage.js`)**
- File upload with drag & drop
- Mock AI processing simulation
- Personalized product recommendations

**Checkout (`src/pages/CheckoutPage.js`)**
- Order form with validation
- Razorpay payment integration
- Order confirmation and success handling

**Admin Dashboard (`src/pages/AdminPage.js`)**
- Product management interface
- Order tracking and management
- Sales analytics and reporting

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Email: support@walkwise.com
- Documentation: [Link to docs]
- Issues: [GitHub Issues]

## Roadmap

- [ ] Real AI foot analysis integration
- [ ] Mobile app development
- [ ] Advanced analytics dashboard
- [ ] Multi-language support
- [ ] Subscription-based insole service
- [ ] Integration with fitness trackers
