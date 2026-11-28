const Review = require("../models/Review");

// Add Review
exports.addReview = async (req, res) => {
  try {
    const userId = req.user ? req.user._id : req.body.userId;

    if (!userId) {
      return res.status(401).json({
        message: "Authentication required to submit a review.",
      });
    }

    // Security check: cannot submit review under another user's identity
    if (
      req.user &&
      req.body.userId &&
      req.body.userId.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        message: "Cannot submit review under another user's identity.",
      });
    }

    const {
      productName,
      brand,
      category,
      price,
      rating,
      review,
      isSafe,
      productLink,
      pros,
      cons,
    } = req.body;

    // Validate required fields
    if (
      !productName ||
      !brand ||
      !category ||
      price === undefined ||
      price === "" ||
      !rating ||
      !review
    ) {
      return res.status(400).json({
        message: "All required fields (productName, brand, category, price, rating, review) must be provided.",
      });
    }

    const newReview = await Review.create({
      userId,
      productName: productName.trim(),
      brand: brand.trim(),
      category: category.trim(),
      price: Number(price),
      rating: Number(rating),
      review: review.trim(),
      isSafe: isSafe !== undefined ? Boolean(isSafe) : true,
      productLink: productLink || "",
      pros: Array.isArray(pros) ? pros : [],
      cons: Array.isArray(cons) ? cons : [],
    });

    res.status(201).json({
      message: "Review added successfully",
      review: newReview,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// Get All Reviews
exports.getAllReviews = async (req, res) => {
  try {
    const reviews = await Review.find().sort({ createdAt: -1 });

    res.status(200).json(reviews);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// Update Review
exports.updateReview = async (req, res) => {
  try {
    const userId = req.user ? req.user._id : req.body.userId;
    const existing = await Review.findById(req.params.id);

    if (!existing) {
      return res.status(404).json({
        message: "Review not found",
      });
    }

    if (userId && existing.userId.toString() !== userId.toString()) {
      return res.status(403).json({
        message: "Unauthorized to update this review",
      });
    }

    const review = await Review.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
      }
    );

    res.json(review);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// Delete Review
exports.deleteReview = async (req, res) => {
  try {
    const userId = req.user ? req.user._id : req.body.userId;
    const existing = await Review.findById(req.params.id);

    if (!existing) {
      return res.status(404).json({
        message: "Review not found",
      });
    }

    if (userId && existing.userId.toString() !== userId.toString()) {
      return res.status(403).json({
        message: "Unauthorized to delete this review",
      });
    }

    await Review.findByIdAndDelete(req.params.id);

    res.json({
      message: "Review deleted successfully",
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};
