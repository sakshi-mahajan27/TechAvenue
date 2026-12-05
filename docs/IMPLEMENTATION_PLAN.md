Mini Online Store – Master Project Implementation Plan
Project type: Premium Electronics E-commerce Store
Architecture: Full-stack React + Express application
Design system: Noir & Ruby
Deployment platform: Render
Database: None
Development approach: Phase-wise, modular, core functionality first
Target audience of this document: LLM-powered coding agents and developers

This document is intended to serve as the single source of truth for project implementation. An LLM should be able to follow it sequentially, generate the required files, implement each module, test the functionality and proceed to subsequent phases without making unnecessary architectural changes.

1. Master Instructions for the LLM
Follow these instructions throughout the development process.
1.1 General development instructions
- Implement the project strictly in the order of the defined phases.
- Complete all mandatory functionality before implementing additional features.
- Do not generate the entire application in a single step.
- Inspect existing files and implementations before making changes.
- Reuse existing components, interfaces, utilities and services.
- Do not unnecessarily rewrite previously completed functionality.
- Maintain consistent naming conventions throughout the project.
- Use TypeScript throughout both frontend and backend.
- Enable strict TypeScript checking.
- Avoid any, unnecessary type assertions and non-null assertions.
- Keep the implementation simple enough for a student to understand and explain during a technical viva.
- Do not introduce additional libraries unless genuinely required.
- Do not use any real database, ORM or external database service.
- Use Tailwind CSS for all styling.
- Use Font Awesome for all application icons.
- Do not introduce Framer Motion until the final animation phase.
- Do not add features outside the defined project scope.
- Never expose passwords, password hashes, authentication secrets or sensitive user information.
- Do not use placeholder functionality for mandatory features.
1.2 Phase completion protocol
At the end of every implementation phase, the LLM must:
1. Summarize the functionality implemented.
2. List the files created and modified.
3. Mention any newly installed dependencies.
4. Run TypeScript checks and applicable build commands.
5. Test the implemented functionality.
6. Fix errors before proceeding.
7. Provide manual testing instructions.
8. Mention known limitations or unresolved issues.
9. Suggest an appropriate Git commit message.
10. Update the implementation progress tracker.
Do not mark a phase as complete unless its acceptance criteria have been satisfied.

2. Project Requirements
2.1 Mandatory assessment requirements
The original assessment requires a Mini Online Store developed using TypeScript, React, Express and Tailwind CSS, without a real database. Mini Online Store.pdf

ID	Requirement
CORE-01	Welcoming landing page introducing the brand
CORE-02	User registration
CORE-03	User login
CORE-04	Duplicate registration handling
CORE-05	Invalid credentials handling
CORE-06	Authenticated user profile
CORE-07	JSON-based product catalogue fetched through backend APIs
CORE-08	Product browsing
CORE-09	Individual product details page
CORE-10	Product filtering
CORE-11	Shopping cart
CORE-12	Cart quantity management
CORE-13	Remove individual cart items
CORE-14	Dynamic cart total
CORE-15	Checkout form
CORE-16	Complete checkout validation
CORE-17	Order placement
CORE-18	Order confirmation with order summary
CORE-19	Responsive design
CORE-20	Loading and error states
CORE-21	Fully functional online deployment
CORE-22	Clean, organized and typed code

These requirements are derived from both pages of the assessment document. Mini Online Store.pdf
Mini Online Store.pdf

2.2 Additional requirements
ID	Feature
EXT-01	Product search
EXT-02	Product sorting
EXT-03	React Hot Toast notifications
EXT-04	Dark/light mode
EXT-05	Order history
EXT-06	Wishlist
EXT-07	Discount coupons
EXT-08	Back to top button
EXT-09	Password show/hide
EXT-10	Clear cart
EXT-11	Clear wishlist
EXT-12	Empty state illustrations
EXT-13	Custom 404 page
EXT-14	Estimated delivery date
EXT-15	Product pagination
EXT-16	Total product count
EXT-17	Scroll to top on page change
EXT-18	Reset pagination on filter change
EXT-19	Sticky navbar
EXT-20	Animated cart icon
EXT-21	Hover image zoom
EXT-22	Star ratings
EXT-23	Smooth transitions
EXT-24	Skeleton loaders
EXT-25	Continue shopping button
EXT-26	Live cart item count
EXT-27	Checkout stepper
EXT-28	Customer-facing unique order ID
EXT-29	Geolocation-powered address autofill
EXT-30	Framer Motion animations

Repeated requirements from the earlier feature list have been consolidated.

3. Finalized Technology Stack
3.1 Frontend
Technology	Responsibility
React	Component-based UI
TypeScript	Type safety
Vite	Development server and production build
Tailwind CSS	Complete application styling
Redux Toolkit	Global state management
React Redux	React and Redux integration
React Router DOM	Client-side routing
React Hook Form	Form management
Zod	Form and data validation
Hookform Resolvers	Zod integration with React Hook Form
Axios	HTTP requests
React Hot Toast	Notifications
Font Awesome	Icons
Framer Motion	Final-phase animations
LocalStorage	Client-side persistence

3.2 Backend
Technology	Responsibility
Node.js	JavaScript runtime
Express	REST API server
TypeScript	Type safety
Zod	Request validation
bcryptjs	Password hashing
jsonwebtoken	Authentication tokens
cookie-parser	Authentication cookie parsing
dotenv	Environment variables
Node.js crypto	Unique identifier generation
In-memory Maps	User and order storage
JSON files	Product and coupon data

3.3 Deployment
Technology	Responsibility
Git	Version control
GitHub	Source code repository
Render	Single full-stack deployment platform

Do not use MongoDB, PostgreSQL, MySQL, Firebase, Supabase, SQLite, Redis or any ORM.

4. System Architecture
Full-stack architecture with no database dependency. Both frontend and backend will be hosted together on Render.
4.1 Data storage responsibilities
Data	Storage	Persistence
Products	products.json	Across restarts
Coupons	coupons.json	Across restarts
Registered users	Backend in-memory Map	Until server restart
Orders	Backend in-memory Map	Until server restart
Shopping cart	Redux + LocalStorage	Across browser refreshes
Wishlist	Redux + LocalStorage	Across browser refreshes
Theme preference	Redux + LocalStorage	Across browser refreshes
Authentication token	HTTP-only cookie	Until expiry or logout
Authenticated user state	Redux	Restored through API
Checkout form	React Hook Form	Current checkout session
Product results	Redux	Current application session
Search and filters	URL query parameters	Shareable and refresh-safe

Important limitation: Registered users and orders will be lost when the backend process restarts. This is an intentional consequence of the selected in-memory architecture. LocalStorage must not be used to store passwords or authentication tokens.

