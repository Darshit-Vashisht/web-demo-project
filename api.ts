import { GoogleGenAI, Type } from "@google/genai";

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Clean local in-memory state
export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string;
  icon: string;
  features: string[];
  rating: number;
  reviews: { user: string; rating: number; comment: string; date: string }[];
}

export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  readTime: string;
  date: string;
}

export interface Order {
  id: string;
  customerName: string;
  customerStatus: string;
  date: string;
  items: { productId: string; name: string; price: number; quantity: number; icon: string }[];
  total: number;
  status: string;
  paymentMethod: string;
}

export interface TelemetryLog {
  timestamp: string;
  event: string;
}

// Seed Store Data
let products: Product[] = [
  {
    id: "prod-1",
    name: "AETHER GEN-III",
    category: "Audio",
    price: 399.00,
    description: "Studio-grade active noise cancellation with up to 60 hours of premium wireless playback.",
    icon: "🎧",
    features: ["60h Battery Life", "Multi-point Bluetooth 5.3", "Hybrid Ultra-ANC", "Hi-Res Audio Certified"],
    rating: 4.8,
    reviews: [
      { user: "John Doe", rating: 5, comment: "Soundstage is ridiculously wide. Best headphones in 2026!", date: "2026-05-18" },
      { user: "Sarah L.", rating: 4, comment: "Comfortable over long sessions, and the carbon finish looks ultra-luxurious.", date: "2026-05-20" }
    ]
  },
  {
    id: "prod-2",
    name: "C-9 PRECISION MOUSE",
    category: "Wearables", // Catalog fits Audio, Wearables, Home, Input-related
    price: 89.00,
    description: "Ergonomic gaming mouse with tactile silent clicks, high precision optical sensor, and carbon glide pads.",
    icon: "🖱️",
    features: ["26K DPI Precision Sensor", "Silent Tactile Click Tech", "Tri-Mode Wireless Connection", "Ultralight 58g Build"],
    rating: 4.6,
    reviews: [
      { user: "GamerX", rating: 5, comment: "Super lightweight, battery lasts weeks. Silent clicks are excellent.", date: "2026-05-15" }
    ]
  },
  {
    id: "prod-3",
    name: "K-2 COBALT KEYBOARD",
    category: "Wearables",
    price: 149.00,
    description: "65% compact layout mechanical keyboard with butter-smooth hot-swapped keys and customized aluminum plating.",
    icon: "⌨️",
    features: ["Pre-Lubed Linear Switches", "Hot-Swappable 5-Pin Sockets", "Premium Cobalt CNC Case", "Triple-Layer Sound Dampening"],
    rating: 4.7,
    reviews: [
      { user: "DevPete", rating: 5, comment: "The typing acoustic is beautiful. No hollow sounds, thick butter feel.", date: "2026-05-19" }
    ]
  },
  {
    id: "prod-4",
    name: "LUMEN SMART LAMP",
    category: "Home",
    price: 129.00,
    description: "Ambient bedside smart lighting with simulated sunrise wakeup alarms, sleep timers, and smart integrations.",
    icon: "🔮",
    features: ["Natural Sunrise Wakeup Simulator", "16 Million TrueRGB Colors", "Matter & Apple Home Enabled", "Capacitive Side Touch Rail"],
    rating: 4.5,
    reviews: [
      { user: "Elena R.", rating: 4, comment: "Sunrise alarms actually changed my morning routine. Seamless App control.", date: "2026-05-12" }
    ]
  },
  {
    id: "prod-5",
    name: "ECHO SPHERE SPEAKER",
    category: "Audio",
    price: 249.00,
    description: "360-degree high fidelity smart speaker with dynamic room correction, deep heavy bass, and acoustic tuning.",
    icon: "🔊",
    features: ["360° Omnidirectional Room Acoustics", "Active Room Sensing Tuning", "Matter Smart Hub Features", "Bi-amplified Dual-Magnet Woofer"],
    rating: 4.4,
    reviews: [
      { user: "Audiophile88", rating: 5, comment: "Incredible depth for a speaker of this footprint. Sleek fabric covers.", date: "2026-05-10" }
    ]
  }
];

