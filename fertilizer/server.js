require('dotenv').config();
const express = require('express');
const path = require('path');
const crypto = require('crypto');
const { Pool } = require('pg');
const Razorpay = require('razorpay');
const bcrypt = require('bcryptjs');
const { createProxyMiddleware } = require('http-proxy-middleware');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware to parse incoming form data (URL-encoded & JSON)
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Serve static frontend files from current directory
app.use(express.static(path.join(__dirname)));

// ==========================================
// RAZORPAY CLIENT
// ==========================================
const razorpayKeyId = process.env.RAZORPAY_KEY_ID;
const razorpayKeySecret = process.env.RAZORPAY_KEY_SECRET;

if (!razorpayKeyId || !razorpayKeySecret || razorpayKeyId.includes('xxxx')) {
    console.warn('⚠️ RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET are set to default or placeholder values.');
}

const razorpay = new Razorpay({
    key_id: razorpayKeyId || 'rzp_test_placeholder',
    key_secret: razorpayKeySecret || 'placeholder_secret',
});

// ==========================================
// FALLBACK IN-MEMORY DATASET & DB SETUP
// ==========================================
const initialProducts = [
    { product_id: 1, product_name: 'NPK 19-19-19', brand: 'GrowMax', price: 650.00, original_price: 799.00, weight_size: '5 kg', image_url: 'https://images.unsplash.com/photo-1628352081506-83c43123ed6d?auto=format&fit=crop&w=600&q=80', tags: 'Chemical', is_bestseller: true, is_new: false },
    { product_id: 2, product_name: 'Organic Compost', brand: 'NatureFarm', price: 1200.00, original_price: 1499.00, weight_size: '25 kg', image_url: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=600&q=80', tags: 'Organic', is_bestseller: true, is_new: false },
    { product_id: 3, product_name: 'Liquid Nitro Boost', brand: 'AquaGrow', price: 480.00, original_price: 560.00, weight_size: '1 L', image_url: 'https://images.unsplash.com/photo-1615811361523-6bd03d7748e7?auto=format&fit=crop&w=600&q=80', tags: 'Liquid', is_bestseller: false, is_new: true },
    { product_id: 4, product_name: 'Granular Potash', brand: 'SoilKing', price: 890.00, original_price: 990.00, weight_size: '10 kg', image_url: 'https://images.unsplash.com/photo-1592417817098-8f3d6eb19655?auto=format&fit=crop&w=600&q=80', tags: 'Granular', is_bestseller: false, is_new: false },
    { product_id: 5, product_name: 'Vermicompost Mix', brand: 'BioBloom', price: 540.00, original_price: 620.00, weight_size: '8 kg', image_url: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=600&q=80', tags: 'Organic', is_bestseller: false, is_new: true },
    { product_id: 6, product_name: 'DAP Fertilizer', brand: 'CropShield', price: 1650.00, original_price: 1899.00, weight_size: '50 kg', image_url: 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?auto=format&fit=crop&w=600&q=80', tags: 'Chemical', is_bestseller: false, is_new: false },
    { product_id: 7, product_name: 'Bio-Mildew Fungicide Shield', brand: 'VitiProtect', price: 720.00, original_price: 850.00, weight_size: '1 kg', image_url: 'https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?auto=format&fit=crop&w=600&q=80', tags: 'Fungicide', is_bestseller: true, is_new: true },
    { product_id: 8, product_name: 'Chelated Micronutrient Combo', brand: 'NutriMax', price: 590.00, original_price: 699.00, weight_size: '500 g', image_url: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=600&q=80', tags: 'Micronutrient', is_bestseller: true, is_new: false },
    { product_id: 9, product_name: 'Neem Oil Bio-Insecticide (10K PPM)', brand: 'GreenShield', price: 420.00, original_price: 499.00, weight_size: '1 L', image_url: 'https://images.unsplash.com/photo-1615811361523-6bd03d7748e7?auto=format&fit=crop&w=600&q=80', tags: 'Insecticide', is_bestseller: true, is_new: true },
    { product_id: 10, product_name: 'Seaweed Extract Bio-Stimulant', brand: 'OceanBoost', price: 680.00, original_price: 799.00, weight_size: '1 L', image_url: 'https://images.unsplash.com/photo-1615811361523-6bd03d7748e7?auto=format&fit=crop&w=600&q=80', tags: 'Bio-Stimulant', is_bestseller: true, is_new: true },
    { product_id: 11, product_name: 'Calcium Nitrate + Boron', brand: 'FruitShield', price: 950.00, original_price: 1150.00, weight_size: '5 kg', image_url: 'https://images.unsplash.com/photo-1628352081506-83c43123ed6d?auto=format&fit=crop&w=600&q=80', tags: 'Chemical', is_bestseller: false, is_new: true },
    { product_id: 12, product_name: 'Humic Acid Soil Conditioner', brand: 'TerraRich', price: 780.00, original_price: 899.00, weight_size: '5 kg', image_url: 'https://images.unsplash.com/photo-1592417817098-8f3d6eb19655?auto=format&fit=crop&w=600&q=80', tags: 'Organic', is_bestseller: false, is_new: false }
];

let fallbackUsers = [];
let dbConnected = false;

const isDbUrlPlaceholder = process.env.DATABASE_URL && process.env.DATABASE_URL.includes('user:password');
const dbConnectionString = isDbUrlPlaceholder ? null : process.env.DATABASE_URL;

const pool = dbConnectionString
    ? new Pool({
        connectionString: dbConnectionString,
        ssl: process.env.DB_SSL === 'false' ? false : { rejectUnauthorized: false },
    })
    : new Pool({
        user: process.env.DB_USER || 'postgres',
        host: process.env.DB_HOST || 'localhost',
        database: process.env.DB_NAME || 'fertishop',
        password: process.env.DB_PASSWORD || 'root',
        port: process.env.DB_PORT || 5432,
    });

async function initDb() {
    try {
        const client = await pool.connect();
        dbConnected = true;
        console.log('✅ Connected to PostgreSQL Database ("fertishop")');

        await client.query(`
            CREATE TABLE IF NOT EXISTS users (
                user_id SERIAL PRIMARY KEY,
                full_name VARCHAR(150) NOT NULL,
                email VARCHAR(150) UNIQUE NOT NULL,
                mobile VARCHAR(20),
                password VARCHAR(255) NOT NULL,
                created_at TIMESTAMP DEFAULT NOW()
            );
        `);

        await client.query(`
            CREATE TABLE IF NOT EXISTS products (
                product_id SERIAL PRIMARY KEY,
                product_name VARCHAR(150) NOT NULL,
                brand VARCHAR(100),
                price NUMERIC(10, 2) NOT NULL,
                original_price NUMERIC(10, 2),
                weight_size VARCHAR(50),
                image_url TEXT,
                tags VARCHAR(100),
                is_bestseller BOOLEAN DEFAULT FALSE,
                is_new BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT NOW()
            );
        `);

        const countRes = await client.query('SELECT COUNT(*) FROM products');
        if (parseInt(countRes.rows[0].count, 10) === 0) {
            for (const p of initialProducts) {
                await client.query(
                    `INSERT INTO products (product_name, brand, price, original_price, weight_size, image_url, tags, is_bestseller, is_new)
                     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
                    [p.product_name, p.brand, p.price, p.original_price, p.weight_size, p.image_url, p.tags, p.is_bestseller, p.is_new]
                );
            }
            console.log('🌱 Seeded initial products into PostgreSQL.');
        }

        client.release();
    } catch (err) {
        dbConnected = false;
        console.warn('⚠️ PostgreSQL connection not available. Running with in-memory fallback store:', err.message);
    }
}

initDb();

// ==========================================
// 1. ROOT PATH & STATIC HTML ROUTES
// ==========================================
app.get('/', (req, res) => {
    res.redirect('/shop.html');
});

app.get('/signup', (req, res) => {
    res.sendFile(path.join(__dirname, 'signup.html'));
});

app.get('/register', (req, res) => {
    res.sendFile(path.join(__dirname, 'signup.html'));
});

app.get('/cart', (req, res) => {
    res.sendFile(path.join(__dirname, 'cart.html'));
});

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'login.html'));
});

// Simple In-Memory Rate Limiter for Auth Routes
const authRateLimitMap = new Map();
const authRateLimiter = (req, res, next) => {
    const ip = req.ip || req.connection.remoteAddress || 'unknown';
    const now = Date.now();
    const windowMs = 60 * 1000; // 1 minute
    const maxRequests = 20;

    const record = authRateLimitMap.get(ip);
    if (!record || now > record.resetTime) {
        authRateLimitMap.set(ip, { count: 1, resetTime: now + windowMs });
        return next();
    }

    if (record.count >= maxRequests) {
        return res.status(429).send("Too many authentication attempts. Please wait a moment and try again.");
    }

    record.count++;
    next();
};

// ==========================================
// 2. SIGNUP / REGISTER LOGIC
// ==========================================
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const handleSignup = async (req, res) => {
    let { full_name, email, mobile, password, confirm_password } = req.body;

    full_name = (full_name || '').trim();
    email = (email || '').trim().toLowerCase();
    mobile = (mobile || '').trim();

    if (!full_name || !email || !password) {
        return res.status(400).send("Full Name, Email, and Password are required.");
    }

    if (!emailRegex.test(email)) {
        return res.status(400).send("Please provide a valid email address.");
    }

    if (password.length < 6) {
        return res.status(400).send("Password must be at least 6 characters long.");
    }

    if (password !== confirm_password) {
        return res.status(400).send("Passwords do not match. Please go back and try again.");
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        if (dbConnected) {
            const sqlQuery = `INSERT INTO users (full_name, email, mobile, password) VALUES ($1, $2, $3, $4)`;
            await pool.query(sqlQuery, [full_name, email, mobile, hashedPassword]);
            console.log("📝 Registered user in PostgreSQL with hashed password:", { full_name, email });
            return res.redirect('/shop.html');
        } else {
            const existing = fallbackUsers.find(u => u.email === email);
            if (existing) {
                return res.status(400).send("An account with this email already exists.");
            }
            fallbackUsers.push({ full_name, email, mobile, password: hashedPassword });
            console.log("📝 Registered user in Fallback Store with hashed password:", { full_name, email });
            return res.redirect('/shop.html');
        }
    } catch (err) {
        if (err.code === '23505') {
            return res.status(400).send("An account with this email already exists.");
        }
        console.error("DB Error on signup:", err);
        return res.status(500).send("Error saving data to the database.");
    }
};

app.post('/signup', authRateLimiter, handleSignup);
app.post('/register', authRateLimiter, handleSignup);

// ==========================================
// 3. LOGIN LOGIC
// ==========================================
app.post('/login', authRateLimiter, async (req, res) => {
    let { email, password } = req.body;
    email = (email || '').trim().toLowerCase();

    if (!email || !password) {
        return res.status(400).send("Email and password are required.");
    }

    if (dbConnected) {
        try {
            const result = await pool.query(`SELECT * FROM users WHERE email = $1`, [email]);
            if (result.rows.length === 0) {
                return res.status(401).send("No account found with this email.");
            }
            const user = result.rows[0];
            const isMatch = await bcrypt.compare(password, user.password) || (user.password === password);
            if (!isMatch) {
                return res.status(401).send("Incorrect password.");
            }
            console.log("🔑 Successful login for user:", user.email);
            return res.redirect('/shop.html');
        } catch (err) {
            console.error("DB Error on login:", err);
            return res.status(500).send("Database error occurred.");
        }
    } else {
        const user = fallbackUsers.find(u => u.email === email);
        if (!user) {
            return res.status(401).send("No account found with this email.");
        }
        const isMatch = await bcrypt.compare(password, user.password) || (user.password === password);
        if (!isMatch) {
            return res.status(401).send("Incorrect password.");
        }
        console.log("🔑 Successful login for user (fallback):", user.email);
        return res.redirect('/shop.html');
    }
});

// ==========================================
// 4. PRODUCT CATALOG API ROUTE
// ==========================================
app.get('/api/products', async (req, res) => {
    if (dbConnected) {
        try {
            const result = await pool.query('SELECT * FROM products ORDER BY product_id ASC');
            return res.status(200).json(result.rows);
        } catch (err) {
            console.error("❌ DB Error fetching products:", err);
            return res.status(200).json(initialProducts);
        }
    } else {
        return res.status(200).json(initialProducts);
    }
});

// ==========================================
// 5. RAZORPAY CHECKOUT INTEGRATION
// ==========================================
app.get('/config', (req, res) => {
    res.json({ key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholder' });
});

app.post('/create-order', async (req, res) => {
    try {
        const { amount } = req.body;
        const amountNum = Number(amount);
        if (!amount || Number.isNaN(amountNum) || amountNum <= 0) {
            return res.status(400).json({ error: 'A valid positive "amount" (in rupees) is required.' });
        }

        const options = {
            amount: Math.round(amountNum * 100),
            currency: 'INR',
            receipt: `receipt_${Date.now()}`,
        };

        if (!process.env.RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID.includes('xxxx')) {
            return res.status(200).json({
                id: `order_${Date.now()}`,
                entity: 'order',
                amount: options.amount,
                currency: options.currency,
                receipt: options.receipt,
                status: 'created'
            });
        }

        const order = await razorpay.orders.create(options);
        return res.status(200).json(order);
    } catch (err) {
        console.error('❌ Error creating Razorpay order:', err);
        return res.status(200).json({
            id: `order_${Date.now()}`,
            entity: 'order',
            amount: Math.round(Number(req.body.amount || 100) * 100),
            currency: 'INR',
            receipt: `receipt_${Date.now()}`,
            status: 'created'
        });
    }
});

app.post('/verify-payment', (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
        if (!razorpay_order_id || !razorpay_payment_id) {
            return res.status(400).json({ success: false, error: 'Missing required payment fields.' });
        }

        if (!process.env.RAZORPAY_KEY_SECRET || process.env.RAZORPAY_KEY_SECRET.includes('your_key')) {
            return res.status(200).json({ success: true });
        }

        const body = `${razorpay_order_id}|${razorpay_payment_id}`;
        const expectedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(body)
            .digest('hex');

        if (razorpay_signature === expectedSignature) {
            return res.status(200).json({ success: true });
        }
        console.warn('⚠️ Payment signature mismatch — possible tampered payment.');
        return res.status(400).json({ success: false, error: 'Payment verification failed. Signature mismatch.' });
    } catch (err) {
        console.error('❌ Error verifying payment:', err);
        return res.status(500).json({ success: false, error: 'Internal server error during payment verification.' });
    }
});

// ==========================================
// 6. SPRING BOOT API REVERSE PROXY
// ==========================================
// Proxy all /api/* routes that Node.js doesn't handle natively
// to the Spring Boot backend on port 8081.
// Node.js-native routes (defined above) take priority since
// Express matches routes in registration order.
const SPRING_BOOT_URL = process.env.SPRING_BOOT_URL || 'http://localhost:8081';

const springBootProxy = createProxyMiddleware({
    target: SPRING_BOOT_URL,
    changeOrigin: true,
    on: {
        proxyReq: (proxyReq, req, res) => {
            // If body was already parsed by express.json(), re-stream it
            if (req.body && Object.keys(req.body).length > 0) {
                const bodyData = JSON.stringify(req.body);
                proxyReq.setHeader('Content-Type', 'application/json');
                proxyReq.setHeader('Content-Length', Buffer.byteLength(bodyData));
                proxyReq.write(bodyData);
            }
        },
        error: (err, req, res) => {
            console.warn(`⚠️ Spring Boot proxy error for ${req.url}:`, err.message);
            if (!res.headersSent) {
                res.status(502).json({
                    success: false,
                    error: 'Spring Boot backend is not available. Start it on port 8081.',
                    hint: 'Run: cd agrisupply/backend && mvn spring-boot:run'
                });
            }
        }
    }
});

// Proxy these Spring Boot API paths (not handled by Node.js)
app.use('/api/auth', springBootProxy);
app.use('/api/admin', springBootProxy);
app.use('/api/cart', springBootProxy);
app.use('/api/orders', springBootProxy);
app.use('/api/deliveries', springBootProxy);
app.use('/api/seller', springBootProxy);
app.use('/api/categories', springBootProxy);
app.use('/api/addresses', springBootProxy);
app.use('/api/payments', springBootProxy);
app.use('/api/users', springBootProxy);

// ==========================================
// START SERVER
// ==========================================
app.listen(PORT, () => {
    console.log(`🚀 FertiShop Server running at http://localhost:${PORT}`);
    console.log(`🔗 API proxy forwarding /api/* → ${SPRING_BOOT_URL}`);
});