5. UI/UX Design System
5.1 Selected palette – Noir & Ruby
Noir#080808Charcoal#202020Ruby#9F1239Silver#E8E8E8Porcelain#FAFAFA
Luxury monochrome design with deep ruby accents.
5.2 Theme color tokens
Use semantic color tokens rather than repeatedly hard-coding HEX values throughout components.
Token	Light mode	Dark mode
Background	#FAFAFA	#080808
Surface	#FFFFFF	#202020
Primary text	#080808	#FAFAFA
Secondary text	#666666	#B5B5B5
Primary brand	#9F1239	#9F1239
Accent text	#9F1239	#FB7185
Button text	#FFFFFF	#FFFFFF
Button hover	#881337	#BE123C
Border	#E8E8E8	#383838
Muted background	#E8E8E8	#292929
Success	#15803D	#4ADE80
Error	#B91C1C	#F87171

The additional shades support accessibility, hover states, error messages and dark-mode readability without changing the selected Noir & Ruby brand identity.
5.3 Typography and layout
Property	Specification
Heading font	Space Grotesk
Body font	Inter
Hero headings	Large, bold, editorial typography
Body text	Clean and readable
Buttons	Medium font weight
Border radius	6–12px
Maximum content width	Approximately 1440px
Layout	Spacious, consistent alignment
Product images	Consistent square aspect ratio
Shadows	Minimal and subtle
Primary accent usage	Buttons, active states, highlights
Default theme	Light mode
Currency	INR (₹)

5.4 Visual design instructions
- Create a premium electronics shopping experience.
- Use high-quality product photography.
- Maintain generous whitespace.
- Avoid excessive gradients, glassmorphism and neon effects.
- Use ruby selectively to highlight important actions.
- Keep product cards consistent in height and layout.
- Avoid unnecessary decorative elements.
- Use responsive Tailwind utilities.
- Maintain visible keyboard focus states.
- Ensure sufficient text and background contrast.
- Respect reduced-motion preferences when adding animations.
5.5 Final design direction
Noir & Ruby preview


LightDark


BRAND.

Home　Shop


ENGINEERED FOR EXCELLENCE
Technology.Redefined.
Discover exceptional technology. Experience the extraordinary.
Explore Collection

















Discover the essentials.










Smartphones

Explore collection












Laptops

Explore collection












Wearables

Explore collection




Visual reference for the intended premium aesthetic, not the final generated application.

6. Project Folder Structure
Use a monorepo-style structure containing separate frontend and backend directories, with shared types and validation schemas where appropriate.
mini-online-store/
│
├── frontend/
│   ├── public/
│   │   ├── images/
│   │   │   ├── products/
│   │   │   ├── categories/
│   │   │   ├── banners/
│   │   │   └── illustrations/
│   │   └── favicon.svg
│   │
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   │   ├── Button.tsx
│   │   │   │   ├── Input.tsx
│   │   │   │   ├── PasswordInput.tsx
│   │   │   │   ├── Modal.tsx
│   │   │   │   ├── Loader.tsx
│   │   │   │   ├── Skeleton.tsx
│   │   │   │   ├── EmptyState.tsx
│   │   │   │   ├── ErrorState.tsx
│   │   │   │   ├── Pagination.tsx
│   │   │   │   ├── QuantityControl.tsx
│   │   │   │   ├── StarRating.tsx
│   │   │   │   └── BackToTop.tsx
│   │   │   │
│   │   │   ├── layout/
│   │   │   │   ├── Navbar.tsx
│   │   │   │   ├── Footer.tsx
│   │   │   │   ├── MainLayout.tsx
│   │   │   │   └── MobileMenu.tsx
│   │   │   │
│   │   │   ├── home/
│   │   │   │   ├── HeroSection.tsx
│   │   │   │   ├── CategorySection.tsx
│   │   │   │   ├── FeaturedProducts.tsx
│   │   │   │   ├── PromotionalBanner.tsx
│   │   │   │   └── StoreBenefits.tsx
│   │   │   │
│   │   │   ├── product/
│   │   │   │   ├── ProductCard.tsx
│   │   │   │   ├── ProductGrid.tsx
│   │   │   │   ├── ProductFilters.tsx
│   │   │   │   ├── ProductSearch.tsx
│   │   │   │   ├── ProductSort.tsx
│   │   │   │   ├── ProductGallery.tsx
│   │   │   │   └── ProductSpecifications.tsx
│   │   │   │
│   │   │   ├── cart/
│   │   │   │   ├── CartItem.tsx
│   │   │   │   └── CartSummary.tsx
│   │   │   │
│   │   │   ├── checkout/
│   │   │   │   ├── AddressForm.tsx
│   │   │   │   ├── DeliveryOptions.tsx
│   │   │   │   ├── CheckoutStepper.tsx
│   │   │   │   ├── OrderReview.tsx
│   │   │   │   └── CouponInput.tsx
│   │   │   │
│   │   │   └── profile/
│   │   │       ├── ProfileDetails.tsx
│   │   │       └── OrderHistory.tsx
│   │   │
│   │   ├── pages/
│   │   │   ├── HomePage.tsx
│   │   │   ├── ShopPage.tsx
│   │   │   ├── ProductDetailsPage.tsx
│   │   │   ├── LoginPage.tsx
│   │   │   ├── RegisterPage.tsx
│   │   │   ├── ProfilePage.tsx
│   │   │   ├── CartPage.tsx
│   │   │   ├── WishlistPage.tsx
│   │   │   ├── CheckoutPage.tsx
│   │   │   ├── OrderConfirmationPage.tsx
│   │   │   └── NotFoundPage.tsx
│   │   │
│   │   ├── store/
│   │   │   ├── store.ts
│   │   │   ├── hooks.ts
│   │   │   └── slices/
│   │   │       ├── authSlice.ts
│   │   │       ├── productSlice.ts
│   │   │       ├── cartSlice.ts
│   │   │       ├── wishlistSlice.ts
│   │   │       ├── themeSlice.ts
│   │   │       └── orderSlice.ts
│   │   │
│   │   ├── services/
│   │   │   ├── api.ts
│   │   │   ├── authService.ts
│   │   │   ├── productService.ts
│   │   │   ├── orderService.ts
│   │   │   ├── couponService.ts
│   │   │   └── locationService.ts
│   │   │
│   │   ├── hooks/
│   │   │   ├── useDebounce.ts
│   │   │   └── useGeolocation.ts
│   │   │
│   │   ├── routes/
│   │   │   ├── AppRoutes.tsx
│   │   │   └── ProtectedRoute.tsx
│   │   │
│   │   ├── utils/
│   │   │   ├── storage.ts
│   │   │   ├── formatCurrency.ts
│   │   │   ├── formatDate.ts
│   │   │   └── errorHandler.ts
│   │   │
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   │
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
│
├── backend/
│   ├── data/
│   │   ├── products.json
│   │   └── coupons.json
│   │
│   ├── src/
│   │   ├── config/
│   │   │   └── env.ts
│   │   │
│   │   ├── controllers/
│   │   │   ├── authController.ts
│   │   │   ├── productController.ts
│   │   │   ├── orderController.ts
│   │   │   ├── couponController.ts
│   │   │   └── locationController.ts
│   │   │
│   │   ├── routes/
│   │   │   ├── authRoutes.ts
│   │   │   ├── productRoutes.ts
│   │   │   ├── orderRoutes.ts
│   │   │   ├── couponRoutes.ts
│   │   │   └── locationRoutes.ts
│   │   │
│   │   ├── services/
│   │   │   ├── authService.ts
│   │   │   ├── productService.ts
│   │   │   ├── orderService.ts
│   │   │   ├── couponService.ts
│   │   │   └── locationService.ts
│   │   │
│   │   ├── middleware/
│   │   │   ├── authenticate.ts
│   │   │   ├── validate.ts
│   │   │   ├── errorHandler.ts
│   │   │   └── notFound.ts
│   │   │
│   │   ├── store/
│   │   │   └── memoryStore.ts
│   │   │
│   │   ├── types/
│   │   │   └── express.d.ts
│   │   │
│   │   ├── utils/
│   │   │   ├── AppError.ts
│   │   │   ├── generateId.ts
│   │   │   └── calculateOrderTotal.ts
│   │   │
│   │   ├── app.ts
│   │   └── server.ts
│   │
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
│
├── shared/
│   ├── types/
│   │   ├── product.ts
│   │   ├── user.ts
│   │   ├── cart.ts
│   │   ├── order.ts
│   │   ├── coupon.ts
│   │   └── api.ts
│   ├── schemas/
│   │   ├── authSchema.ts
│   │   ├── addressSchema.ts
│   │   └── orderSchema.ts
│   └── package.json
│
├── scripts/
│   ├── generateProducts.ts
│   └── validateProducts.ts
│
├── docs/
│   ├── IMPLEMENTATION_PLAN.md
│   ├── PROGRESS.md
│   ├── API_DOCUMENTATION.md
│   └── TEST_CASES.md
│
├── package.json
├── package-lock.json
├── render.yaml
├── .gitignore
└── README.md