let blogPosts: BlogPost[] = [
  {
    id: "blog-1",
    title: "Designing for the Minimalist Home.",
    excerpt: "How to curating high-end technology that integrates smoothly with natural textures and crisp interior design.",
    content: "When designing a home for modern hardware, sensory clutter is the primary enemy. Vantage suggests selecting low-profile cylindrical items, utilizing black carbon accents, and preferring woven fabric meshes. Hardware should remain non-intrusive until active. The Lumen bedside lamp and Echo smart sphere, for example, incorporate brushed metallic caps and acoustic fabric covers to sit beautifully on premium wood cabinets. By choosing materials that naturally bounce ambient light, technology upgrades from a gadget into functional sculpture.",
    readTime: "5 min read",
    date: "2026-05-20"
  },
  {
    "id": "blog-2",
    "title": "The Physics of Sound Isolation",
    "excerpt": "Inside the engineering of active cancelation and auditory acoustic isolation technology.",
    "content": "Active Noise Cancelation (ANC) has completed a shift from jet cockpits to personal sanctuary. By registering micro-vibrations inside the ear-cup with outward array mics, the Aether Gen-III produces counter-phase acoustic pressure waves. This offsets environmental low-frequency resonance almost entirely. When paired with high-definition, uncompressed stereo streams, this allows listeners to achieve true physical focus, revealing delicate details in orchestration that are easily lost in atmospheric buzz.",
    "readTime": "8 min read",
    "date": "2026-05-15"
  }
];

let orders: Order[] = [
  {
    id: "v-7402",
    customerName: "John Doe",
    customerStatus: "Platinum Member",
    date: "2026-05-19",
    items: [
      { productId: "prod-1", name: "AETHER GEN-III", price: 399.00, quantity: 1, icon: "🎧" },
      { productId: "prod-2", name: "C-9 PRECISION MOUSE", price: 89.00, quantity: 1, icon: "🖱️" }
    ],
    total: 488.00,
    status: "Shipped",
    paymentMethod: "Stripe Secured Credit"
  },
  {
    id: "v-5119",
    customerName: "Sarah L.",
    customerStatus: "Standard Member",
    date: "2026-05-20",
    items: [
      { productId: "prod-4", name: "LUMEN SMART LAMP", price: 129.00, quantity: 1, icon: "🔮" }
    ],
    total: 129.00,
    status: "Delivered",
    paymentMethod: "Card Ending 4242"
  }
];

let telemetryLogs: TelemetryLog[] = [
  { timestamp: "08:58:12", event: "Vantage Commerce Core Engine initialized." },
  { timestamp: "09:02:44", event: "Active session established for visitor 'John Doe'." },
  { timestamp: "09:12:01", event: "Catalog filtered by category [Audio]." },
  { timestamp: "09:24:35", event: "Product review added for [Aether Gen-III]." }
];

// Server helper to coordinate analytics
export function getAnalyticsData() {
  const totalRevenue = orders.reduce((sum, ord) => sum + ord.total, 0);
  const totalOrders = orders.length;
  const uniqueCustomers = Array.from(new Set(orders.map(o => o.customerName))).length;
  
  // Custom week chart based on static+dynamic orders
  const dailyBreakdown = [
    { day: "Mon", amount: 240 },
    { day: "Tue", amount: 480 },
    { day: "Wed", amount: 390 },
    { day: "Thu", amount: orders.filter(o => o.date === "2026-05-19").reduce((s,o) => s+o.total, 0) },
    { day: "Fri", amount: orders.filter(o => o.date === "2026-05-20").reduce((s,o) => s+o.total, 0) },
    { day: "Sat", amount: orders.filter(o => o.date === "2026-05-21").reduce((s,o) => s+o.total, 0) },
    { day: "Sun", amount: 0 }
  ];

  return {
    totalRevenue,
    totalOrders,
    uniqueCustomers,
    dailyBreakdown,
    telemetryLogs: telemetryLogs.slice(-25), // return last 25 logs
    orders: orders.slice(-10) // last 10 orders
  };
}

