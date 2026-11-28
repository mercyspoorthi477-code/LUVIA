import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ShoppingBag,
  Star,
  ShieldCheck,
  Plus,
  X,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import api from "../services/api";
import GlassCard from "../components/GlassCard";
import Button from "../components/Button";
import InputField from "../components/InputField";
import { useAuth } from "../context/AuthContext";

const ProductReviews = () => {
  const { user } = useAuth();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);
  const [feedback, setFeedback] = useState(null); // { type: 'success' | 'error', message: '' }

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [modalError, setModalError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [newReview, setNewReview] = useState({
    productName: "",
    brand: "",
    category: "Sanitary Pads",
    price: "",
    rating: 5,
    review: "",
  });

  const categories = [
    "All",
    "Sanitary Pads",
    "Organic Pads",
    "Menstrual Cups",
    "Tampons",
    "Period Underwear",
  ];

  useEffect(() => {
    loadReviews();
  }, []);

  const loadReviews = async () => {
    try {
      setLoading(true);
      setFetchError(null);
      const res = await api.get("/review");

      // Preserve all valid reviews without destructive Map deduplication
      setProducts(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error("Review fetch error", error);
      setFetchError(
        error.response?.data?.message || "Failed to load product reviews."
      );
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter((product) => {
    if (selectedCategory === "All") return true;
    return product.category === selectedCategory;
  });

  const submitReview = async (e) => {
    e.preventDefault();
    setModalError(null);

    if (!user) {
      setModalError("You must be logged in to submit a review.");
      return;
    }

    if (
      !newReview.productName.trim() ||
      !newReview.brand.trim() ||
      !newReview.category ||
      newReview.price === "" ||
      !newReview.review.trim()
    ) {
      setModalError("Please fill in all required fields (Product Name, Brand, Category, Price, and Review).");
      return;
    }

    const priceNum = Number(newReview.price);
    if (isNaN(priceNum) || priceNum < 0) {
      setModalError("Please enter a valid price.");
      return;
    }

    try {
      setSubmitting(true);

      const payload = {
        userId: user._id || user.id,
        productName: newReview.productName.trim(),
        brand: newReview.brand.trim(),
        category: newReview.category.trim(),
        price: priceNum,
        rating: Number(newReview.rating) || 5,
        review: newReview.review.trim(),
        isSafe: true,
      };

      const res = await api.post("/review", payload);

      setReviewModalOpen(false);
      setNewReview({
        productName: "",
        brand: "",
        category: "Sanitary Pads",
        price: "",
        rating: 5,
        review: "",
      });

      setFeedback({
        type: "success",
        message: res.data?.message || "Review submitted successfully!",
      });

      // Reload reviews to show the freshly submitted review
      await loadReviews();

      setTimeout(() => {
        setFeedback(null);
      }, 5000);
    } catch (error) {
      console.error("Submit review error:", error);
      setModalError(
        error.response?.data?.message ||
          "Failed to submit your review. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen text-white pt-24 px-6 pb-16 max-w-7xl mx-auto space-y-8">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-2 text-pink-300 text-xs uppercase tracking-wider font-semibold">
            <ShoppingBag size={16} />
            Period Product Reviews
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold mt-2">
            Safe Period Products
          </h1>

          <p className="text-gray-300 text-sm mt-1">
            Verified community reviews, safety assessments, and price transparency.
          </p>
        </div>

        <Button
          variant="primary"
          icon={Plus}
          onClick={() => {
            setModalError(null);
            setReviewModalOpen(true);
          }}
        >
          Add Review
        </Button>
      </div>

      {/* FEEDBACK BANNER */}
      {feedback && (
        <div
          className={`p-4 rounded-xl flex items-center gap-2 text-sm ${
            feedback.type === "success"
              ? "bg-emerald-500/20 border border-emerald-500/40 text-emerald-300"
              : "bg-rose-500/20 border border-rose-500/40 text-rose-300"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="w-5 h-5 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* FILTER CATEGORIES */}
      <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
              selectedCategory === cat
                ? "bg-pink-400 text-black font-semibold shadow-md shadow-pink-500/20"
                : "bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* PRODUCTS / REVIEWS GRID */}
      {loading ? (
        <div className="flex items-center justify-center p-16 text-gray-400 gap-3">
          <Loader2 className="w-6 h-6 animate-spin text-pink-400" />
          <span>Loading verified reviews...</span>
        </div>
      ) : fetchError ? (
        <GlassCard accent="rose" className="p-8 text-center space-y-4">
          <AlertCircle className="w-8 h-8 text-rose-400 mx-auto" />
          <p className="text-sm text-rose-200">{fetchError}</p>
          <Button variant="glass" size="sm" onClick={loadReviews}>
            Retry
          </Button>
        </GlassCard>
      ) : filteredProducts.length === 0 ? (
        <GlassCard accent="rose" className="p-12 text-center space-y-3">
          <ShoppingBag className="w-12 h-12 text-pink-300/60 mx-auto" />
          <h3 className="text-lg font-bold">No Reviews in this Category</h3>
          <p className="text-xs text-gray-400 max-w-sm mx-auto">
            Be the first to share your experience with products in {selectedCategory}.
          </p>
          <Button
            variant="primary"
            size="sm"
            icon={Plus}
            onClick={() => {
              setModalError(null);
              setReviewModalOpen(true);
            }}
          >
            Write First Review
          </Button>
        </GlassCard>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((prod, index) => (
            <GlassCard
              key={prod._id || `${prod.productName}-${index}`}
              accent="rose"
              className="p-6 space-y-5 flex flex-col justify-between"
            >
              <div className="space-y-4">
                {/* Product Placeholder / Image */}
                <div className="h-40 rounded-xl bg-gradient-to-br from-pink-500/20 to-purple-500/20 flex items-center justify-center border border-white/10">
                  <ShoppingBag size={50} className="text-pink-300" />
                </div>

                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-xl font-bold leading-tight">
                      {prod.productName}
                    </h2>
                    {prod.category && (
                      <span className="text-[10px] bg-pink-500/20 text-pink-300 px-2 py-0.5 rounded-full border border-pink-500/30 shrink-0">
                        {prod.category}
                      </span>
                    )}
                  </div>
                  <p className="text-pink-300 text-sm font-medium mt-0.5">
                    {prod.brand}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1">
                    <Star
                      size={16}
                      className="fill-yellow-400 text-yellow-400"
                    />
                    <span className="text-sm font-bold">{prod.rating}/5</span>
                  </div>

                  <div className="flex items-center gap-1.5 bg-cyan-400/10 rounded-lg px-2.5 py-1 text-xs text-cyan-300 border border-cyan-400/20">
                    <ShieldCheck size={14} />
                    <span>{prod.isSafe ? "Safe Product" : "Check Safety"}</span>
                  </div>
                </div>

                <p className="text-sm text-gray-300 leading-relaxed">
                  {prod.review}
                </p>

                {prod.pros && prod.pros.length > 0 && (
                  <div className="pt-2 border-t border-white/10">
                    <p className="text-green-300 text-xs font-semibold mb-1">
                      Pros:
                    </p>
                    <div className="space-y-0.5">
                      {prod.pros.map((p, i) => (
                        <p key={i} className="text-xs text-gray-300">
                          ✓ {p}
                        </p>
                      ))}
                    </div>
                  </div>
                )}

                {prod.cons && prod.cons.length > 0 && (
                  <div className="pt-2 border-t border-white/10">
                    <p className="text-rose-300 text-xs font-semibold mb-1">
                      Cons:
                    </p>
                    <div className="space-y-0.5">
                      {prod.cons.map((c, i) => (
                        <p key={i} className="text-xs text-gray-300">
                          ✕ {c}
                        </p>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-white/10 space-y-4">

  <div className="flex items-center justify-between">
    <span className="text-xs text-gray-400">Price:</span>
    <p className="text-pink-300 font-bold text-lg">
      ₹{prod.price}
    </p>
  </div>

  {prod.productLink && (
    <a
      href={prod.productLink}
      target="_blank"
      rel="noopener noreferrer"
      className="w-full flex items-center justify-center gap-2
      bg-pink-500 hover:bg-pink-600 text-white
      py-3 rounded-xl text-sm font-semibold
      transition-all duration-200"
    >
      <ShoppingBag size={16} />
     Buy on Amazon
    </a>
  )}

</div>
            </GlassCard>
          ))}
        </div>
      )}

      {/* REVIEW MODAL */}
      <AnimatePresence>
        {reviewModalOpen && (
          <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-md max-h-[90vh] overflow-y-auto"
            >
              <GlassCard className="p-6 space-y-5 relative">
                <button
                  onClick={() => setReviewModalOpen(false)}
                  className="absolute right-5 top-5 p-1 rounded-full text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <X size={20} />
                </button>

                <h2 className="text-2xl font-bold">Write a Product Review</h2>

                {modalError && (
                  <div className="p-3 rounded-xl bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{modalError}</span>
                  </div>
                )}

                <form onSubmit={submitReview} className="space-y-4">
                  <InputField
                    label="Product Name"
                    placeholder="e.g. Organic Cotton Ultra Pads"
                    value={newReview.productName}
                    onChange={(e) =>
                      setNewReview({ ...newReview, productName: e.target.value })
                    }
                    required
                  />

                  <InputField
                    label="Brand"
                    placeholder="e.g. CareWell, Whisper, Stayfree"
                    value={newReview.brand}
                    onChange={(e) =>
                      setNewReview({ ...newReview, brand: e.target.value })
                    }
                    required
                  />

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-300">
                      Category
                    </label>
                    <select
                      value={newReview.category}
                      onChange={(e) =>
                        setNewReview({ ...newReview, category: e.target.value })
                      }
                      className="w-full py-3 px-3.5 text-sm text-white bg-white/10 border border-white/15 rounded-xl focus:outline-none"
                      required
                    >
                      <option value="Sanitary Pads" className="bg-[#090B1A]">
                        Sanitary Pads
                      </option>
                      <option value="Organic Pads" className="bg-[#090B1A]">
                        Organic Pads
                      </option>
                      <option value="Menstrual Cups" className="bg-[#090B1A]">
                        Menstrual Cups
                      </option>
                      <option value="Tampons" className="bg-[#090B1A]">
                        Tampons
                      </option>
                      <option value="Period Underwear" className="bg-[#090B1A]">
                        Period Underwear
                      </option>
                    </select>
                  </div>

                  <InputField
                    label="Price (₹)"
                    type="number"
                    min="0"
                    placeholder="e.g. 299"
                    value={newReview.price}
                    onChange={(e) =>
                      setNewReview({ ...newReview, price: e.target.value })
                    }
                    required
                  />

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-300 block">
                      Rating
                    </label>
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() =>
                            setNewReview({ ...newReview, rating: star })
                          }
                          className="p-1 focus:outline-none transition-transform hover:scale-110"
                        >
                          <Star
                            size={24}
                            className={
                              star <= newReview.rating
                                ? "fill-yellow-400 text-yellow-400"
                                : "text-gray-600"
                            }
                          />
                        </button>
                      ))}
                      <span className="text-sm font-semibold text-yellow-400 ml-2">
                        {newReview.rating} / 5
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-300">
                      Your Detailed Review
                    </label>
                    <textarea
                      required
                      placeholder="Share your experience regarding absorbency, comfort, materials, skin friendliness..."
                      rows={4}
                      className="w-full bg-white/10 rounded-xl p-3 text-sm text-white placeholder-gray-400 border border-white/10 focus:outline-none focus:border-pink-400"
                      value={newReview.review}
                      onChange={(e) =>
                        setNewReview({ ...newReview, review: e.target.value })
                      }
                    />
                  </div>

                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    fullWidth
                    disabled={submitting}
                  >
                    {submitting ? "Submitting Review..." : "Submit Review"}
                  </Button>
                </form>
              </GlassCard>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProductReviews;