Implementation instruction: This represents the final expected structure. Create files only when their respective phases require them. Do not create dozens of empty placeholder files during initialization.

Use npm workspaces for managing frontend, backend and shared packages from the root directory.

7. Data Modelling
7.1 Product dataset
Generate exactly 240 products across 10 categories, satisfying the minimum requirement of 200 products.
Smartphones


30

Laptops


30

Tablets


20

Headphones & Earbuds


30

Smartwatches


20

Cameras


20

Monitors


20

Gaming Accessories


25

Speakers


20

Computer Accessories


25


Total products

240


7.2 Product interface
export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: string;
  shortDescription: string;
  description: string;
  price: number;
  originalPrice?: number;
  images: string[];
  specifications: Record<string, string>;
  stock: number;
  rating: number;
  reviewCount: number;
  popularity: number;
  featured: boolean;
  createdAt: string;
}


Dataset generation instructions
Generate realistic electronics product data with unique names, IDs, descriptions, specifications, prices and relevant images.

Include brands such as Apple, Samsung, Sony, Bose, JBL, Dell, HP, Lenovo, ASUS, Logitech, Canon, Nikon, LG and Acer.

The dataset must satisfy the following rules:
- All 240 products must have unique IDs and slugs.
- Every product must belong to a valid category.
- Prices must be positive and represented in INR.
- originalPrice, when present, must exceed price.
- Ratings must range between 0 and 5.
- Popularity must be numeric.
- Creation dates must be valid ISO date strings.
- Product specifications must be relevant to their categories.
- Product images must load correctly and match the corresponding products.
- Featured products must be distributed across categories.
- Include varied brands and price ranges for meaningful filtering.
- Do not generate 240 nearly identical products by changing only their IDs.
- Stock must remain an internal field and must not be displayed on the product details page.
Prefer locally hosted, appropriately licensed product images or reliable image sources with permission to use them. Include a fallback image for failed image requests.

Generate the dataset using a script where practical, and validate it before frontend integration.
7.3 User interfaces
export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  createdAt: string;
}


Backend-only interface:
export interface StoredUser extends User {
  passwordHash: string;
}


Never return StoredUser directly from an API.
7.4 Cart and wishlist
export interface CartItem {
  productId: string;
  quantity: number;
}

export interface WishlistItem {
  productId: string;
  addedAt: string;
}


Persist product IDs rather than complete product objects. Resolve current product information through the API to avoid stale pricing.
7.5 Delivery address
export interface Address {
  fullName: string;
  email: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  landmark?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}


For this assessment, delivery can be limited to India to simplify postal code validation, delivery calculations and address autofill.
7.6 Order interfaces
export interface OrderItem {
  productId: string;
  name: string;
  image: string;
  unitPrice: number;
  quantity: number;
}

export type DeliveryMethod =
  | "standard"
  | "express";

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  items: OrderItem[];
  address: Address;
  deliveryMethod: DeliveryMethod;
  subtotal: number;
  deliveryCharge: number;
  discount: number;
  total: number;
  couponCode?: string;
  estimatedDeliveryDate: string;
  status: "placed";
  createdAt: string;
}


Use order snapshots so that historical orders retain their original product names and prices.

Do not implement fake shipment status updates. The application only simulates order placement.
7.7 Coupon interface
export interface Coupon {
  code: string;
  type: "percentage" | "fixed";
  value: number;
  minOrderAmount: number;
  maxDiscount?: number;
  expiresAt?: string;
  isActive: boolean;
}


7.8 Standard API response
export interface ApiSuccess<T> {
  success: true;
  message?: string;
  data: T;
}

export interface ApiError {
  success: false;
  message: string;
  errors?: Record<string, string>;
}


All backend APIs must follow a consistent response format.

8. Backend In-Memory Store
Create a dedicated memoryStore.ts module.
export const users = new Map<string, StoredUser>();

export const orders = new Map<string, Order>();


Responsibilities:
- Store registered users.
- Retrieve users by ID or normalized email.
- Prevent duplicate email registration.
- Store successfully placed orders.
- Retrieve orders belonging to authenticated users.
Products and coupons should be loaded from JSON into memory when the application starts.

Do not write registered users or orders into JSON files. This would conflict with the finalized in-memory storage decision.

Use a single running backend instance. Do not enable horizontal scaling with this storage approach.

9. Backend API Contract
9.1 Authentication APIs
Method	Endpoint	Access
POST	/api/auth/register	Public
POST	/api/auth/login	Public
POST	/api/auth/logout	Public
GET	/api/auth/me	Protected

Registration request
{
  "firstName": "Demo",
  "lastName": "User",
  "email": "demo@example.com",
  "phone": "9876543210",
  "password": "Example@123",
  "confirmPassword": "Example@123"
}