// Core API Gateway orchestrator
export async function handleRequest(url: string, method: string, body: any): Promise<any> {
  const cleanUrl = url.split("?")[0];
  
  // Standard logging of events to keep analytics real-time!
  if (!cleanUrl.endsWith("/api/analytics")) {
    const timestamp = new Date().toISOString().split("T")[1].slice(0, 8);
    let summary = `Request ${method} to ${cleanUrl}`;
    if (cleanUrl.includes("/api/products/review")) {
      summary = `Customer review added for dynamic product evaluation.`;
    } else if (cleanUrl.includes("/api/orders") && method === "POST") {
      summary = `Stripe Secure Charge executed! Order created for customer ${body.customerName}.`;
    } else if (cleanUrl.includes("/api/blog") && method === "POST") {
      summary = `Journal published: Minimalist blog updated.`;
    } else if (cleanUrl.includes("/api/support") && method === "POST") {
      summary = `Gemini Support session processed.`;
    }
    telemetryLogs.push({ timestamp, event: summary });
  }

  // Route 1: Product catalog
  if (cleanUrl === "/api/products" && method === "GET") {
    return { success: true, data: products };
  }

  // Route 2: Add review to product
  if (cleanUrl === "/api/products/review" && method === "POST") {
    const { productId, user, rating, comment } = body;
    const prod = products.find(p => p.id === productId);
    if (prod) {
      const newReview = {
        user: user || "Anonymous Customer",
        rating: Number(rating) || 5,
        comment: comment || "",
        date: new Date().toISOString().split("T")[0]
      };
      prod.reviews.unshift(newReview);
      
      // Re-calculate average rating
      const sum = prod.reviews.reduce((acc, r) => acc + r.rating, 0);
      prod.rating = Number((sum / prod.reviews.length).toFixed(1));
      
      return { success: true, data: prod };
    }
    return { success: false, error: "Product not found" };
  }

  // Route 3: Blog CMS
  if (cleanUrl === "/api/blog" && method === "GET") {
    return { success: true, data: blogPosts };
  }

  if (cleanUrl === "/api/blog" && method === "POST") {
    const { title, excerpt, content, readTime } = body;
    const newPost: BlogPost = {
      id: `blog-${Date.now()}`,
      title: title || "Untitled post",
      excerpt: excerpt || "",
      content: content || "",
      readTime: readTime || "3 min read",
      date: new Date().toISOString().split("T")[0]
    };
    blogPosts.unshift(newPost);
    return { success: true, data: blogPosts };
  }

  if (cleanUrl === "/api/blog/delete" && method === "POST") {
    const { id } = body;
    blogPosts = blogPosts.filter(b => b.id !== id);
    return { success: true, id };
  }

  // Route 4: Order Creation & Checkout Gateway
  if (cleanUrl === "/api/orders" && method === "POST") {
    const { customerName, customerStatus, items, total, paymentMethod } = body;
    if (!items || items.length === 0) {
      return { success: false, error: "No items to checkout" };
    }

    const orderId = `v-${Math.floor(1000 + Math.random() * 9000)}`;
    const newOrder: Order = {
      id: orderId,
      customerName: customerName || "Guest Customer",
      customerStatus: customerStatus || "Standard Member",
      date: new Date().toISOString().split("T")[0],
      items,
      total: Number(total),
      status: "Processing",
      paymentMethod: paymentMethod || "Stripe 3D Secured"
    };

    orders.unshift(newOrder);

    // Simulate real order updates using a background timer status changer
    // Inside a sandbox we can let standard intervals progress order state
    setTimeout(() => {
      const liveOrder = orders.find(o => o.id === orderId);
      if (liveOrder) {
        liveOrder.status = "Shipped";
        telemetryLogs.push({
          timestamp: new Date().toISOString().split("T")[1].slice(0, 8),
          event: `Logistics: Order ${orderId} status changed to [Shipped]`
        });
      }
    }, 45000);

    return { success: true, order: newOrder };
  }

  // Route 5: Live Analytics API
  if (cleanUrl === "/api/analytics" && method === "GET") {
    return { success: true, data: getAnalyticsData() };
  }

  // Route 6: AI Personal Recommendation Engine
  if (cleanUrl === "/api/recommend" && method === "POST") {
    const { cart, wishlist } = body;
    try {
      if (!process.env.GEMINI_API_KEY) {
        // Fallback recommendations if no api key
        return {
          success: true,
          data: [
            { productId: "prod-3", name: "K-2 COBALT KEYBOARD", emoji: "⌨️", reason: "Complements your minimalist style and audio isolation setup perfectly." },
            { productId: "prod-4", name: "LUMEN SMART LAMP", emoji: "🔮", reason: "Creates matching ambient RGB sunrise lighting for peaceful workspaces." }
          ]
        };
      }

      const prompt = `Available products: ${JSON.stringify(products.map(p => ({ id: p.id, name: p.name, desc: p.description, emoji: p.icon })))}.
Customer's active cart is: ${JSON.stringify(cart || [])}.
Customer's wishlist is: ${JSON.stringify(wishlist || [])}.
Suggest exactly 2 personal recommendations. Prefer products the user has NOT purchased yet in their cart.
Output must be structured as valid JSON matching the exact schema definition.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are the Vantage Luxury Assistant. Pick exactly 2 luxury product recommendations. Be incredibly refined, premium, and concise. Your response MUST be valid JSON conforming to the structural schema: list of objects with: { productId, name, emoji, reason }.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                productId: { type: Type.STRING },
                name: { type: Type.STRING },
                emoji: { type: Type.STRING },
                reason: { type: Type.STRING, description: "Highly polished reason sentence explaining why this matches their taste." }
              },
              required: ["productId", "name", "emoji", "reason"]
            }
          }
        }
      });

      const parsed = JSON.parse(response.text || "[]");
      return { success: true, data: parsed };
    } catch (err: any) {
      console.error("Gemini personalization failed:", err);
      // Fallback
      return {
        success: true,
        data: [
          { productId: "prod-3", name: "K-2 COBALT KEYBOARD", emoji: "⌨️", reason: "Pairing mechanical tactility with high elegance workspace design." },
          { productId: "prod-4", name: "LUMEN SMART LAMP", emoji: "🔮", reason: "Pairs with your sound isolation systems to craft an eye-friendly workspace room." }
        ]
      };
    }
  }

  // Route 7: Gemini AI Customer Support Chat Bot
  if (cleanUrl === "/api/support" && method === "POST") {
    const { messages, currentMessage } = body;
    try {
      if (!process.env.GEMINI_API_KEY) {
        return {
          success: true,
          reply: "Thank you for contacting Vantage. (Offline mode active: To unlock full Gemini replies, please enter your GEMINI_API_KEY in the Secrets panel)."
        };
      }

      const conversationHistory = messages && messages.length > 0 
        ? messages.map((m: any) => `${m.role === 'user' ? 'Customer' : 'Vantage Bot'}: ${m.text}`).join("\n")
        : "";

      const prompt = `Conversation history:\n${conversationHistory}\n\nCustomer: ${currentMessage}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: `You are Vantage Bot, the elite professional customer support AI for VANTAGE COMMERCE.
Our high-end inventory includes the following premium items:
${JSON.stringify(products.map(p => ({ name: p.name, price: p.price, desc: p.description, specs: p.features })), null, 2)}

Our current journal blog features:
${JSON.stringify(blogPosts.map(b => ({ title: b.title, summary: b.excerpt })), null, 2)}

Our shipment status: Orders take 1 to 2 days to process. All transactions are stripe-encrypted.
Guidelines to follow:
- Be highly polite, concise, clean, and conversational.
- Speak in a premium tone ("We are thrilled to assist you").
- Never invent other stock or products that are not registered above.
- Speak about available orders, blog topics, or specs in a scannable format. Keep responses under 3 brief paragraphs.`,
        }
      });

      return { success: true, reply: response.text || "I am here to guide you through Vantage's modern catalogs." };
    } catch (err: any) {
      console.error("Gemini support chat helper failed:", err);
      return { success: false, error: err.message || "Unable to retrieve support answer right now." };
    }
  }

  return { error: "Unknown route" };
}
