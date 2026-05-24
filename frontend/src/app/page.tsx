"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { auth, db } from '@/lib/firebase';
import { collection, getDocs, addDoc } from 'firebase/firestore';
import { onAuthStateChanged, signOut } from 'firebase/auth';

interface Listing {
  id: string;
  type: string;
  breed: string;
  price: number;
  location: string;
  images: string[];
  ageYears?: number;
  weightKg?: number;
  milkProductionLiters?: number;
  sellerId?: string;
  createdAt?: any;
  lactationNumber?: number;
  pregnancyStatus?: boolean;
  vaccinationStatus?: boolean;
  sellerName?: string;
  sellerPhone?: string;
}

export default function Home() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  // Tab State: 'marketplace' | 'wishlist' | 'mylistings'
  const [activeTab, setActiveTab] = useState<string>("marketplace");

  // Filter States
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [minPrice, setMinPrice] = useState<string>("");
  const [maxPrice, setMaxPrice] = useState<string>("");
  const [minMilk, setMinMilk] = useState<string>("All");
  const [sortOption, setSortOption] = useState<string>("newest");
  const [vaccinatedOnly, setVaccinatedOnly] = useState<boolean>(false);
  const [pregnantOnly, setPregnantOnly] = useState<boolean>(false);

  // Favorites/Wishlist State
  const [favorites, setFavorites] = useState<string[]>([]);

  // Modal State
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [showEnquirySuccess, setShowEnquirySuccess] = useState(false);
  const [enquiryMessage, setEnquiryMessage] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setIsAuthenticated(!!user);
      setUserEmail(user ? user.email : null);
      setCurrentUserId(user ? user.uid : null);
    });

    const fetchListings = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "listings"));
        const data: Listing[] = [];
        querySnapshot.forEach((doc) => {
          data.push({ id: doc.id, ...doc.data() } as Listing);
        });
        setListings(data);
      } catch (err) {
        console.error("Error fetching from Firebase:", err);
      } finally {
        setLoading(false);
      }
    };

    // Load favorites from localStorage
    const savedFavorites = localStorage.getItem('pashushala_favorites');
    if (savedFavorites) {
      setFavorites(JSON.parse(savedFavorites));
    }

    fetchListings();
    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setIsAuthenticated(false);
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  const toggleFavorite = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    let updatedFavorites;
    if (favorites.includes(id)) {
      updatedFavorites = favorites.filter(favId => favId !== id);
    } else {
      updatedFavorites = [...favorites, id];
    }
    setFavorites(updatedFavorites);
    localStorage.setItem('pashushala_favorites', JSON.stringify(updatedFavorites));
  };

  const handleEnquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowEnquirySuccess(true);
    setTimeout(() => {
      setShowEnquirySuccess(false);
      setSelectedListing(null);
      setEnquiryMessage("");
    }, 2500);
  };

  const categories = [
    { name: "All", icon: "🌐" },
    { name: "Cow", icon: "🐄" },
    { name: "Buffalo", icon: "🐃" },
    { name: "Goat", icon: "🐐" },
    { name: "Horse", icon: "🐎" },
    { name: "Sheep", icon: "🐑" }
  ];

  // Filtering Logic
  const filteredListings = listings
    .filter(l => {
      // Tab filter
      if (activeTab === "wishlist") {
        if (!favorites.includes(l.id)) return false;
      } else if (activeTab === "mylistings") {
        if (!currentUserId || l.sellerId !== currentUserId) return false;
      }

      // Search term match (Breed or Location or Type or Seller)
      const matchesSearch = 
        l.breed?.toLowerCase().includes(searchTerm.toLowerCase()) || 
        l.type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        l.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        l.sellerName?.toLowerCase().includes(searchTerm.toLowerCase());

      // Category match
      const matchesCategory = selectedCategory === "All" || l.type?.toLowerCase() === selectedCategory.toLowerCase();

      // Price match
      const matchesMinPrice = minPrice === "" || l.price >= Number(minPrice);
      const matchesMaxPrice = maxPrice === "" || l.price <= Number(maxPrice);

      // Milk yield match
      let matchesMilk = true;
      if (minMilk !== "All" && l.milkProductionLiters !== undefined) {
        matchesMilk = l.milkProductionLiters >= Number(minMilk);
      } else if (minMilk !== "All") {
        matchesMilk = false; 
      }

      // Health / Breeding filters
      const matchesVaccination = !vaccinatedOnly || l.vaccinationStatus === true;
      const matchesPregnancy = !pregnantOnly || l.pregnancyStatus === true;

      return matchesSearch && matchesCategory && matchesMinPrice && matchesMaxPrice && matchesMilk && matchesVaccination && matchesPregnancy;
    })
    .sort((a, b) => {
      if (sortOption === "priceLowHigh") return a.price - b.price;
      if (sortOption === "priceHighLow") return b.price - a.price;
      if (sortOption === "milkHighest") {
        return (b.milkProductionLiters || 0) - (a.milkProductionLiters || 0);
      }
      // default: newest
      const dateA = a.createdAt?.seconds ? a.createdAt.seconds * 1000 : (a.createdAt ? new Date(a.createdAt).getTime() : 0);
      const dateB = b.createdAt?.seconds ? b.createdAt.seconds * 1000 : (b.createdAt ? new Date(b.createdAt).getTime() : 0);
      return dateB - dateA;
    });

  const resetFilters = () => {
    setSelectedCategory("All");
    setMinPrice("");
    setMaxPrice("");
    setMinMilk("All");
    setSortOption("newest");
    setSearchTerm("");
    setVaccinatedOnly(false);
    setPregnantOnly(false);
  };

  const seedMockData = async () => {
    setLoading(true);
    const mockListings = [
      {
        type: "Cow",
        breed: "Sahiwal Purebred",
        price: 65000,
        location: "Karnal, Haryana",
        images: ["https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?q=80&w=600&auto=format&fit=crop"],
        ageYears: 4,
        weightKg: 420,
        milkProductionLiters: 16,
        lactationNumber: 2,
        pregnancyStatus: false,
        vaccinationStatus: true,
        sellerName: "Sohan Singh",
        sellerPhone: "9876543210",
        createdAt: new Date()
      },
      {
        type: "Buffalo",
        breed: "Murrah Premium",
        price: 95000,
        location: "Rohtak, Punjab",
        images: ["https://images.unsplash.com/photo-1596733430284-f7437764b1a9?q=80&w=600&auto=format&fit=crop"],
        ageYears: 5,
        weightKg: 550,
        milkProductionLiters: 22,
        lactationNumber: 3,
        pregnancyStatus: true,
        vaccinationStatus: true,
        sellerName: "Gurcharan Singh",
        sellerPhone: "9888877777",
        createdAt: new Date()
      },
      {
        type: "Cow",
        breed: "Gir Cow",
        price: 75000,
        location: "Rajkot, Gujarat",
        images: ["https://images.unsplash.com/photo-1546182990-dffeafbe841d?q=80&w=600&auto=format&fit=crop"],
        ageYears: 3,
        weightKg: 380,
        milkProductionLiters: 14,
        lactationNumber: 1,
        pregnancyStatus: true,
        vaccinationStatus: true,
        sellerName: "Ramesh Bhai",
        sellerPhone: "9777766666",
        createdAt: new Date()
      },
      {
        type: "Goat",
        breed: "Jamnapari Dairy",
        price: 18000,
        location: "Bareilly, Uttar Pradesh",
        images: ["https://images.unsplash.com/photo-1524429656589-6633a470097c?q=80&w=600&auto=format&fit=crop"],
        ageYears: 2,
        weightKg: 45,
        milkProductionLiters: 4,
        lactationNumber: 1,
        pregnancyStatus: false,
        vaccinationStatus: true,
        sellerName: "Mohammad Arif",
        sellerPhone: "9666655555",
        createdAt: new Date()
      },
      {
        type: "Horse",
        breed: "Marwari Stallion",
        price: 250000,
        location: "Jodhpur, Rajasthan",
        images: ["https://images.unsplash.com/photo-1553284965-83fd3e82fa52?q=80&w=600&auto=format&fit=crop"],
        ageYears: 6,
        weightKg: 480,
        milkProductionLiters: 0,
        lactationNumber: 0,
        pregnancyStatus: false,
        vaccinationStatus: false,
        sellerName: "Ranvijay Singh",
        sellerPhone: "9555544444",
        createdAt: new Date()
      }
    ];

    try {
      for (const item of mockListings) {
        await addDoc(collection(db, "listings"), item);
      }
      alert("Successfully seeded 5 premium listings! Reloading...");
      window.location.reload();
    } catch (error: any) {
      console.error("Error seeding listings:", error);
      alert("Failed to seed data: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-800 pb-20 font-sans">
      {/* Premium Header */}
      <header className="p-4 flex justify-between items-center bg-white/90 backdrop-blur-md sticky top-0 z-40 border-b border-slate-100 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🚜</span>
          <h1 className="text-2xl font-black text-emerald-700 tracking-tight">Pashushala</h1>
        </div>
        <div className="flex items-center gap-4">
          {isAuthenticated && userEmail && (
            <span className="hidden md:inline-block text-xs font-semibold px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full">
              👤 {userEmail}
            </span>
          )}
          <div className="space-x-2">
            {!isAuthenticated ? (
              <Link href="/login" className="text-sm font-bold text-emerald-700 px-4 py-2 hover:bg-emerald-50 rounded-full transition-all">Login</Link>
            ) : (
              <button onClick={handleLogout} className="text-sm font-bold text-emerald-700 px-4 py-2 hover:bg-emerald-50 rounded-full transition-all">Logout</button>
            )}
            <Link href="/add-listing" className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold px-5 py-2.5 rounded-full transition-all shadow-md hover:shadow-lg active:scale-95">Post Ad</Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="px-4 pt-12 pb-16 bg-gradient-to-br from-emerald-700 via-emerald-800 to-[#1e321a] text-white rounded-b-[2rem] shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 opacity-10 text-9xl">🌾</div>
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <h2 className="text-4xl md:text-5xl font-extrabold mb-3 leading-tight tracking-tight">
            India's Trusted Livestock Marketplace
          </h2>
          <p className="text-emerald-100/90 text-sm md:text-base mb-8 max-w-lg mx-auto">
            Directly buy or sell cows, buffaloes, and more with verified listings, clear pricing, and no middleman.
          </p>
          
          <div className="flex flex-col md:flex-row gap-3 max-w-2xl mx-auto bg-white p-2.5 rounded-2xl md:rounded-full shadow-2xl items-stretch md:items-center">
            <div className="flex-1 flex items-center px-3 gap-2 bg-slate-50 md:bg-transparent rounded-full py-2 md:py-0">
              <span className="text-slate-400">🔍</span>
              <input 
                type="text" 
                placeholder="Search breed (e.g., Gir, Murrah), location..." 
                className="w-full text-slate-800 bg-transparent focus:outline-none placeholder:text-slate-400 text-sm font-medium"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <div className="flex gap-2">
              <button 
                onClick={() => setShowFilters(!showFilters)}
                className={`px-4 py-2.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 border ${
                  showFilters 
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                    : 'bg-slate-100 text-slate-700 border-transparent hover:bg-slate-200'
                }`}
              >
                ⚙️ Filters {showFilters ? '▲' : '▼'}
              </button>
              
              <button className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-2.5 rounded-full text-sm shadow-md hover:shadow-lg transition-all flex items-center gap-1.5">
                Search
              </button>
            </div>
          </div>

          {/* Advanced Collapsible Filter Dashboard */}
          {showFilters && (
            <div className="mt-4 bg-white text-slate-800 p-6 rounded-2xl shadow-xl max-w-2xl mx-auto border border-slate-100 transition-all text-left animate-fadeIn">
              <div className="flex justify-between items-center mb-4 pb-2 border-b border-slate-100">
                <h4 className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5">
                  🛠️ Refine Search Options
                </h4>
                <button 
                  onClick={resetFilters}
                  className="text-xs text-red-600 hover:text-red-700 font-bold hover:underline"
                >
                  Reset All Filters
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Price Range */}
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Price Range (₹)</label>
                  <div className="flex items-center gap-2">
                    <input 
                      type="number" 
                      placeholder="Min" 
                      value={minPrice}
                      onChange={(e) => setMinPrice(e.target.value)}
                      className="w-full p-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-500"
                    />
                    <span className="text-slate-400 text-xs">to</span>
                    <input 
                      type="number" 
                      placeholder="Max" 
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                      className="w-full p-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                {/* Milk Production */}
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Min Milk Production (L/day)</label>
                  <select 
                    value={minMilk} 
                    onChange={(e) => setMinMilk(e.target.value)}
                    className="w-full p-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-500"
                  >
                    <option value="All">Any Capacity</option>
                    <option value="5">5+ Liters</option>
                    <option value="10">10+ Liters</option>
                    <option value="15">15+ Liters</option>
                    <option value="20">20+ Liters</option>
                  </select>
                </div>

                {/* Sort Order */}
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-600 mb-1">Sort Results By</label>
                  <div className="flex gap-2 flex-wrap">
                    {[
                      { value: "newest", label: "🗓️ Newest First" },
                      { value: "priceLowHigh", label: "📈 Price: Low to High" },
                      { value: "priceHighLow", label: "📉 Price: High to Low" },
                      { value: "milkHighest", label: "🥛 Highest Milk Yield" }
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setSortOption(opt.value)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                          sortOption === opt.value
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Health & Breeding Toggles */}
                <div className="md:col-span-2 flex gap-6 mt-2 pt-2 border-t border-slate-100">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input 
                      type="checkbox" 
                      checked={vaccinatedOnly} 
                      onChange={(e) => setVaccinatedOnly(e.target.checked)}
                      className="w-4 h-4 accent-emerald-600 border-slate-300 rounded focus:ring-emerald-500"
                    />
                    <span className="text-xs font-bold text-slate-700">🛡️ Vaccinated Only</span>
                  </label>
                  
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input 
                      type="checkbox" 
                      checked={pregnantOnly} 
                      onChange={(e) => setPregnantOnly(e.target.checked)}
                      className="w-4 h-4 accent-emerald-600 border-slate-300 rounded focus:ring-emerald-500"
                    />
                    <span className="text-xs font-bold text-slate-700">🤰 Pregnant Only</span>
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Dashboard Sub-Navigation Tabs */}
      <section className="mt-8 px-4 max-w-6xl mx-auto border-b border-slate-200">
        <div className="flex gap-6">
          <button
            onClick={() => { setActiveTab("marketplace"); resetFilters(); }}
            className={`pb-3 text-sm font-bold border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === "marketplace"
                ? "border-emerald-600 text-emerald-700 font-extrabold"
                : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
          >
            🚜 Marketplace
          </button>
          
          <button
            onClick={() => { setActiveTab("wishlist"); resetFilters(); }}
            className={`pb-3 text-sm font-bold border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === "wishlist"
                ? "border-emerald-600 text-emerald-700 font-extrabold"
                : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
          >
            ❤️ My Wishlist ({favorites.length})
          </button>

          {isAuthenticated && (
            <button
              onClick={() => { setActiveTab("mylistings"); resetFilters(); }}
              className={`pb-3 text-sm font-bold border-b-2 transition-all flex items-center gap-1.5 ${
                activeTab === "mylistings"
                  ? "border-emerald-600 text-emerald-700 font-extrabold"
                  : "border-transparent text-slate-500 hover:text-slate-700"
              }`}
            >
              👤 My Listings
            </button>
          )}
        </div>
      </section>

      {/* Categories Bar */}
      <section className="py-8 px-4 max-w-6xl mx-auto">
        <h3 className="text-lg font-bold mb-4 text-slate-900 flex items-center gap-1.5">
          <span>🏷️</span> Browse Categories
        </h3>
        <div className="flex gap-3 overflow-x-auto pb-4 no-scrollbar">
          {categories.map(c => (
            <button 
              key={c.name} 
              onClick={() => setSelectedCategory(c.name)}
              className={`min-w-[100px] p-3 rounded-2xl flex flex-col items-center gap-2 cursor-pointer transition-all border shadow-sm ${
                selectedCategory === c.name 
                  ? 'bg-emerald-600 border-emerald-600 text-white scale-105 shadow-md' 
                  : 'bg-white border-slate-100 hover:border-slate-300 text-slate-700'
              }`}
            >
              <div className="text-3xl">{c.icon}</div>
              <span className="text-xs font-bold">{c.name}s</span>
            </button>
          ))}
        </div>
      </section>

      {/* Main Listing Section */}
      <section className="px-4 max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-xl font-extrabold text-slate-900 flex items-center gap-1.5">
              <span>🌟</span> Livestock for Sale
            </h3>
            <p className="text-xs text-slate-500 font-medium">Showing {filteredListings.length} matching livestock ads</p>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={seedMockData}
              className="text-xs bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1.5 rounded-full font-bold hover:bg-emerald-100 transition-all active:scale-95"
            >
              🌾 Seed Demo Data
            </button>
            <span 
              onClick={resetFilters} 
              className="text-emerald-700 text-xs font-extrabold cursor-pointer hover:underline"
            >
              Clear filters
            </span>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400">
            <div className="animate-spin text-3xl mb-3">🔄</div>
            <p className="text-sm font-semibold">Loading listings from Firebase...</p>
          </div>
        ) : filteredListings.length === 0 ? (
          <div className="text-center bg-white p-12 rounded-2xl border border-slate-100 shadow-sm max-w-md mx-auto">
            <div className="text-5xl mb-4">🤠</div>
            <h4 className="font-extrabold text-slate-900 mb-1">No Livestock Found</h4>
            <p className="text-xs text-slate-500 mb-6">We couldn't find any matches. You can reset filters or seed demo listings for testing.</p>
            <div className="flex justify-center gap-3">
              <button 
                onClick={resetFilters}
                className="px-5 py-2.5 bg-slate-100 text-slate-800 rounded-full text-xs font-bold hover:bg-slate-200 transition-all"
              >
                Reset Search Filter
              </button>
              <button 
                onClick={seedMockData}
                className="px-5 py-2.5 bg-emerald-600 text-white rounded-full text-xs font-bold hover:bg-emerald-700 transition-all shadow-md"
              >
                🌾 Seed Demo Listings
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredListings.map(listing => {
              const isFav = favorites.includes(listing.id);
              return (
                <div 
                  key={listing.id} 
                  onClick={() => setSelectedListing(listing)}
                  className="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-100 group cursor-pointer relative flex flex-col"
                >
                  {/* Top Badges */}
                  <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-md text-white text-xs font-extrabold px-3 py-1.5 rounded-full z-10 shadow-md">
                    ₹{listing.price?.toLocaleString('en-IN') || 0}
                  </div>
                  
                  {/* Favorite Button */}
                  <button 
                    onClick={(e) => toggleFavorite(listing.id, e)}
                    className="absolute top-3 right-3 w-9 h-9 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-md z-10 transition-transform active:scale-75 hover:bg-white text-lg"
                  >
                    {isFav ? '❤️' : '🤍'}
                  </button>

                  {/* Animal Image */}
                  <div className="h-52 w-full overflow-hidden bg-slate-50 relative">
                    <img 
                      src={listing.images?.[0] || 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?q=80&w=400&auto=format&fit=crop'} 
                      alt={`${listing.breed} ${listing.type}`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-900/60 to-transparent p-3 pt-8">
                      <span className="text-white text-xs font-semibold px-2 py-0.5 bg-emerald-600 rounded-md">
                        {listing.type}
                      </span>
                    </div>
                  </div>

                  {/* Animal Specifications */}
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="font-extrabold text-lg text-slate-900 group-hover:text-emerald-700 transition-colors mb-2">
                        {listing.breed}
                      </h4>

                      {/* Attribute Pills */}
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {listing.milkProductionLiters !== undefined && listing.milkProductionLiters > 0 && (
                          <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg flex items-center gap-1">
                            🥛 {listing.milkProductionLiters} L/day
                          </span>
                        )}
                        {listing.weightKg && (
                          <span className="text-xs font-bold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-lg flex items-center gap-1">
                            ⚖️ {listing.weightKg} kg
                          </span>
                        )}
                        {listing.ageYears && (
                          <span className="text-xs font-bold text-indigo-800 bg-indigo-50 px-2.5 py-1 rounded-lg flex items-center gap-1">
                            🎂 {listing.ageYears} yrs
                          </span>
                        )}
                        {listing.lactationNumber !== undefined && listing.lactationNumber > 0 && (
                          <span className="text-xs font-bold text-teal-800 bg-teal-50 px-2.5 py-1 rounded-lg flex items-center gap-1">
                            🍼 {listing.lactationNumber} Calving
                          </span>
                        )}
                        {listing.pregnancyStatus && (
                          <span className="text-xs font-bold text-purple-800 bg-purple-50 px-2.5 py-1 rounded-lg flex items-center gap-1">
                            🤰 Pregnant
                          </span>
                        )}
                        {listing.vaccinationStatus && (
                          <span className="text-xs font-bold text-blue-800 bg-blue-50 px-2.5 py-1 rounded-lg flex items-center gap-1">
                            🛡️ Vaccinated
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex justify-between items-center gap-2">
                      <span className="text-xs font-bold text-slate-500 truncate max-w-[120px]">
                        📍 {listing.location}
                      </span>
                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        {listing.sellerName && (
                          <span className="text-[10px] font-semibold text-slate-400 max-w-[80px] truncate" title={listing.sellerName}>
                            👤 {listing.sellerName}
                          </span>
                        )}
                        <span className="text-xs font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full">
                          ✓ Verified
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Details & Inquiry Modal */}
      {selectedListing && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl overflow-hidden shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto relative border border-slate-100">
            {/* Close Button */}
            <button 
              onClick={() => setSelectedListing(null)}
              className="absolute top-4 right-4 w-9 h-9 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-full flex items-center justify-center text-lg z-10 transition-colors"
            >
              ✕
            </button>

            {/* Modal Image */}
            <div className="h-56 bg-slate-100 relative">
              <img 
                src={selectedListing.images?.[0] || 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?q=80&w=400&auto=format&fit=crop'} 
                alt={selectedListing.breed} 
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-4 left-4 bg-slate-900/80 text-white font-black text-xl px-4 py-2 rounded-2xl shadow-lg">
                ₹{selectedListing.price?.toLocaleString('en-IN')}
              </div>
            </div>

            {/* Modal Content */}
            <div className="p-6">
              <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">
                Verified Listing
              </span>
              
              <h3 className="text-2xl font-black text-slate-900 mt-3 mb-4">
                {selectedListing.breed} {selectedListing.type}
              </h3>

              <div className="grid grid-cols-3 gap-3 bg-slate-50 p-4 rounded-2xl mb-6 text-center border border-slate-100">
                <div>
                  <span className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400">Milk Output</span>
                  <span className="text-sm font-black text-slate-800">{selectedListing.milkProductionLiters || 'N/A'} L/day</span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400">Live Weight</span>
                  <span className="text-sm font-black text-slate-800">{selectedListing.weightKg || 'N/A'} kg</span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400">Age</span>
                  <span className="text-sm font-black text-slate-800">{selectedListing.ageYears || 'N/A'} yr</span>
                </div>
              </div>

              <div className="space-y-2.5 mb-6 text-sm">
                <div className="flex justify-between border-b border-slate-50 pb-2">
                  <span className="font-bold text-slate-400">Location</span>
                  <span className="font-extrabold text-slate-800">📍 {selectedListing.location}</span>
                </div>
                {selectedListing.lactationNumber !== undefined && selectedListing.lactationNumber > 0 && (
                  <div className="flex justify-between border-b border-slate-50 pb-2">
                    <span className="font-bold text-slate-400">Calving Cycle</span>
                    <span className="font-extrabold text-slate-800">🍼 {selectedListing.lactationNumber} Calving</span>
                  </div>
                )}
                {selectedListing.pregnancyStatus !== undefined && (
                  <div className="flex justify-between border-b border-slate-50 pb-2">
                    <span className="font-bold text-slate-400">Pregnancy Status</span>
                    <span className="font-extrabold text-slate-800">{selectedListing.pregnancyStatus ? "🤰 Pregnant" : "Not Pregnant"}</span>
                  </div>
                )}
                <div className="flex justify-between border-b border-slate-50 pb-2">
                  <span className="font-bold text-slate-400">Vaccination Status</span>
                  <span className="font-extrabold text-emerald-600">{selectedListing.vaccinationStatus ? "🛡️ Fully Vaccinated ✓" : "Not Vaccinated"}</span>
                </div>
                {selectedListing.sellerName && (
                  <div className="flex justify-between border-b border-slate-50 pb-2">
                    <span className="font-bold text-slate-400">Seller Name</span>
                    <span className="font-extrabold text-slate-800">👤 {selectedListing.sellerName}</span>
                  </div>
                )}
                <div className="flex justify-between pb-2">
                  <span className="font-bold text-slate-400">Seller ID</span>
                  <span className="font-mono text-xs text-slate-600">{selectedListing.sellerId || 'Farmer ID Verified'}</span>
                </div>
              </div>

              {/* Inquiry Form */}
              <div className="border-t border-slate-100 pt-6">
                {showEnquirySuccess ? (
                  <div className="bg-emerald-50 text-emerald-800 border border-emerald-200 p-4 rounded-xl text-center font-bold text-sm">
                    🎉 Inquiry submitted! The seller will reach you shortly.
                  </div>
                ) : (
                  <form onSubmit={handleEnquirySubmit} className="space-y-3">
                    <h4 className="font-extrabold text-sm text-slate-900">Send enquiry to seller</h4>
                    <textarea 
                      placeholder="I am interested in buying this animal. Please call me back." 
                      value={enquiryMessage}
                      onChange={(e) => setEnquiryMessage(e.target.value)}
                      className="w-full p-3 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 h-20"
                      required
                    ></textarea>
                    
                    <div className="space-y-2">
                      <div className="grid grid-cols-2 gap-2">
                        <a 
                          href={`tel:${selectedListing.sellerPhone || '+919876543210'}`} 
                          onClick={() => alert(`Connecting simulated call to ${selectedListing.sellerName || 'seller'}...`)}
                          className="py-2.5 text-center bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors"
                        >
                          📞 Call Seller
                        </a>
                        <a 
                          href={`https://wa.me/${selectedListing.sellerPhone || '919876543210'}?text=${encodeURIComponent(`Hello, I am interested in buying your ${selectedListing.breed} ${selectedListing.type} listed on Pashushala for ₹${selectedListing.price}.`)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="py-2.5 text-center bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors"
                        >
                          💬 WhatsApp Chat
                        </a>
                      </div>
                      <button 
                        type="submit" 
                        className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition-all shadow-md"
                      >
                        ✉️ Submit Inquiry Message
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