Registration flow:
1. Validate request body.
2. Normalize email.
3. Check whether email already exists.
4. Hash password using bcryptjs.
5. Generate user ID.
6. Store user in memory.
7. Return sanitized user details.
8. Redirect frontend to login.
Login request
{
  "email": "demo@example.com",
  "password": "Example@123"
}


Login flow:
1. Validate credentials.
2. Find registered user.
3. Compare password using bcryptjs.
4. Generate JWT containing user ID.
5. Set JWT in an HTTP-only cookie.
6. Return sanitized user information.
7. Update Redux authentication state.
Cookie configuration:
{
  httpOnly: true,
  secure: isProduction,
  sameSite: "lax",
  path: "/",
  maxAge: 24 * 60 * 60 * 1000
}

Authentication middleware must verify both the JWT and whether the corresponding user still exists in the in-memory store.
9.2 Product APIs
Method	Endpoint	Purpose
GET	/api/products	Browse products
GET	/api/products/categories	Retrieve categories
GET	/api/products/brands	Retrieve brands
GET	/api/products/:id	Retrieve individual product
POST	/api/products/batch	Resolve cart/wishlist product IDs


Register static routes such as /categories and /brands before dynamic routes such as /:id.
Product query parameters
Parameter	Example	Purpose
category	smartphones	Category filter
brand	Samsung	Brand filter
minPrice	10000	Minimum price
maxPrice	80000	Maximum price
search	wireless	Product search
sort	price-asc	Sorting
featured	true	Featured products
page	1	Page number
limit	12	Products per page


Example:
GET /api/products?category=smartphones&brand=Samsung&sort=price-asc&page=1&limit=12

Sorting options
Value	Behavior
price-asc	Lowest price first
price-desc	Highest price first
newest	Most recently added first
popularity	Highest popularity first


Final paginated response
{
  "success": true,
  "data": {
    "products": [],
    "pagination": {
      "currentPage": 1,
      "pageSize": 12,
      "totalProducts": 240,
      "totalPages": 20
    }
  }
}

During core implementation, pagination can be disabled and all filtered products returned using the same response structure. Enable actual pagination during the additional browsing phase.
Product processing sequence
9.3 Order APIs
Method	Endpoint	Access
POST	/api/orders	Protected
GET	/api/orders	Protected
GET	/api/orders/:id	Protected


Order creation request
{
  "items": [
    {
      "productId": "PROD-001",
      "quantity": 2
    }
  ],
  "address": {
    "fullName": "Demo User",
    "email": "demo@example.com",
    "phone": "9876543210",
    "addressLine1": "Example Address",
    "city": "Pune",
    "state": "Maharashtra",
    "postalCode": "411044",
    "country": "India"
  },
  "deliveryMethod": "standard",
  "couponCode": "WELCOME10"
}

The frontend must not send authoritative prices, discounts or final totals.

The backend must:
- Validate authenticated user.
- Validate address and cart items.
- Verify product existence.
- Validate requested quantities against internal stock.
- Calculate subtotal using current product prices.
- Calculate delivery charge.
- Validate and calculate coupon discount.
- Calculate final total.
- Generate unique order ID and order number.
- Calculate estimated delivery date.
- Store the order in memory.
- Update in-memory stock after successful order placement.
- Return the completed order.
Prevent duplicate submissions using a disabled submit button while the request is pending. Keep the cart unchanged if the order fails.
9.4 Coupon API
Method	Endpoint	Access
POST	/api/coupons/validate	Protected


The request contains the coupon code and cart product IDs with quantities.

The backend calculates the eligible subtotal and discount.
9.5 Location API
Method	Endpoint	Access
GET	/api/location/reverse	Protected


Example:
GET /api/location/reverse?lat=18.6298&lon=73.7997

This endpoint proxies reverse-geocoding requests and returns normalized address fields.
9.6 Health API
GET /api/health

Response:
{
  "success": true,
  "data": {
    "status": "ok"
  }
}

9.7 HTTP status codes
Code	Usage
200	Successful retrieval or update
201	User or order created
400	Invalid request
401	Authentication required or invalid credentials
403	Unauthorized access
404	Resource not found
409	Duplicate account or unavailable quantity
429	Rate limit exceeded
500	Unexpected server error
503	External service unavailable


10. Redux Toolkit State Management
Use Redux Toolkit for application-wide state. Use React Hook Form for forms and local component state for temporary UI interactions.
10.1 Redux store structure
const store = configureStore({
  reducer: {
    auth: authReducer,
    products: productReducer,
    cart: cartReducer,
    wishlist: wishlistReducer,
    theme: themeReducer,
    orders: orderReducer
  }
});

Create typed hooks:
export type RootState =
  ReturnType<typeof store.getState>;

export type AppDispatch = typeof store.dispatch;

10.2 Slice responsibilities
Slice	State and operations
authSlice	Current user, authentication status, login, register, logout, session restoration
productSlice	Products, categories, brands, pagination, loading and errors
cartSlice	Cart items, add, increment, decrement, remove, clear
wishlistSlice	Saved products, toggle, remove, clear
themeSlice	Light/dark mode, toggle theme
orderSlice	Current order, order history, loading and errors


Use createAsyncThunk for asynchronous API operations.

Use selectors for derived values such as:
selectCartItems
selectCartItemCount
selectCartSubtotal
selectWishlistCount
selectIsAuthenticated

Do not maintain duplicate calculated values in Redux when they can be derived from existing state.
10.3 LocalStorage keys
store:cart:v1
store:wishlist:v1
store:theme:v1

Persistence requirements:
- Initialize relevant Redux slices from LocalStorage.
- Safely handle missing or malformed stored data.
- Persist cart, wishlist and theme changes.
- Keep LocalStorage writes outside Redux reducers.
- Use Redux listener middleware or a store subscription.
- Never persist authentication tokens or password hashes.
- Do not persist checkout addresses unnecessarily.
Cart and wishlist are browser-local, not synchronized across devices. To prevent one account seeing another account's saved items on a shared browser, use user-scoped storage keys for authenticated users and a separate guest key.
11. Frontend Routing
Route	Page	Access
/	Home	Public
/shop	Shop	Public
/products/:id	Product Details	Public
/login	Login	Public
/register	Registration	Public
/profile	User Profile	Protected
/profile/orders	Order History	Protected
/cart	Shopping Cart	Public
/wishlist	Wishlist	Public
/checkout	Checkout	Protected
/orders/:id	Order Confirmation	Protected
*	404 Page	Public


If an unauthenticated customer attempts checkout, redirect them to login and return them to checkout after successful authentication.

Do not clear their cart during this process.
12. Page Wireframes and UI Requirements
12.1 Landing page
Landing page structure

