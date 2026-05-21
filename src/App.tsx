import React, { useEffect, useState, useRef } from "react";
import { 
  ShoppingBag, 
  Search, 
  User, 
  Send, 
  Heart, 
  Star, 
  Sparkles, 
  FileText, 
  Trash2, 
  Plus, 
  CheckCircle2, 
  CreditCard, 
  TrendingUp, 
  Database, 
  RefreshCw, 
  ChevronRight, 
  Compass, 
  Clock, 
  Layers, 
  BellRing, 
  ShieldCheck,
  ChevronDown,
  BookOpen
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// Local structures matching the API
interface Product {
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

interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  readTime: string;
  date: string;
}

interface Order {
  id: string;
  customerName: string;
  customerStatus: string;
  date: string;
  items: { productId: string; name: string; price: number; quantity: number; icon: string }[];
  total: number;
  status: string;
  paymentMethod: string;
}

interface TelemetryLog {
  timestamp: string;
  event: string;
}

interface AnalyticsData {
  totalRevenue: number;
  totalOrders: number;
  uniqueCustomers: number;
  dailyBreakdown: { day: string; amount: number }[];
  telemetryLogs: TelemetryLog[];
  orders: Order[];
}

interface Recommendation {
  productId: string;
  name: string;
  emoji: string;
  reason: string;
}

// User Profile presets for testing customer account logic
const USER_PROFILES = [
  { id: "u-1", name: "John Doe", status: "Platinum Member", points: 1420, avatar: "JD" },
  { id: "u-2", name: "Alice Smith", status: "Gold Elite", points: 850, avatar: "AS" },
  { id: "u-3", name: "Elena Rostova", status: "Standard", points: 210, avatar: "ER" }
];

export default function App() {
  // Core Server Data
  const [products, setProducts] = useState<Product[]>([]);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [aiRecommendations, setAiRecommendations] = useState<Recommendation[]>([]);

  // User Interactive State
  const [currentUser, setCurrentUser] = useState(USER_PROFILES[0]);
  const [wishlist, setWishlist] = useState<string[]>(["prod-1", "prod-4"]);
  const [cart, setCart] = useState<{ productId: string; name: string; price: number; quantity: number; icon: string }[]>([]);
  
  // Search and Filtering
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  // Selected Product Detail (for reviews or detail view, default is Product 1)
  const [selectedProductId, setSelectedProductId] = useState("prod-1");

  // Input forms state
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: "", user: "" });
  const [blogForm, setBlogForm] = useState({ title: "", excerpt: "", content: "", readTime: "5 min read" });
  const [isCreatingBlog, setIsCreatingBlog] = useState(false);
  const [readBlogDetail, setReadBlogDetail] = useState<BlogPost | null>(null);

  // Stripe Simulator State
  const [checkoutStep, setCheckoutStep] = useState<"idle" | "form" | "processing" | "success">("idle");
  const [stripeCard, setStripeCard] = useState({ number: "4242 4242 4242 4242", expiry: "12/28", cvc: "415", name: "" });

  // Assistant Chat State
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<{ role: "user" | "bot"; text: string; timestamp: string }[]>([
    { role: "bot", text: "Welcome back! I am your Vantage Commerce AI expert. How can I help you choose tech gear, evaluate features, or track order states today?", timestamp: "08:58" }
  ]);
  const [isChatTyping, setIsChatTyping] = useState(false);

  // App Notifications Toast List
  const [toasts, setToasts] = useState<{ id: string; text: string; type: "success" | "info" | "warning" }[]>([]);

  // Ref for chat scrolling
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Fetch initial data
  const loadStoreData = async () => {
    try {
      const pRes = await fetch("/api/products");
      const pData = await pRes.json();
      if (pData.success) setProducts(pData.data);

      const bRes = await fetch("/api/blog");
      const bData = await bRes.json();
      if (bData.success) setBlogPosts(bData.data);

      const aRes = await fetch("/api/analytics");
      const aData = await aRes.json();
      if (aData.success) setAnalytics(aData.data);
    } catch (e) {
      console.error("Error loading store data:", e);
      addToast("Failed to connect to backend server. Operating in offline sandbox mode.", "warning");
    }
  };

  // Build recommendation request based on state
  const loadRecommendations = async () => {
    try {
      const res = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cart, wishlist })
      });
      const resData = await res.json();
      if (resData.success) {
        setAiRecommendations(resData.data);
      }
    } catch (e) {
      console.error("Error getting suggestions:", e);
    }
  };

  useEffect(() => {
    loadStoreData();
  }, []);

  // Update AI Recommendations when cart/wishlist change or on startup
  useEffect(() => {
    if (products.length > 0) {
      loadRecommendations();
    }
  }, [cart, wishlist, products]);

  // Scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, isChatTyping]);

  const addToast = (text: string, type: "success" | "info" | "warning" = "info") => {
    const id = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    setToasts(prev => [...prev, { id, text, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 5000);
  };

  // Add to Wishlist
  const toggleWishlist = (id: string, name: string) => {
    if (wishlist.includes(id)) {
      setWishlist(prev => prev.filter(item => item !== id));
      addToast(`Removed ${name} from your wishlist.`, "info");
    } else {
      setWishlist(prev => [...prev, id]);
      addToast(`Added ${name} to your wishlist.`, "success");
    }
  };

  // Add to Cart
  const addToCart = (productId: string, name: string, price: number, icon: string) => {
    setCart(prev => {
      const existing = prev.find(item => item.productId === productId);
      if (existing) {
        addToast(`Incremented ${name} in your shopping bag.`, "info");
        return prev.map(item => item.productId === productId ? { ...item, quantity: item.quantity + 1 } : item);
      }
      addToast(`Added ${name} to your shopping bag.`, "success");
      return [...prev, { productId, name, price, quantity: 1, icon }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => {
      const target = prev.find(item => item.productId === productId);
      if (target) {
        addToast(`Removed ${target.name} from shopping bag.`, "info");
      }
      return prev.filter(item => item.productId !== productId);
    });
  };

  // Post Review
  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewForm.comment.trim()) return;

    try {
      const res = await fetch("/api/products/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: selectedProductId,
          user: reviewForm.user.trim() || currentUser.name,
          rating: reviewForm.rating,
          comment: reviewForm.comment
        })
      });
      const data = await res.json();
      if (data.success) {
        addToast("Your review has been verified and published!", "success");
        setReviewForm({ rating: 5, comment: "", user: "" });
        
        // Refresh products list and analytics logs
        const pRes = await fetch("/api/products");
        const pData = await pRes.json();
        if (pData.success) setProducts(pData.data);

        const aRes = await fetch("/api/analytics");
        const aData = await aRes.json();
        if (aData.success) setAnalytics(aData.data);
      }
    } catch (e) {
      console.error(e);
      addToast("Failed to publish review.", "warning");
    }
  };

  // Post Blog (CMS)
  const handlePublishBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!blogForm.title.trim() || !blogForm.content.trim()) {
      addToast("Title and content are required.", "warning");
      return;
    }

    try {
      const res = await fetch("/api/blog", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(blogForm)
      });
      const data = await res.json();
      if (data.success) {
        addToast(`Published "${blogForm.title}" directly to the journal.`, "success");
        setBlogPosts(data.data);
        setBlogForm({ title: "", excerpt: "", content: "", readTime: "5 min read" });
        setIsCreatingBlog(false);

        // Refresh log
        const aRes = await fetch("/api/analytics");
        const aData = await aRes.json();
        if (aData.success) setAnalytics(aData.data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteBlog = async (id: string, title: string) => {
    try {
      const res = await fetch("/api/blog/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id })
      });
      const data = await res.json();
      if (data.success) {
        addToast(`Deleted "${title}" from CMS database.`, "info");
        setBlogPosts(prev => prev.filter(b => b.id !== id));
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Submit Order (Checkout)
  const handleStripeCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutStep("processing");

    // Calculate total charge
    const totalRevenue = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);

    setTimeout(async () => {
      try {
        const res = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            customerName: currentUser.name,
            customerStatus: currentUser.status,
            items: cart,
            total: totalRevenue,
            paymentMethod: `Stripe Credit Card ending ${stripeCard.number.slice(-4)}`
          })
        });
        const data = await res.json();
        if (data.success) {
          setCheckoutStep("success");
          addToast("Secure Stripe transaction authorized successfully!", "success");
          
          // Increment user account reward points
          const newPoints = Math.round(totalRevenue + (Math.random() * 50));
          setCurrentUser(prev => ({ ...prev, points: prev.points + newPoints }));
          addToast(`Account Rewarded: +${newPoints} Loyalty Points!`, "success");
          
          // Reset cart & refresh server reporting analytics
          setCart([]);
          const aRes = await fetch("/api/analytics");
          const aData = await aRes.json();
          if (aData.success) setAnalytics(aData.data);
        } else {
          setCheckoutStep("form");
          addToast(data.error || "Payment gateway processing rejected.", "warning");
        }
      } catch (err) {
        setCheckoutStep("form");
        addToast("Could not communicate with Stripe checkout router.", "warning");
      }
    }, 2000);
  };

  // Send AI Helpdesk Support Message
  const handleSendSupportMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = chatInput;
    const userTimestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setChatMessages(prev => [...prev, { role: "user", text: userMsg, timestamp: userTimestamp }]);
    setChatInput("");
    setIsChatTyping(true);

    try {
      const res = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: chatMessages,
          currentMessage: userMsg
        })
      });
      const data = await res.json();
      setIsChatTyping(false);
      const botTimestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      if (data.success) {
        setChatMessages(prev => [...prev, { role: "bot", text: data.reply, timestamp: botTimestamp }]);
      } else {
        setChatMessages(prev => [...prev, { role: "bot", text: "Apologies, I encountered a communication error with our server node. Can I help with anything else?", timestamp: botTimestamp }]);
      }
    } catch {
      setIsChatTyping(false);
      const botTimestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setChatMessages(prev => [...prev, { role: "bot", text: "Offline assistant: High-end audio ANC specs can be inspected on the main cards.", timestamp: botTimestamp }]);
    }
  };

  // Order dispatcher - admin status updates
  const handleMarkDelivered = async (orderId: string) => {
    // We update client state directly inside the analytics block
    if (analytics) {
      const list = analytics.orders.map(o => o.id === orderId ? { ...o, status: "Delivered" } : o);
      setAnalytics({ ...analytics, orders: list });
      addToast(`Order ${orderId} officially dispatched & marked Delivered.`, "success");
      
      // Post mock event trigger to telemetry logs on client
      const timestamp = new Date().toISOString().split("T")[1].slice(0, 8);
      setAnalytics(prev => {
        if (!prev) return null;
        return {
          ...prev,
          orders: list,
          telemetryLogs: [...prev.telemetryLogs, { timestamp, event: `Logistics: Order ${orderId} officially marked completed/Delivered.` }]
        };
      });
    }
  };

  // Computed Values
  const cartTotalAmount = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const cartItemsCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  // Filter & Search Products
  const filteredProducts = products.filter(prod => {
    const matchesCategory = activeCategory === "All" || prod.category === activeCategory;
    const matchesSearch = prod.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          prod.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          prod.features.some(f => f.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  // Featured Product object (default selectedId)
  const activeDetailProduct = products.find(p => p.id === selectedProductId) || products[0];

  // Manual fast-switch profile selector
  const handleSwitchUser = (userObj: typeof USER_PROFILES[0]) => {
    setCurrentUser(userObj);
    addToast(`Switched active user profile to ${userObj.name}.`, "info");
    // Append telemetry event
    const timestamp = new Date().toISOString().split("T")[1].slice(0, 8);
    if (analytics) {
      setAnalytics({
        ...analytics,
        telemetryLogs: [...analytics.telemetryLogs, { timestamp, event: `Profile switched: Active user accounts mapped to [${userObj.name}]` }]
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-[#fafafa] font-sans antialiased p-4 md:p-6 flex flex-col gap-5 overflow-x-hidden selection:bg-indigo-600 selection:text-white" id="root-vantage">
      
      {/* Dynamic Toast System */}
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-sm pointer-events-none">
        <AnimatePresence>
          {toasts.map(t => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, y: 10 }}
              style={{ originX: 1 }}
              className={`pointer-events-auto p-4 rounded-xl shadow-2xl border text-xs font-mono font-medium flex items-center gap-3 backdrop-blur-md ${
                t.type === "success" 
                  ? "bg-zinc-950/95 border-emerald-500/30 text-emerald-400" 
                  : t.type === "warning" 
                    ? "bg-zinc-950/95 border-yellow-500/30 text-yellow-500" 
                    : "bg-zinc-950/95 border-indigo-500/30 text-indigo-400"
              }`}
            >
              <div className={`w-2 h-2 rounded-full ${
                t.type === "success" ? "bg-emerald-500" : t.type === "warning" ? "bg-yellow-500" : "bg-indigo-500"
              } animate-pulse`} />
              <span>{t.text}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Top Header Navigation Block */}
      <header className="flex flex-col md:flex-row items-center justify-between px-3 h-auto md:h-12 gap-4 w-full" id="vantage-header">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center font-black tracking-tight text-white shadow-lg shadow-indigo-500/20">V</div>
          <div className="flex flex-col">
            <span className="text-xl font-extrabold tracking-tight uppercase bg-clip-text text-transparent bg-gradient-to-r from-white via-zinc-200 to-zinc-400">VANTAGE</span>
            <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-widest leading-none mt-0.5">Bento Commerce Engine</span>
          </div>
        </div>

        {/* Global Catalog Filter Controls */}
        <nav className="flex items-center gap-1.5 md:gap-3 bg-zinc-900 border border-zinc-800/80 p-1 rounded-xl text-xs font-semibold text-zinc-400">
          {["All", "Audio", "Wearables", "Home"].map((cat) => (
            <button
              key={cat}
              id={`nav-link-${cat.toLowerCase()}`}
              onClick={() => {
                setActiveCategory(cat);
                addToast(`Filtered catalog to ${cat}.`, "info");
              }}
              className={`px-3 py-1.5 rounded-lg transition-all duration-200 uppercase tracking-tight text-[11px] ${
                activeCategory === cat 
                  ? "bg-zinc-800 text-white font-bold border-b border-indigo-500 shadow-sm" 
                  : "hover:text-zinc-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </nav>

        {/* Account Sync / Active Switcher Block */}
        <div className="flex items-center gap-4 text-xs w-full md:w-auto justify-end">
          <div className="hidden lg:flex items-center gap-2">
            <span className="bg-emerald-500/10 text-emerald-500 px-2 py-1 rounded border border-emerald-500/20 text-[10px] font-mono tracking-tight uppercase">
              ● Cloud-Sync Active
            </span>
          </div>

          <div className="flex items-center gap-2 bg-zinc-900/60 pl-2 pr-1 py-1 rounded-xl border border-zinc-800">
            <span className="text-[10px] text-zinc-500 uppercase font-mono font-bold">Profile:</span>
            <div className="relative group">
              <button className="flex items-center gap-1.5 text-zinc-300 hover:text-white font-semibold">
                <span>{currentUser.name}</span>
                <ChevronDown size={12} className="text-zinc-500" />
              </button>
              
              <div className="absolute right-0 top-full mt-1.5 w-48 bg-zinc-950 border border-zinc-800 rounded-xl shadow-2xl p-1 z-30 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150">
                <div className="px-2 py-1.5 text-[9px] font-bold text-zinc-500 uppercase tracking-widest border-b border-zinc-900 mb-1">
                  Fast Switch Account
                </div>
                {USER_PROFILES.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => handleSwitchUser(p)}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center justify-between ${
                      currentUser.id === p.id ? "bg-indigo-600/20 text-indigo-400 font-bold" : "text-zinc-400 hover:bg-zinc-900 hover:text-white"
                    }`}
                  >
                    <span>{p.name}</span>
                    <span className="text-[10px] bg-zinc-900 px-1.5 py-0.5 rounded text-zinc-400 group-hover:text-white border border-zinc-800">
                      {p.points}p
                    </span>
                  </button>
                ))}
              </div>
            </div>
            <div className="w-6 h-6 rounded-lg bg-indigo-600/30 border border-indigo-500/50 flex items-center justify-center font-bold text-[10px] text-indigo-400 font-mono">
              {currentUser.avatar}
            </div>
          </div>
        </div>
      </header>

      {/* Main Bento Grid System (Grid Arrangement) */}
      <main className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 w-full" id="vantage-bento-grid">
        
        {/* 1. FEATURED BRAND HERO CARD (2x2 Column row span) */}
        <section className="md:col-span-2 md:row-span-2 bg-[#0d0d11] border border-zinc-800/80 rounded-[28px] p-6 lg:p-8 relative overflow-hidden flex flex-col justify-between" id="featured-hero-cell">
          
          {/* Header Indicators */}
          <div className="z-10 flex flex-col gap-4">
            <div className="flex justify-between items-center w-full">
              <span className="bg-gradient-to-r from-indigo-600 to-indigo-700 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest text-white shadow-md shadow-indigo-600/30">
                BEST SELLER Showcase
              </span>
              <div className="flex items-center gap-1.5 bg-zinc-900/80 border border-zinc-800 px-2.5 py-1 rounded-full text-yellow-500 text-xs">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star 
                    key={i} 
                    size={11} 
                    fill={i < Math.floor(activeDetailProduct ? activeDetailProduct.rating : 4.8) ? "currentColor" : "none"} 
                    className={i < Math.floor(activeDetailProduct ? activeDetailProduct.rating : 4.8) ? "text-yellow-500" : "text-zinc-600"}
                  />
                ))}
                <span className="text-zinc-400 text-[10px] font-bold font-mono ml-1">
                  ({activeDetailProduct ? activeDetailProduct.reviews.length : 128} Reviews)
                </span>
              </div>
            </div>

            {/* Title & Slogan */}
            <div className="mt-4">
              <div className="text-[10px] tracking-widest font-mono text-zinc-500 uppercase leading-none">Vantage Premium Tier</div>
              <h2 className="text-4xl lg:text-5xl font-black mt-2 leading-tight uppercase tracking-tight">
                {activeDetailProduct ? activeDetailProduct.name : "AETHER"} <br/>
                <span className="text-indigo-400 bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-indigo-200 to-zinc-600">
                  {activeDetailProduct ? activeDetailProduct.category : "GEN-III"}
                </span>
              </h2>
              <p className="text-zinc-400 mt-3 text-sm max-w-sm font-medium leading-relaxed">
                {activeDetailProduct ? activeDetailProduct.description : "Studio-grade noise cancellation with up to 60 hours of wireless playback."}
              </p>
            </div>

            {/* Core Features Specs Bullets */}
            <div className="flex flex-wrap gap-2 mt-4 max-w-md">
              {activeDetailProduct && activeDetailProduct.features.map((feature, idx) => (
                <span key={idx} className="bg-zinc-900 text-zinc-300 px-2.5 py-1 rounded-lg border border-zinc-800 text-[10px] font-mono hover:border-indigo-500 hover:text-white transition-colors">
                  🧭 {feature}
                </span>
              ))}
            </div>
          </div>

          {/* Interactive Review Feed Panel inside Hero card! (Review System for products) */}
          <div className="z-10 bg-zinc-950/80 border border-zinc-900 p-4 rounded-2xl my-6 backdrop-blur-md">
            <h4 className="text-[10px] font-mono font-bold text-indigo-400 uppercase tracking-widest mb-3">Audited Customer Reviews</h4>
            
            <div className="max-h-24 overflow-y-auto space-y-2 pr-1 scrollbar-thin">
              {activeDetailProduct && activeDetailProduct.reviews.map((rev, idx) => (
                <div key={idx} className="text-xs border-b border-zinc-900 pb-2 last:border-b-0">
                  <div className="flex items-center justify-between text-zinc-400 mb-0.5">
                    <span className="font-bold text-zinc-300">{rev.user}</span>
                    <span className="text-[9px] font-mono">{rev.date}</span>
                  </div>
                  <div className="flex gap-1 text-yellow-500 mb-1">
                    {Array.from({ length: rev.rating }).map((_, rIdx) => (
                      <span key={rIdx} className="text-[10px]">★</span>
                    ))}
                  </div>
                  <p className="text-zinc-400 leading-snug italic font-medium">"{rev.comment}"</p>
                </div>
              ))}
              {activeDetailProduct && activeDetailProduct.reviews.length === 0 && (
                <span className="text-zinc-500 text-xs italic">No reviews yet for this model. Be the first to catalog your feedback.</span>
              )}
            </div>

            {/* Add Review Inline Form */}
            <form onSubmit={handleAddReview} className="mt-4 pt-3 border-t border-zinc-900 flex flex-col gap-2">
              <span className="text-[9px] font-mono text-zinc-400 uppercase tracking-wider block">Write a New Product Critique</span>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  placeholder="Critique Name (optional)"
                  value={reviewForm.user}
                  onChange={(e) => setReviewForm({ ...reviewForm, user: e.target.value })}
                  className="bg-black border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-indigo-500 flex-1"
                />
                <div className="flex items-center gap-1.5 bg-black border border-zinc-800 px-3 py-1.5 rounded-lg">
                  <span className="text-[10px] font-mono text-zinc-400 mr-2">Stars:</span>
                  {[1, 2, 3, 4, 5].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setReviewForm({ ...reviewForm, rating: val })}
                      className={`text-xs focus:outline-none ${reviewForm.rating >= val ? "text-yellow-500" : "text-zinc-600"}`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  placeholder="I love the sound isolation and materials..."
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                  className="bg-black border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-indigo-500 flex-1"
                />
                <button type="submit" className="bg-indigo-600 text-white font-bold px-3 py-1.5 rounded-lg text-xs hover:bg-indigo-500 transition-colors uppercase tracking-tight">
                  Post
                </button>
              </div>
            </form>
          </div>

          <div className="z-10 flex items-center justify-between pt-2 border-t border-zinc-900/60 mt-auto">
            <div className="flex flex-col">
              <span className="text-3xl font-mono font-black tracking-tight text-white mb-0.5">
                ${activeDetailProduct ? activeDetailProduct.price.toFixed(2) : "399.00"}
              </span>
              <div className="text-[9px] text-zinc-500 uppercase tracking-widest font-mono font-bold leading-none">
                SECURED checkout available in Carbon Matte
              </div>
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={() => activeDetailProduct && toggleWishlist(activeDetailProduct.id, activeDetailProduct.name)}
                className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-all ${
                  wishlist.includes(activeDetailProduct?.id || "")
                    ? "bg-rose-500/10 border-rose-500/30 text-rose-500 shadow-md shadow-rose-500/5"
                    : "bg-zinc-900 border-zinc-800 text-zinc-300 hover:text-white"
                }`}
              >
                <Heart size={16} fill={wishlist.includes(activeDetailProduct?.id || "") ? "currentColor" : "none"} />
              </button>
              <button 
                onClick={() => activeDetailProduct && addToCart(activeDetailProduct.id, activeDetailProduct.name, activeDetailProduct.price, activeDetailProduct.icon)}
                className="bg-white text-black px-5 py-2 rounded-xl font-bold hover:bg-indigo-400 hover:text-black transition-colors uppercase text-xs tracking-tight"
              >
                Add to Bag
              </button>
            </div>
          </div>

          {/* Graphic Design Backdrop elements - Floating visual sphere blur */}
          <div className="absolute -right-16 top-1/3 -translate-y-1/2 w-80 h-80 bg-indigo-500/10 blur-[130px] rounded-full"></div>
          <div className="absolute bottom-0 right-0 w-44 h-44 bg-zinc-900/60 rounded-tl-[80px] flex items-center justify-center border-t border-l border-zinc-800/80 shadow-2xl backdrop-blur-sm z-0">
            <span className="text-7xl group-hover:scale-110 transition-transform duration-300 pointer-events-none filter drop-shadow-xl select-none">
              {activeDetailProduct ? activeDetailProduct.icon : "🎧"}
            </span>
          </div>
        </section>

        {/* 2. PRODUCT CATALOG SEARCH & DISCOVER GRID (1x2 Space inside Bento) */}
        <section className="bg-zinc-900/95 border border-zinc-800 rounded-[28px] p-6 flex flex-col justify-between" id="search-catalog-cell">
          <div className="w-full flex-1 flex flex-col gap-4">
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Compass size={14} className="text-indigo-400" />
                <h3 className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Product Catalog</h3>
              </div>
              <span className="text-[10.5px] text-zinc-400 bg-zinc-950 px-2 py-0.5 rounded-full border border-zinc-800 font-mono">
                {filteredProducts.length} Items Found
              </span>
            </div>

            {/* Robust Search Field */}
            <div className="relative">
              <input
                type="text"
                placeholder="Search specs, colors, names..."
                value={searchQuery}
                aria-label="Search catalog"
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-black border border-zinc-800 rounded-xl pl-9 pr-4 py-2 text-xs focus:outline-none focus:border-indigo-500 text-white placeholder-zinc-600 font-medium"
              />
              <Search className="absolute left-3 top-2.5 text-zinc-600" size={13} />
            </div>

            {/* Catalog Items Carousel / List mapping */}
            <div className="flex-1 max-h-[310px] overflow-y-auto space-y-2 pr-1 scrollbar-thin">
              {filteredProducts.map((prod) => (
                <div 
                  key={prod.id}
                  onClick={() => setSelectedProductId(prod.id)}
                  style={{ contentVisibility: 'auto' }}
                  className={`p-3 rounded-2xl flex items-center justify-between grow cursor-pointer transition-all duration-150 relative overflow-hidden group ${
                    selectedProductId === prod.id 
                      ? "bg-indigo-600/10 border border-indigo-500/40 shadow-md shadow-indigo-600/5" 
                      : "bg-zinc-950/60 border border-zinc-900 hover:border-zinc-800 hover:bg-zinc-950/90"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl h-10 w-10 bg-zinc-900 border border-zinc-800/80 rounded-xl flex items-center justify-center">
                      {prod.icon}
                    </span>
                    <div className="flex flex-col">
                      <span className="text-[11px] font-black uppercase text-white group-hover:text-indigo-400 transition-colors">
                        {prod.name}
                      </span>
                      <span className="text-[9px] text-zinc-500 uppercase font-bold tracking-tight">
                        {prod.category} • ★ {prod.rating}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 z-10" onClick={(e) => e.stopPropagation()}>
                    <span className="text-xs font-mono font-extrabold text-zinc-300 mr-1.5">${prod.price}</span>
                    <button
                      onClick={() => toggleWishlist(prod.id, prod.name)}
                      className={`p-1.5 rounded-lg border text-zinc-400 ${
                        wishlist.includes(prod.id) ? "bg-rose-500/10 border-rose-500/20 text-rose-500" : "bg-zinc-900 border-zinc-800 hover:text-white"
                      }`}
                    >
                      <Heart size={10.5} fill={wishlist.includes(prod.id) ? "currentColor" : "none"} />
                    </button>
                    <button
                      onClick={() => addToCart(prod.id, prod.name, prod.price, prod.icon)}
                      className="p-1.5 bg-white text-black font-bold text-[9px] rounded-lg uppercase tracking-tight hover:bg-indigo-500 hover:text-black"
                    >
                      + Bag
                    </button>
                  </div>
                </div>
              ))}
              {filteredProducts.length === 0 && (
                <div className="text-center py-8 text-zinc-500">
                  <span className="text-2xl block mb-2">🔍</span>
                  <span className="text-xs font-medium">No Vantage items match your criteria.</span>
                </div>
              )}
            </div>

          </div>
          
          <div className="pt-3 border-t border-zinc-800/80 flex items-center justify-between text-[10px] text-zinc-500 font-mono uppercase mt-3">
            <span>Frictionless Indexing</span>
            <span className="text-emerald-500 font-bold bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">Secure Server Mode</span>
          </div>
        </section>

        {/* 3. INTERACTIVE INDIGO SHOPPING BAG & checkout (1x1 Space) */}
        <section className="bg-indigo-600 rounded-[28px] p-6 flex flex-col justify-between shadow-2xl relative overflow-hidden" id="shopping-bag-cell">
          
          <div className="z-10 flex flex-col gap-4">
            <div className="flex justify-between items-center w-full">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center text-lg shadow-inner shadow-white/30">
                🛒
              </div>
              <span className="text-[10px] font-black bg-black px-2.5 py-1 rounded-full text-white tracking-widest uppercase">
                {cartItemsCount} ITEMS
              </span>
            </div>

            <div>
              <h4 className="text-xs font-bold opacity-80 uppercase tracking-widest text-zinc-200">Current Bag Total</h4>
              <p className="text-3xl font-black mt-1 text-white font-mono leading-none">${cartTotalAmount.toFixed(2)}</p>
            </div>

            {/* Cart Items list quick check */}
            <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1 scrollbar-thin scrollbar-white">
              {cart.map((item) => (
                <div key={item.productId} className="flex items-center justify-between bg-black/20 p-2 rounded-xl text-white text-xs font-semibold">
                  <div className="flex items-center gap-2">
                    <span className="text-sm">{item.icon}</span>
                    <span className="text-[10px] font-black truncate max-w-[80px] uppercase">{item.name}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[9px] font-bold opacity-85">({item.quantity}x)</span>
                    <button 
                      onClick={() => removeFromCart(item.productId)}
                      className="p-1 hover:bg-black/40 rounded text-rose-300 transition-colors"
                    >
                      <Trash2 size={10} />
                    </button>
                  </div>
                </div>
              ))}
              {cart.length === 0 && (
                <span className="text-zinc-200 opacity-70 text-xs italic">Current bag is empty. Buy products above to begin checkout.</span>
              )}
            </div>
          </div>

          <div className="pt-4 z-10">
            {checkoutStep === "idle" ? (
              <button 
                onClick={() => {
                  if (cart.length > 0) {
                    setCheckoutStep("form");
                    addToast("Initiated Stripe sandbox gateway form.", "info");
                  } else {
                    addToast("Add items to your bag before checking out.", "warning");
                  }
                }}
                disabled={cart.length === 0}
                className={`w-full bg-black py-3 rounded-xl text-xs font-black uppercase text-white hover:bg-zinc-900 transition-all duration-150 tracking-wide ${cart.length === 0 ? "opacity-40 cursor-not-allowed" : ""}`}
              >
                Checkout Now
              </button>
            ) : checkoutStep === "form" ? (
              <div className="bg-black/90 p-4 rounded-xl border border-zinc-800 text-xs text-[#fafafa] flex flex-col gap-2 z-20 relative">
                <div className="flex justify-between items-center pb-2 border-b border-zinc-800">
                  <span className="font-mono text-[9px] uppercase tracking-wider font-bold text-[#4f46e5]">Stripe Gateway Securing</span>
                  <button onClick={() => setCheckoutStep("idle")} className="text-zinc-400 hover:text-white text-[10px]">Cancel</button>
                </div>
                
                <form onSubmit={handleStripeCheckout} className="space-y-2 text-[10px]">
                  <div>
                    <label className="text-zinc-500 uppercase block mb-1">Card Number</label>
                    <input 
                      type="text" 
                      value={stripeCard.number}
                      onChange={(e) => setStripeCard({ ...stripeCard, number: e.target.value })}
                      className="w-full bg-zinc-900 text-xs text-white border border-zinc-800 rounded px-2 py-1 focus:outline-none focus:border-indigo-500 font-mono"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-zinc-500 uppercase block mb-1">Expiry</label>
                      <input 
                        type="text" 
                        value={stripeCard.expiry}
                        onChange={(e) => setStripeCard({ ...stripeCard, expiry: e.target.value })}
                        className="w-full bg-zinc-900 text-xs text-white border border-zinc-800 rounded px-2 py-1 focus:outline-none focus:border-indigo-500 font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-zinc-500 uppercase block mb-1">CVC Code</label>
                      <input 
                        type="password" 
                        value={stripeCard.cvc}
                        onChange={(e) => setStripeCard({ ...stripeCard, cvc: e.target.value })}
                        className="w-full bg-zinc-900 text-xs text-white border border-zinc-800 rounded px-2 py-1 focus:outline-none focus:border-indigo-500 font-mono"
                      />
                    </div>
                  </div>
                  <button 
                    type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2 rounded text-[10px] uppercase tracking-tighter cursor-pointer mt-1"
                  >
                    Authorize Stripe: ${cartTotalAmount.toFixed(2)}
                  </button>
                </form>
              </div>
            ) : checkoutStep === "processing" ? (
              <div className="bg-black/90 p-4 rounded-xl text-center space-y-2 z-20">
                <RefreshCw size={18} className="animate-spin text-indigo-400 mx-auto" />
                <p className="text-xs font-mono uppercase font-bold text-zinc-300">Evaluating 3D auth...</p>
                <p className="text-[9px] text-zinc-500">Stripe Payment Gateway secure handshaking in progress.</p>
              </div>
            ) : (
              <div className="bg-black/95 p-4 rounded-xl text-center space-y-3 z-20 border border-emerald-500/30">
                <CheckCircle2 size={22} className="text-emerald-500 mx-auto" />
                <div>
                  <h5 className="text-xs font-bold text-white uppercase tracking-tight">Receipt Approved</h5>
                  <p className="text-[10px] text-zinc-400 mt-1 font-mono">Status log update processed.</p>
                </div>
                <button 
                  onClick={() => setCheckoutStep("idle")}
                  className="w-full bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold py-1.5 rounded text-[10px] uppercase transition-colors"
                >
                  Return to Store
                </button>
              </div>
            )}
          </div>

          <div className="absolute -left-6 -bottom-6 text-7xl opacity-5 rotate-12 select-none">💳</div>
        </section>

        {/* 4. USER ACCOUNT COMPONENT cell (1x1 Space) */}
        <section className="bg-zinc-900/95 border border-zinc-800 rounded-[28px] p-6 flex flex-col justify-center gap-4 relative overflow-hidden" id="user-account-cell">
          
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600/10 border border-indigo-500/30 flex items-center justify-center font-black text-indigo-400 text-sm font-mono shadow-md">
              {currentUser.avatar}
            </div>
            <div>
              <p className="text-xs font-mono uppercase text-zinc-500 font-bold tracking-widest leading-none mb-1">Vantage Account</p>
              <h4 className="text-base font-black leading-none text-white">{currentUser.name}</h4>
              <span className="text-[9px] bg-indigo-600/20 text-indigo-400 px-2 py-0.5 rounded-full border border-indigo-500/20 font-bold uppercase mt-1 inline-block">
                {currentUser.status}
              </span>
            </div>
          </div>

          {/* Point loyalty progress tracker */}
          <div className="space-y-2 mt-2">
            <div className="flex justify-between text-[10px] uppercase font-bold text-zinc-400 font-mono">
              <span>Points Balance</span>
              <span className="text-indigo-400 font-black">{currentUser.points}p</span>
            </div>
            <div className="w-full h-1.5 bg-zinc-950 rounded-full overflow-hidden border border-zinc-850">
              <div 
                className="h-full bg-indigo-500 rounded-full transition-all duration-500" 
                style={{ width: `${Math.min(100, (currentUser.points / 2000) * 100)}%` }}
              ></div>
            </div>
            <p className="text-[9.5px] text-zinc-500 leading-tight">
              Earned 1 point per $1 spent. Reach 2,000 points to unlock Vantage Elite Concierge.
            </p>
          </div>

          {/* Account wishlists items mapping shortcut */}
          <div className="border-t border-zinc-800/80 pt-3">
            <span className="text-[10px] uppercase font-mono font-bold text-zinc-400 block mb-2">My Active Wishlist ({wishlist.length})</span>
            <div className="flex flex-wrap gap-1.5">
              {wishlist.map((item) => {
                const wp = products.find(p => p.id === item);
                return (
                  <span 
                    key={item} 
                    onClick={() => setSelectedProductId(item)}
                    className="cursor-pointer bg-zinc-950 border border-zinc-850 hover:border-indigo-400 hover:text-white transition-all text-zinc-400 px-2 py-1 rounded-lg text-[9.5px] flex items-center gap-1 font-semibold uppercase"
                  >
                    <span>{wp ? wp.icon : "📦"}</span>
                    <span className="truncate max-w-[65px]">{wp ? wp.name.replace(" PRECISION", "").replace(" COBALT", "") : item}</span>
                  </span>
                )
              })}
              {wishlist.length === 0 && (
                <span className="text-xs italic text-zinc-500">Wishlist empty. Click hearts in catalog!</span>
              )}
            </div>
          </div>

          <div className="absolute right-[-14px] top-[-14px] text-5xl opacity-5 rotate-12 select-none">🛡️</div>
        </section>

        {/* 5. CMS / THE JOURNAL BLOGS (1x1 Space) */}
        <section className="bg-zinc-900 border border-zinc-800 rounded-[28px] p-6 flex flex-col justify-between overflow-hidden" id="blog-cms-cell">
          
          <div className="flex-1 flex flex-col gap-4">
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen size={14} className="text-indigo-400" />
                <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest font-mono">From the Journal</span>
              </div>
              <button 
                onClick={() => setIsCreatingBlog(!isCreatingBlog)}
                className="text-[9px] bg-indigo-600 hover:bg-indigo-500 px-2 py-1 rounded-lg text-white font-bold uppercase border-none transition-colors"
              >
                {isCreatingBlog ? "View Posts" : "+ Write"}
              </button>
            </div>

            {/* Render dynamically added blog posts inside Bento box or CMS toggle creators */}
            {!isCreatingBlog ? (
              <div className="space-y-3 max-h-52 overflow-y-auto pr-1 flex-1 scrollbar-thin">
                {blogPosts.map((post) => (
                  <div key={post.id} className="group/post border-b border-zinc-800 pb-2.5 last:border-0 relative">
                    <div className="flex justify-between items-start text-[9px] text-zinc-500 font-mono mb-1 leading-none">
                      <span>{post.date} • {post.readTime}</span>
                      <button 
                        onClick={() => handleDeleteBlog(post.id, post.title)}
                        className="text-zinc-600 hover:text-rose-500 opacity-0 group-hover/post:opacity-100 transition-opacity p-0.5"
                        title="Delete Article"
                      >
                        <Trash2 size={9.5} />
                      </button>
                    </div>
                    <h5 className="text-sm font-black leading-tight text-white group-hover/post:text-indigo-400 cursor-pointer transition-colors" onClick={() => setReadBlogDetail(post)}>
                      {post.title}
                    </h5>
                    <p className="text-[10.5px] text-zinc-400 mt-1 line-clamp-2 leading-snug font-medium">
                      {post.excerpt}
                    </p>
                  </div>
                ))}
                {blogPosts.length === 0 && (
                  <span className="text-xs text-zinc-500 italic">No articles published. Write one using CMS panel.</span>
                )}
              </div>
            ) : (
              <form onSubmit={handlePublishBlog} className="space-y-2 text-xs text-left grow flex flex-col">
                <span className="text-[9px] font-mono font-bold text-zinc-500 uppercase tracking-widest leading-none mb-1">
                  CMS Publisher Engine
                </span>
                
                <input
                  type="text"
                  required
                  placeholder="Article Headline"
                  value={blogForm.title}
                  onChange={(e) => setBlogForm({ ...blogForm, title: e.target.value })}
                  className="w-full bg-black border border-zinc-800 rounded-lg px-2.5 py-1 text-[11px] text-white focus:outline-none focus:border-indigo-500"
                />

                <input
                  type="text"
                  placeholder="Short summary excerpt"
                  value={blogForm.excerpt}
                  onChange={(e) => setBlogForm({ ...blogForm, excerpt: e.target.value })}
                  className="w-full bg-black border border-zinc-800 rounded-lg px-2.5 py-1 text-[11px] text-white focus:outline-none focus:border-indigo-500"
                />

                <textarea
                  required
                  placeholder="Post content - support markdown styling..."
                  value={blogForm.content}
                  onChange={(e) => setBlogForm({ ...blogForm, content: e.target.value })}
                  rows={3}
                  className="w-full bg-black border border-zinc-800 rounded-lg px-2.5 py-1.5 text-[10px] text-zinc-200 focus:outline-none focus:border-indigo-500 flex-1 resize-none font-mono"
                />

                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="5 min read"
                    value={blogForm.readTime}
                    onChange={(e) => setBlogForm({ ...blogForm, readTime: e.target.value })}
                    className="w-2/3 bg-black border border-zinc-800 rounded-lg px-2 py-1 text-[10px] text-white focus:outline-none focus:border-indigo-500 font-mono"
                  />
                  <button type="submit" className="w-1/3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold p-1 rounded font-mono text-[10px] uppercase">
                    Publish
                  </button>
                </div>
              </form>
            )}

          </div>

          <div className="flex items-center justify-between text-[10px] text-zinc-500 mt-3 pt-3 border-t border-zinc-800/80">
            <span>Author Node Alpha</span>
            <span className="hover:text-white cursor-pointer transition-colors" onClick={() => setReadBlogDetail(blogPosts[0])}>Read Latest →</span>
          </div>
        </section>

        {/* 6. AI SUPPORT DESK CHAT BOT & ASSISTANT (1x1 or 1x2 Space - Dynamic layout) */}
        <section className="bg-zinc-900 border border-zinc-850 rounded-[28px] p-5 flex flex-col justify-between overflow-hidden" id="support-chat-cell">
          
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></div>
              <span className="text-[10px] font-black uppercase text-zinc-400 tracking-widest font-mono">Support Active</span>
            </div>
            <span className="text-[9px] bg-zinc-950 px-2 py-0.5 rounded-full text-indigo-400 font-mono border border-zinc-850">
              Gemini Powered
            </span>
          </div>

          {/* Active Chat Conversation Log */}
          <div className="flex-1 min-h-[190px] max-h-[220px] overflow-y-auto bg-zinc-950 p-3 rounded-2xl border border-zinc-85 w-full flex flex-col gap-2 scrollbar-thin">
            {chatMessages.map((msg, i) => (
              <div 
                key={i} 
                className={`max-w-[90%] p-2.5 rounded-xl text-xs flex flex-col ${
                  msg.role === "user" 
                    ? "bg-indigo-600 text-white self-end rounded-tr-none text-right font-medium" 
                    : "bg-zinc-900 text-zinc-300 self-start rounded-tl-none font-medium text-left bg-gradient-to-br from-zinc-900 to-zinc-950 border border-zinc-850"
                }`}
              >
                <p className="leading-snug break-words">{msg.text}</p>
                <span className="text-[8px] opacity-75 mt-1 block font-mono uppercase tracking-tighter">
                  {msg.role === "user" ? "You" : "Vantage Bot"} • {msg.timestamp}
                </span>
              </div>
            ))}
            {isChatTyping && (
              <div className="bg-zinc-900/40 text-zinc-500 p-2 text-[10px] self-start rounded-xl font-mono flex items-center gap-1.5 border border-zinc-850 max-w-[80%]">
                <span className="inline-block w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce"></span>
                <span className="inline-block w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></span>
                <span className="inline-block w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce" style={{ animationDelay: "0.4s" }}></span>
                <span>Generating critique response...</span>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Chat text input */}
          <form onSubmit={handleSendSupportMessage} className="mt-3.5 flex gap-2 w-full">
            <input
              type="text"
              placeholder="Ask specs, stock levels, order delivery..."
              value={chatInput}
              aria-label="Ask support question"
              onChange={(e) => setChatInput(e.target.value)}
              className="flex-1 bg-black border border-zinc-800 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-indigo-500 text-zinc-200 placeholder-zinc-650 font-medium"
            />
            <button 
              type="submit" 
              className="bg-indigo-600 hover:bg-indigo-500 text-white w-9 h-9 rounded-xl flex items-center justify-center border-none transition-colors"
              title="Send Helpdesk Query"
            >
              <Send size={13} />
            </button>
          </form>

        </section>

        {/* 7. PERSONALIZED RECOMMENDER cell (1x1 Space - recommender engine) */}
        <section className="bg-zinc-900 border border-zinc-800 rounded-[28px] p-5 flex flex-col justify-between" id="recommendations-cell">
          
          <div className="flex items-center gap-2 mb-3">
            <Sparkles size={14} className="text-indigo-400" />
            <h3 className="text-[10px] font-black text-zinc-500 uppercase tracking-widest font-mono">Personalized Picks</h3>
          </div>

          <div className="space-y-2.5 flex-1 max-h-[220px] overflow-y-auto pr-1 scrollbar-thin">
            {aiRecommendations.map((rec) => {
              const rp = products.find(p => p.id === rec.productId);
              return (
                <div key={rec.productId} style={{ contentVisibility: 'auto' }} className="p-3 bg-zinc-950 rounded-2xl border border-zinc-850 hover:border-indigo-500/40 hover:bg-zinc-950/80 transition-all text-xs flex flex-col justify-between shrink-0 group">
                  <div className="flex items-center gap-2.5">
                    <span className="text-xl w-7 h-7 rounded-lg bg-zinc-900 border border-zinc-850 flex items-center justify-center">
                      {rec.emoji}
                    </span>
                    <div className="flex flex-col">
                      <span className="font-extrabold uppercase text-indigo-400 tracking-tight text-[11px] leading-tight pb-0.5">
                        {rec.name}
                      </span>
                      <span className="text-[9.5px] text-zinc-500 uppercase font-bold leading-none">
                        Category: {rp ? rp.category : "Vantage"}
                      </span>
                    </div>
                  </div>
                  
                  <p className="text-[10px] text-zinc-400 leading-snug mt-2 italic font-medium">
                    "{rec.reason}"
                  </p>

                  <div className="flex items-center justify-between border-t border-zinc-900/60 pt-2 mt-2">
                    <span className="font-mono text-[10.5px] font-extrabold text-white">${rp ? rp.price : "120.00"}</span>
                    <button 
                      onClick={() => rp && addToCart(rp.id, rp.name, rp.price, rp.icon)}
                      className="px-3 py-1 bg-white hover:bg-indigo-400 text-black font-bold text-[9.5px] rounded-lg uppercase tracking-tight leading-none"
                    >
                      Buy +
                    </button>
                  </div>
                </div>
              );
            })}
            {aiRecommendations.length === 0 && (
              <span className="text-zinc-500 text-xs italic block text-center py-10">Calculated suggestions rendering...</span>
            )}
          </div>

          <p className="text-[9px] text-zinc-500 leading-tight mt-3 font-mono">
            Analyzed dynamically from physical shopping behaviors.
          </p>
        </section>

        {/* 8. ADMIN REPORTING GENERAL DASHBOARD (2x1 bottom grid or span block) */}
        <section className="md:col-span-2 bg-[#0b0b0e] border border-zinc-800/80 rounded-[28px] p-6 flex flex-col justify-between gap-5 relative overflow-hidden" id="admin-analytics-cell">
          
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between w-full border-b border-zinc-900 pb-4 gap-3 z-10">
            <div className="flex items-center gap-2.5">
              <Database size={15} className="text-indigo-400" />
              <div>
                <h3 className="text-xs font-black text-zinc-400 uppercase tracking-widest leading-none mb-1">Sales Reporting & Telemetry</h3>
                <p className="text-[10px] text-zinc-500 font-mono leading-none">Vantage Backend Administrative Console</p>
              </div>
            </div>
            
            {/* Quick Metrics highlights */}
            <div className="flex gap-4 font-mono">
              <div className="bg-zinc-900 px-3 py-1 rounded-xl border border-zinc-850">
                <span className="text-[8px] text-zinc-500 uppercase block">Total Revenue</span>
                <span className="text-xs font-extrabold text-emerald-400">${analytics ? analytics.totalRevenue.toFixed(2) : "617.00"}</span>
              </div>
              <div className="bg-zinc-900 px-3 py-1 rounded-xl border border-zinc-850">
                <span className="text-[8px] text-zinc-500 uppercase block">Orders Placed</span>
                <span className="text-xs font-extrabold text-indigo-400">{analytics ? analytics.totalOrders : 2}</span>
              </div>
              <div className="bg-zinc-900 px-3 py-1 rounded-xl border border-zinc-850">
                <span className="text-[8px] text-zinc-500 uppercase block">System Clients</span>
                <span className="text-xs font-extrabold text-[#fafafa]">{analytics ? analytics.uniqueCustomers : 2}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1 z-10 w-full">
            
            {/* Interactive SVG Bar chart rendering Weekly Revenue (Analytics metrics) */}
            <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-900 flex flex-col justify-between text-left h-[180px]">
              <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500 uppercase">
                <span className="flex items-center gap-1.5"><TrendingUp size={11} className="text-indigo-400" /> Weekly Activity</span>
                <span className="text-emerald-400 font-bold">+18.5% Growth</span>
              </div>

              {/* Responsive SVG Chart bars rendering */}
              <div className="flex-1 flex items-end gap-2.5 px-2 mt-4 min-h-[90px]">
                {analytics && analytics.dailyBreakdown.map((item, idx) => {
                  const maxAmt = Math.max(...analytics.dailyBreakdown.map(d => d.amount), 500);
                  const hPercentage = Math.max(5, (item.amount / maxAmt) * 100);
                  return (
                    <div key={idx} className="flex-1 flex flex-col items-center justify-end h-full relative group">
                      {/* Tooltip on hover */}
                      <span className="absolute bottom-full mb-1 bg-indigo-600 text-[8px] font-mono font-bold px-1 rounded text-white opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-30">
                        ${item.amount.toFixed(0)}
                      </span>
                      <div 
                        className={`w-full rounded-t ${
                          item.day === "Sat" || item.day === "Fri" 
                            ? "bg-indigo-600 cursor-pointer hover:bg-indigo-400" 
                            : "bg-indigo-600/30 border-t border-indigo-500 hover:bg-indigo-600/60"
                        }`} 
                        style={{ height: `${hPercentage}%` }}
                      ></div>
                      <span className="text-[9px] text-zinc-500 font-mono mt-1 w-full text-center tracking-tighter truncate uppercase">{item.day}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Scrolling Telemetry Log Screen (Audit Trail logging user behaviors) */}
            <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-900 flex flex-col text-left h-[180px]">
              <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest border-b border-zinc-900 pb-1.5 mb-2 block font-extrabold">
                Real-Time Telemetry Audit Trail
              </span>
              <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 font-mono text-[9px] text-zinc-400 scrollbar-thin">
                {analytics && analytics.telemetryLogs.map((log, idx) => (
                  <div key={idx} className="flex items-start gap-2 leading-tight">
                    <span className="text-zinc-650 select-none">[{log.timestamp}]</span>
                    <span className="text-zinc-300 break-words flex-1">{log.event}</span>
                  </div>
                ))}
                {!analytics && (
                  <span className="text-zinc-600 italic">Listening for business events...</span>
                )}
              </div>
            </div>

          </div>

          {/* Active Placed Orders dispatch manager (Order Management UI) */}
          <div className="z-10 bg-zinc-950 p-4 rounded-2xl border border-zinc-900">
            <span className="text-[9.5px] font-mono font-bold text-zinc-500 uppercase tracking-widest block mb-2 text-left">
              Operational Logistics Dashboard (Dispatch Board)
            </span>
            <div className="max-h-28 overflow-y-auto space-y-2 pr-1 text-left scrollbar-thin">
              {analytics && analytics.orders.map((ord) => (
                <div key={ord.id} className="text-xs bg-zinc-900 p-2.5 rounded-xl flex flex-col md:flex-row items-start md:items-center justify-between border border-zinc-850 gap-2 font-medium">
                  <div className="flex items-center gap-3">
                    <span className="text-xl bg-black border border-zinc-800 p-1 rounded-lg leading-none">
                      {ord.items[0]?.icon || "📦"}
                    </span>
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-white font-mono uppercase">{ord.id}</span>
                        <span className="text-[9px] text-zinc-505 font-mono">{ord.date}</span>
                      </div>
                      <p className="text-xs text-zinc-400 capitalize">
                        Customer: <span className="text-zinc-300">{ord.customerName}</span> ({ord.customerStatus})
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 w-full md:w-auto md:justify-end">
                    <span className="text-[10px] font-mono font-bold text-zinc-300 mr-2">${ord.total.toFixed(2)}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-bold tracking-tight uppercase ${
                      ord.status === "Delivered" 
                        ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"
                        : ord.status === "Shipped"
                          ? "bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 animate-pulse"
                          : "bg-yellow-500/10 border border-yellow-500/20 text-yellow-500"
                    }`}>
                      {ord.status}
                    </span>
                    {ord.status !== "Delivered" && (
                      <button 
                        onClick={() => handleMarkDelivered(ord.id)}
                        className="bg-zinc-800 hover:bg-emerald-800 hover:text-white text-zinc-300 font-bold px-2.5 py-1 rounded text-[9.5px] uppercase tracking-tighter transition-colors border border-none cursor-pointer"
                      >
                        Dispatch ✔
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="absolute right-[-10px] bottom-[-10px] text-6xl opacity-5 rotate-12 select-none">📈</div>
        </section>

      </main>

      {/* Dynamic Journal Blog Full-Content details Drawer Dialog popup screen */}
      {readBlogDetail && (
        <div className="fixed inset-0 bg-black/85 flex items-center justify-center p-4 z-40 backdrop-blur-md">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-zinc-900 border border-zinc-800 p-6 rounded-3xl max-w-2xl w-full max-h-[85vh] overflow-y-auto space-y-4 shadow-2xl relative"
          >
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] text-zinc-500 font-mono uppercase font-bold block">{readBlogDetail.date} • {readBlogDetail.readTime}</span>
                <h3 className="text-2xl font-black text-white mt-1 uppercase leading-tight tracking-tight">{readBlogDetail.title}</h3>
              </div>
              <button 
                onClick={() => setReadBlogDetail(null)}
                className="bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-white px-3 py-1.5 rounded-xl text-xs uppercase"
              >
                Close
              </button>
            </div>
            
            <p className="text-zinc-300 leading-relaxed text-sm font-medium border-t border-zinc-850 pt-4 cursor-text">
              {readBlogDetail.content}
            </p>
            
            <div className="border-t border-zinc-850 pt-3 text-[10px] text-zinc-500 font-mono flex justify-between items-center bg-zinc-950/40 p-3 rounded-2xl">
              <span>Vantage Editorial Desk • All Rights Preserved</span>
              <span>Secure Document Node</span>
            </div>
          </motion.div>
        </div>
      )}

      {/* Bottom Micro-Bar Footer Info */}
      <footer className="flex flex-col md:flex-row items-center justify-between py-4 mt-2 px-4 text-[10px] text-zinc-500 font-mono border-t border-zinc-900 gap-3" id="vantage-footer">
        <div className="flex flex-wrap gap-4 md:gap-6 justify-center md:justify-start">
          <span>TERM: USD/GLOBAL</span>
          <span>GATEWAY: STRIPE_ENCRYPTED</span>
          <span>ROUTING_KEY: VERIFIED_GCP</span>
          <span>VERSION: 5.1.0-PRO</span>
        </div>
        <div className="flex gap-4">
          <span className="hover:text-zinc-300 cursor-pointer">PRIVACY POLICY</span>
          <span>© 2026 VANTAGE BENTO COMMERCE</span>
        </div>
      </footer>

    </div>
  );
}
