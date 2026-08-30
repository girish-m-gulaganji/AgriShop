# AgriSupply — Task Tracker

## Phase 1: Fix Critical Bugs ✅
- [x] Bug 1: Fix payment verification always returning `success: true`
- [x] Bug 2: Wire Razorpay checkout modal into `cart.js` (Razorpay flow with COD fallback)
- [x] Bug 3: Fix `deploy.ps1` to start Spring Boot in non-Docker mode
- [x] Bug 4: Fix API port mismatch (`8080` → `8081`) in `shop.js`
- [x] Bug 5: Fix seller dashboard product persistence from `localStorage`
- [x] Bug 6: Add missing `<title>` tag to `product.html`

## Phase 2: Unify Backends ✅
- [x] Installed `http-proxy-middleware` in Node.js backend
- [x] Configured reverse proxy in `server.js` forwarding `/api/*` to Spring Boot
- [x] Updated all frontend files (`admin-dashboard.html`, `seller-dashboard.html`, `shop.js`) to use clean relative `/api/*` endpoints
- [x] Verified Node.js routes take precedence and unhandled routes return graceful 502 with startup hint

## Phase 3: Wire Up Delivery Portal ✅
- [x] Created `js/delivery.js` controller supporting shipment filters, search, and live status
- [x] Connected to Spring Boot `/api/deliveries` with robust local fallback
- [x] Added interactive Proof of Delivery (POD) 4-digit OTP modal verification
- [x] Upgraded `delivery-portal.html` with responsive status counters and GPS map links

## Phase 4: Complete Order Flow End-to-End ✅
- [x] Integrated order confirmation, PDF Tax Invoice generation with exact purchased items
- [x] Synchronized order history into Delivery Agent queue and slide-out modal
- [x] Verified end-to-end checkout flow for both Razorpay UPI and Cash on Delivery (COD)

## Phase 5: Security & Production Readiness
- [ ] Add JWT session tokens or secure cookie sessions
- [ ] Add basic rate limiting to `/login` and `/signup`
- [ ] Input validation & sanitization on authentication endpoints

## Phase 6: Deployment & Git Setup
- [ ] Initialize Git repository
- [ ] Create clean `.gitignore`
- [ ] Verify Docker Compose and native deployment configurations