The homepage must include a hero section, category navigation, featured products, promotional banner, store benefits and footer.

All displayed products must come from the backend API.
12.2 Shop page
Final shop layout with filtering, search, sorting and pagination.

Responsive product grid:
Screen	Columns
Mobile	2
Tablet	2–3
Desktop	3–4
Large desktop	4


Use a collapsible filter drawer on mobile.
12.3 Product details page
Home / Audio / Product Details

SONY
WH-1000XM5
Wireless Noise Cancelling Headphones

★★★★★ 4.8 (128)
₹29,990
₹34,990

Exceptional sound. Premium comfort. An immersive listening experience.

Add to Cart
Product Specifications

Connectivity

Bluetooth 5.2

Battery life

Up to 30 hours

Noise cancellation

Active

Illustrative product details page with interactive plus/minus controls.
Strict product details requirements
- Do not display stock count.
- Do not display stock availability badges.
- Do not display a quantity label.
- Do not use a quantity dropdown or editable number input.
- Use only − 1 + controls.
- Increment or decrement by exactly one.
- Minimum selected quantity is one.
- Validate maximum allowed quantity internally.
- Display a helpful notification if the requested quantity cannot be added.
12.4 Shopping cart page
Shopping Cart
2 products in your cart

Wireless Headphones

Sony

−　1　+

₹29,990
Wireless Mouse

Logitech

−　1　+

₹4,999
Continue Shopping

Clear Cart

Order Summary

Subtotal

₹34,989

Delivery calculated at checkout

Checkout

Illustrative cart layout.
12.5 Checkout page
The initial checkout must be a single validated form. Convert it into a multi-step checkout only during the enhancement phase.
Delivery Address
Use my current location

Address Line 1

Address Line 2 (Optional)

Continue to Delivery

Order Summary

Subtotal

₹34,989

Delivery

₹0

Discount

₹0
₹34,989

Coupon code

Enhanced checkout wireframe with address autofill and stepper.
12.6 Remaining page requirements
Page	Required elements
Login	Email, password, submit, registration link
Register	Name, email, phone, password, confirm password
Profile	Registered details, order history, logout
Wishlist	Saved products, remove, add to cart, clear all
Confirmation	Success message, order number, items, total, delivery address
Order History	Previous orders, dates, totals, order details
404	Illustration, error message, return home button


13. Phase-wise Implementation Plan
The following phases must be executed sequentially.
Implementation sequence
Stage A – Mandatory Core Functionality
Phase 01 – Project Initialization
Objective: Establish a working full-stack development environment.
Implementation tasks
Initialize Git and npm workspaces. Create the frontend using Vite with React and TypeScript. Initialize the backend with Express and TypeScript.

Install the foundational dependencies.

Frontend:
npm install @reduxjs/toolkit react-redux \
react-router-dom axios react-hook-form \
zod @hookform/resolvers \
@fortawesome/fontawesome-svg-core \
@fortawesome/free-solid-svg-icons \
@fortawesome/free-regular-svg-icons \
@fortawesome/react-fontawesome

Tailwind CSS:
npm install tailwindcss @tailwindcss/vite

Backend:
npm install express dotenv bcryptjs \
jsonwebtoken cookie-parser zod

Backend development dependencies:
npm install -D typescript tsx \
@types/node @types/express \
@types/jsonwebtoken @types/cookie-parser

Root development dependency:
npm install -D concurrently

Configure Tailwind using its Vite integration. Configure frontend and backend TypeScript settings, shared workspace imports, root scripts and .gitignore.

Use a consistent backend module system, preferably Node ESM with TypeScript NodeNext settings.
Development ports
Service	Port
Frontend	5173
Backend	5000


Configure Vite to proxy /api requests to the backend.
server: {
  proxy: {
    "/api": {
      target: "http://localhost:5000",
      changeOrigin: true
    }
  }
}

Use relative API paths throughout the frontend.
Acceptance criteria
- Both applications start using a root development command.
- React renders successfully.
- Tailwind utilities work.
- /api/health returns a successful response.
- Frontend can communicate with backend.
- TypeScript compilation succeeds.
- No database is configured.
Git commit: chore: initialize full stack project
Phase 02 – Product Dataset and Backend
Objective: Build the complete product catalogue and product APIs.
Implementation tasks
Create shared product types, product generation script, 240-product JSON dataset, dataset validation script, product service, product controller and product routes.

Implement:
- Retrieve all products.
- Retrieve product by ID.
- Retrieve categories and brands.
- Filter by category, brand and price.
- Retrieve featured products.
- Retrieve products by a batch of IDs.
- Handle invalid product IDs.
- Validate filter parameters.
Keep search, sorting and pagination reserved for Phase 09.
Acceptance criteria
- Exactly 240 valid products exist.
- All products are served through the API.
- Category, brand and price filters work individually and together.
- Invalid product IDs return 404.
- Invalid query parameters return 400.
- No product data is hard-coded in frontend components.
- Product images have valid sources and fallback handling.
Git commit: feat: implement product dataset and catalogue APIs
Phase 03 – Design System and Shared Layout
Objective: Establish the Noir & Ruby visual identity.
Implementation tasks
Configure the color tokens, typography, spacing, responsive breakpoints and shared Tailwind styles.

Build reusable components:
Component	Responsibility
Button	Primary, secondary and outline variants
Input	Labels, input fields and validation errors
Loader	Basic loading state
ErrorState	Error message and retry
QuantityControl	Plus/minus controls
Navbar	Main navigation
Footer	Brand and navigation information
MainLayout	Shared page structure
MobileMenu	Responsive navigation


Build the landing page with hero, categories, featured products, promotional banner and store benefits.

Use the product API for featured products.

Do not implement dark mode, sticky navigation or animations yet, but prepare semantic tokens to support them later.
Acceptance criteria
- Landing page looks like a premium electronics store.
- Noir & Ruby palette is applied consistently.
- Shared layout works on mobile and desktop.
- Navbar and footer are reusable.
- Featured products load through the API.
- Loading and error states exist.
Git commit: feat: establish design system and landing page
Phase 04 – Product Browsing
Objective: Complete the shop and individual product details pages.
Implementation tasks
Create the product Redux slice, typed Redux hooks, Axios instance and product service.

Build the shop page with category, brand and price filters, product cards, product grid and basic loading/error states.

Build the product details page with image gallery, product name, brand, description, price, specifications and plus/minus controls.

Prepare Add to Cart buttons for integration in Phase 06. Until then, do not present a non-functional button as completed functionality.
Acceptance criteria
- Users can browse all products.
- Filters correctly update displayed products.
- Product cards navigate to the correct details page.
- Product details are fetched through the API.
- Invalid product URLs display an appropriate error.
- No stock information is visible.
- Quantity changes only by one using plus/minus controls.
- Product layouts are responsive.
Git commit: feat: implement product browsing and details
Phase 05 – Authentication and Profile
Objective: Implement the mandatory account functionality.
Implementation tasks
Create authentication schemas, user types, memory store, bcrypt password hashing, JWT generation, authentication middleware and authentication APIs.

Frontend implementation includes:
- Authentication Redux slice.
- Login page.
- Registration page.
- React Hook Form with Zod validation.
- ProtectedRoute component.
- Profile page.
- Logout.
- Session restoration through /api/auth/me.
- Login redirection for protected routes.
Authentication flow
Acceptance criteria
- New users can register and immediately log in.
- Duplicate registration returns a clear message.
- Incorrect credentials return a clear message.
- Passwords are hashed.
- Authentication survives a browser refresh while the server session remains valid.
- Profile is protected.
- Logout removes the authentication cookie.
- Password hashes never appear in API responses.
- An expired token or missing in-memory user redirects appropriately to login.
Git commit: feat: implement authentication and protected profile
Phase 06 – Shopping Cart
Objective: Implement globally accessible shopping cart functionality.
Redux actions
addToCart
incrementQuantity
decrementQuantity
removeFromCart

Prepare clearCart internally because successful checkout will require it. Expose its UI button later.
Implementation tasks
Create cart Redux slice, LocalStorage persistence, cart selectors, CartItem component, CartSummary component and CartPage.

Connect Add to Cart buttons on product cards and details pages.

Behavior:
- Adding a new product creates a cart item.
- Adding an existing product increases its quantity.
- Plus increments by one.
- Minus decrements by one.
- Minimum quantity is one.
- Removal uses a separate remove action.
- Subtotal updates automatically.
- Cart survives browser refresh.
- Guest cart is preserved when logging in.
- Checkout requires authentication.
Acceptance criteria
- Products can be added from different pages.
- Cart state remains consistent throughout the application.
- Duplicate products are combined correctly.
- Quantities update correctly.
- Removing items recalculates totals.
- Empty cart cannot proceed to checkout.
- Cart persists after refresh.
Git commit: feat: implement Redux shopping cart and persistence
Phase 07 – Checkout and Order Placement
Objective: Complete the end-to-end purchase workflow.
Implementation tasks
Create address validation schema, order types, order service, order controller and protected order APIs.

Implement a single-page checkout form using React Hook Form.

Prefill name, email and phone using authenticated profile information.

Use standard delivery by default. Do not implement coupons, delivery options, geolocation or the checkout stepper yet.
Validation rules
Field	Validation
Full name	Required, reasonable length
Email	Valid email format
Phone	Valid 10-digit Indian phone number
Address line 1	Required
Address line 2	Optional
Landmark	Optional
City	Required
State	Required
Postal code	Valid six-digit Indian PIN format
Country	India
Cart items	Non-empty
Quantity	Positive integer within available stock


Generate an internal unique ID using crypto.randomUUID().

Calculate order totals on the backend. Use integer paise or explicit rounding to avoid floating-point currency errors.

Save successful orders in memory and display an order confirmation page.
Acceptance criteria
- Checkout is protected.
- Invalid fields display helpful messages.
- Invalid orders cannot be placed.
- Backend independently validates the request.
- Backend calculates authoritative prices.
- Successful orders are stored in memory.
- Confirmation displays ordered items and final total.
- Cart clears only after successful order placement.
- Failed requests preserve cart and checkout data.
Git commit: feat: implement validated checkout and order placement
Phase 08 – Core Testing and Initial Deployment
Objective: Complete and deploy all mandatory assessment requirements before adding enhancements.
Implementation tasks
Test the complete customer journey:

Test backend APIs independently using Postman.

Configure production builds and deploy frontend and backend together on Render.

Verify all functionality on the deployed website, including authentication cookies, API communication, product images and nested frontend routes.
Mandatory milestone
Core application completion gate

All mandatory functionality must work locally and on Render before Phase 09 begins.

Git commit: feat: complete and deploy mandatory store functionality
Stage B – Additional Functionality
Phase 09 – Enhanced Product Browsing
Objective: Improve product discovery across the 240-product catalogue.
Features to implement
Feature	Implementation
Product search	Case-insensitive search across name, brand, category and description
Search debounce	Approximately 300 milliseconds
Price sorting	Low to high and high to low
Newest sorting	Descending creation date
Popularity sorting	Descending popularity score
Pagination	Backend-driven, 12 products per page
Total product count	Count after filtering, before pagination
Reset pagination	Return to page 1 when filters/search/sort change
Scroll behavior	Scroll to product listing top on page change
Skeleton loaders	Product card placeholders
Star ratings	Display rating and review count


Use URL query parameters as the source of truth for search, filters, sorting and pagination.

Example:
/shop?category=laptops&sort=price-asc&page=2

Cancel obsolete requests or ignore stale responses when users rapidly change search or filter values.
Acceptance criteria
- Search, filtering and sorting work together.
- Pagination returns correct results.
- Unfiltered catalogue has 20 pages at 12 products per page.
- Filter changes reset the current page.
- Browser back/forward navigation preserves filter state.
- Empty search results display a helpful message.
- Skeletons appear during product fetching.
- Ratings render correctly.
Git commit: feat: add product search sorting pagination and ratings
Phase 10 – Wishlist, Cart Enhancements and Notifications
Objective: Improve shopping convenience and feedback.

Install:
npm install react-hot-toast

Configure one global Toaster component.
Wishlist implementation
Create wishlistSlice, wishlist selectors, LocalStorage persistence and WishlistPage.

Provide heart icons on product cards and details pages.

Wishlist actions:
toggleWishlist
removeFromWishlist
clearWishlist

Cart enhancements
Implement:
- Clear cart button.
- Confirmation dialog before clearing cart.
- Live navbar cart count.
- Continue shopping button.
- Empty cart illustration.
- Empty wishlist illustration.
- Remove all wishlist items with confirmation.
- Add wishlist products directly to cart.
The navbar cart count must represent the sum of item quantities, not just distinct products.
Toast notification events
Event	Message example
Add to cart	Added to your cart
Remove item	Item removed
Clear cart	Your cart has been cleared
Add to wishlist	Saved to your wishlist
Remove wishlist item	Removed from wishlist
Login success	Welcome back
Registration success	Account created successfully
Invalid coupon	This coupon is not valid
Order success	Your order has been placed
API failure	Unable to complete request


Field validation errors must remain inline. Do not replace them with toast notifications.
Acceptance criteria
- Wishlist persists after refresh.
- Wishlist icons reflect current saved state.
- Duplicate wishlist entries are prevented.
- Clear actions require confirmation.
- Cart count updates immediately.
- Empty states contain relevant navigation.
- Toast notifications appear once per action.
Git commit: feat: implement wishlist cart enhancements and notifications
Phase 11 – Enhanced Checkout and Coupons
Objective: Upgrade checkout into a complete multi-step experience.
Checkout stepper
Use one React Hook Form instance across the checkout steps. Validate relevant fields using trigger() before advancing.

Preserve entered data when navigating backward.
Delivery options
Method	Charge	Estimated duration
Standard	₹49	5 calendar days
Express	₹149	2 calendar days


Standard delivery is free for orders with a subtotal of ₹5,000 or more before coupon discounts.

These are simulated delivery rules.

Calculate estimated delivery dates on the backend using the order creation date and selected delivery method.
Coupon dataset
Code	Discount	Minimum subtotal	Maximum discount
WELCOME10	10%	₹1,000	₹1,000
TECH500	₹500	₹5,000	₹500
PREMIUM15	15%	₹15,000	₹3,000


Coupon behavior:
- Normalize coupon codes to uppercase.
- Validate active status and expiry.
- Validate minimum order amount.
- Apply maximum discount limits.
- Allow only one coupon per order.
- Allow users to remove applied coupons.
- Revalidate coupons whenever cart contents change.
- Never allow a negative order total.
Order total calculation
Subtotal = Sum of product price × quantity

Discount = Validated coupon discount

Total = Subtotal + Delivery Charge - Discount

Interactive calculation example
Checkout calculation reference
Cart subtotal (₹)

[Input value unavailable]

Delivery method

Standard delivery

Express delivery

Coupon
- No coupon
- WELCOME10
- TECH500
- PREMIUM15
  Current selection unavailable.
Subtotal

Delivery charge

Coupon discount

−
Final total

Reference implementation of the proposed checkout pricing rules.
Order number generation
Keep the full UUID as the internal order ID. Generate a separate readable order number, for example:
ORD-20261207-A8F32C91

Generate the suffix using secure random bytes and check for collisions.
Acceptance criteria
- Checkout steps cannot bypass validation.
- Back navigation preserves form values.
- Delivery charges calculate correctly.
- Estimated delivery date is displayed.
- Valid coupons apply correctly.
- Invalid coupons display clear errors.
- Order totals are independently verified by the backend.
- Unique order numbers appear on confirmation.
- Continue shopping button is available.
Git commit: feat: implement checkout stepper coupons and delivery options
Phase 12 – Geolocation-Powered Address Autofill
Objective: Allow users to autofill delivery address fields using their current location.
Implementation workflow
Use:
navigator.geolocation.getCurrentPosition()

Use OpenStreetMap Nominatim as the proposed reverse-geocoding provider for low-volume assessment usage.

The backend must respect the provider's usage policy, attribution requirements and rate limits. Cache appropriate lookup results and identify the application in requests.

Use React Hook Form:
setValue("city", city);
setValue("state", state);
setValue("postalCode", postalCode);

Autofill only fields supported by the returned address.
Error handling
Situation	Expected behavior
Permission denied	Continue with manual entry
Location unavailable	Display helpful message
Request timeout	Allow retry
Geocoding service unavailable	Manual address entry
Incomplete address	Populate available fields only
Location outside India	Explain delivery restriction


Do not automatically request location when the checkout page opens. Request permission only after the user explicitly clicks the location button.

Do not treat the returned address as guaranteed accurate. Users must review it before proceeding.
Acceptance criteria
- Location button requests permission correctly.
- Reverse-geocoding endpoint validates coordinates.
- Available address fields are populated.
- Users can edit autofilled fields.
- Manual entry always remains available.
- Location errors do not block checkout.
- Feature works on the HTTPS-deployed website.
Git commit: feat: add geolocation powered delivery address autofill
Phase 13 – Order History
Objective: Allow authenticated customers to view previously placed orders.
Implementation tasks
Implement GET /api/orders to retrieve orders belonging to the authenticated user.

Sort orders by creation date, newest first.

Create the order history section in the profile page.

Each order should display:
Field	Example
Order number	ORD-20261207-A8F32C91
Order date	7 December 2026
Product images	Ordered products
Total items	3
Total amount	₹34,989
Status	Order placed
Estimated delivery	12 December 2026
Action	View order details


Implement loading, error and empty states.

Ensure a user cannot retrieve another user's order by changing the order ID in the URL.
Acceptance criteria
- Newly placed orders appear in order history.
- Orders are sorted newest first.
- Previous order details are accurate.
- Order history is restricted to the current user.
- Empty order history displays a helpful message.
- Order history remains available while the backend process remains running.
Git commit: feat: implement authenticated order history
Phase 14 – Theme and UI Enhancements
Objective: Complete the remaining usability and visual enhancements.
Dark/light mode
Implement themeSlice, theme toggle and LocalStorage persistence.

Apply Tailwind's class-based dark mode using the selected Tailwind version's configuration mechanism.

Update the root document class when theme changes.

Apply semantic color tokens consistently across all pages, including forms, dropdowns, dialogs, error states and skeletons.
Additional UI features
Feature	Implementation
Sticky navbar	Tailwind sticky positioning
Back to top	Show after approximately 400px of scrolling
Password visibility	Toggle input type with Font Awesome eye icons
Hover image zoom	Subtle scale transition
Smooth transitions	Approximately 150–300ms
404 page	React Router wildcard route
Empty illustrations	Local SVG or appropriately licensed assets
Mobile navigation	Responsive drawer or menu


Use Font Awesome consistently. Do not mix icon libraries.
Acceptance criteria
- Dark and light themes work on every page.
- Theme preference persists after refresh.
- Navbar remains visible while scrolling.
- Back to top scrolls smoothly.
- Password visibility toggles correctly.
- Invalid frontend routes show the custom 404 page.
- Hover effects do not cause layout shifts.
- Mobile navigation works correctly.
Git commit: feat: implement theme and UI usability enhancements
Stage C – Finalization
Phase 15 – Framer Motion and Visual Polish
Objective: Add subtle, premium animations without compromising usability.

Install:
npm install framer-motion

Use Framer Motion only where animation provides meaningful visual feedback.
Element	Animation
Hero content	Subtle fade and upward entrance
Product cards	Gentle entrance animation
Cart icon	Brief scale animation when product is added
Mobile menu	Smooth opening and closing
Filter drawer	Slide transition
Confirmation	Success icon animation
Wishlist heart	Small scale feedback
Modal	Fade and scale transition


Animation guidelines:
- Prefer opacity and transform animations.
- Keep most transitions below 300ms.
- Avoid continuous decorative animations.
- Do not animate all 240 products simultaneously.
- Do not delay page interaction.
- Respect prefers-reduced-motion.
- Do not replace existing functional logic.
Acceptance criteria
- Animations are smooth and consistent.
- Cart icon animates only when appropriate.
- No layout shifts or interaction delays.
- Mobile performance remains acceptable.
- Reduced-motion preferences are respected.
Git commit: feat: add subtle motion and premium visual polish
Phase 16 – Final Testing and Production Deployment
Objective: Verify that the entire application is production-ready for assessment submission.
Functional testing matrix
ID	Test	Expected result
T01	Register valid user	Account created
T02	Duplicate email	Registration rejected
T03	Invalid registration fields	Inline errors
T04	Correct login	Authenticated session
T05	Incorrect password	Clear error
T06	Refresh after login	Session restored
T07	Logout	Session cleared
T08	Access protected page	Redirect to login
T09	Fetch product catalogue	240 products available
T10	Filter by category	Correct category results
T11	Filter by brand and price	Combined results
T12	Search products	Matching results
T13	Sort price ascending	Correct order
T14	Sort price descending	Correct order
T15	Sort newest	Correct date order
T16	Sort popularity	Correct popularity order
T17	Change page	Correct products displayed
T18	Change filters on page 3	Reset to page 1
T19	Invalid product ID	Error state
T20	Add product twice	Quantity increases
T21	Increment/decrement	Changes by one
T22	Refresh cart	Items preserved
T23	Remove cart item	Total recalculated
T24	Clear cart	All items removed
T25	Wishlist toggle	Correct saved state
T26	Refresh wishlist	Saved items preserved
T27	Clear wishlist	All saved items removed
T28	Empty checkout	Order prevented
T29	Invalid address	Validation errors
T30	Deny location permission	Manual entry available
T31	Allow location permission	Address fields autofilled
T32	Valid coupon	Correct discount
T33	Invalid coupon	Clear error
T34	Coupon minimum not met	Coupon rejected
T35	Modify cart after coupon	Coupon revalidated
T36	Standard delivery	Correct charge and date
T37	Express delivery	Correct charge and date
T38	Place valid order	Order created
T39	Failed order request	Cart preserved
T40	Successful order	Cart cleared
T41	View order history	Correct user's orders
T42	Access another user's order	Access rejected
T43	Toggle theme	Correct appearance
T44	Refresh theme	Preference preserved
T45	Invalid frontend route	Custom 404 page
T46	Backend unavailable	Error and retry state
T47	Mobile layout	No horizontal overflow
T48	Broken product image	Fallback displayed
T49	Tampered frontend price	Backend price used
T50	Server restart	Lost session handled gracefully


Responsive testing widths
Test at approximately 375px, 390px, 768px, 1024px, 1440px and 1920px.
Security checks
Ensure request validation, password hashing, secure cookies in production, rate limiting for authentication and geolocation endpoints, protected order access, safe error responses and environment variable management.

For authenticated state-changing requests, enforce same-origin request checks or appropriate CSRF protection in addition to cookie settings.

Do not commit .env, authentication secrets or real customer information.

Git commit: fix: resolve integration security and responsive issues
14. Single-Platform Deployment Configuration
14.1 Deployment architecture
Deploy the complete project as one Render Web Service.

GitHub Repository

Frontend + Backend + Shared Package
Render Web Service
Express Server

Single Node.js process

React Build

Static frontend

REST APIs

/api/*

JSON + In-memory Store

No external database

Single Public HTTPS URL
14.2 Production server requirements
Express must serve API routes first, then the compiled React frontend.

The middleware sequence should be:
Request parsing
    ↓
Cookie parsing
    ↓
Security and validation middleware
    ↓
API routes
    ↓
Unknown API route handler
    ↓
Static frontend assets
    ↓
React SPA fallback
    ↓
Centralized error handler

The SPA fallback must return index.html for valid frontend navigation requests without intercepting API errors or missing asset requests.

Use absolute filesystem paths resolved from the application location.

Ensure product JSON files and shared packages are available in the production build.
14.3 Root scripts
Configure scripts equivalent to:
{
  "scripts": {
    "dev": "concurrently \"npm run dev -w backend\" \"npm run dev -w frontend\"",
    "build": "npm run build -w shared && npm run build -w frontend && npm run build -w backend",
    "start": "npm run start -w backend",
    "typecheck": "npm run typecheck --workspaces --if-present"
  }
}

Workspace names and scripts must match the actual package configuration.
14.4 Environment variables
PORT=5000
NODE_ENV=development
JWT_SECRET=replace_with_secure_secret

On Render, use the platform-provided PORT and configure a strong JWT secret through environment settings.
14.5 Render configuration
Proposed configuration:
Setting	Value
Service type	Web Service
Runtime	Node
Root directory	Repository root
Build command	npm ci && npm run build
Start command	npm start
Health check path	/api/health
Instance count	1


Use a supported Node.js LTS version consistently in local development and production.
Deployment limitation
Render's free or sleeping service configurations may restart or suspend the backend. An always-running configuration is preferable for the assessment demonstration if available within budget.

Regardless of the hosting plan, in-memory data cannot survive a process restart. This limitation must be documented clearly.

Do not introduce a second deployment platform or a database to solve this limitation.
Phase 17 – Documentation and Viva Preparation
Objective: Make the project easy to run, evaluate and explain.
README structure
1. Project Title
2. Project Overview
3. Features
4. Technology Stack
5. System Architecture
6. Folder Structure
7. Installation Instructions
8. Environment Variables
9. Running Locally
10. API Documentation
11. Production Deployment
12. Screenshots
13. Known Limitations
14. Future Enhancements
15. Live Website Link

Additional documentation
File	Content
IMPLEMENTATION_PLAN.md	This master plan
PROGRESS.md	Phase completion status
API_DOCUMENTATION.md	Endpoints, request bodies and responses
TEST_CASES.md	Functional and deployment test results
.env.example	Required environment variables


Viva preparation topics
Be prepared to explain React components, Redux Toolkit, slices, reducers, selectors, async thunks, React Hook Form, Zod, REST APIs, Express middleware, JWT, bcrypt, HTTP-only cookies, LocalStorage, in-memory storage, pagination, filtering, reverse geocoding, responsive Tailwind styling and deployment architecture.

Git commit: docs: complete project documentation and submission
15. Implementation Progress Tracker
Use this tracker to monitor development. The LLM should maintain an equivalent persistent tracker inside docs/PROGRESS.md.

Overall progress
/17
Core functionality
/8
[Copy progress as Markdown]
16. Definition of Done
The project is considered complete when:
- All mandatory assessment requirements are implemented.
- At least 200 products are available through backend APIs.
- The Noir & Ruby design system is consistently applied.
- Authentication, cart and checkout work end to end.
- All implemented additional features work correctly.
- No real database is used.
- No passwords or JWTs are stored in LocalStorage.
- No TypeScript compilation errors exist.
- Production builds succeed.
- No major browser console errors exist.
- Loading, empty and error states are handled.
- Responsive layouts work correctly.
- The complete application is deployed on one Render service.
- README and API documentation are complete.
- The final Git commit is made within the assessment deadline.
- The developer can explain the architecture and implementation during the viva.