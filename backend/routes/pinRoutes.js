
const express = require("express");
const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");

const Pin = require("../models/Pin");
const User = require("../models/User");
const protect = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

// Helper: validate MongoDB ID
const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// Helper: delete uploaded image
const deleteImage = (imagePath) => {
    if (!imagePath) return;

    const filename = path.basename(imagePath);
    const filePath = path.join(__dirname, "../uploads", filename);

    if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
    }
};

// 1. GET ALL PINS
router.get("/", async (req, res) => {
    try {
        const pins = await Pin.find()
            .populate("user", "username profileImage")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: pins.length,
            pins
        });

    } catch (error) {
        console.error("Get Pins Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch pins."
        });
    }
});

// 2. SEARCH PINS
// Keep this route before /:id
router.get("/search", async (req, res) => {
    try {
        const keyword = (req.query.q || "").trim();

        if (!keyword) {
            return res.status(400).json({
                success: false,
                message: "Please enter a search keyword."
            });
        }

        const escapedKeyword = keyword.replace(
            /[.*+?^${}()|[\]\\]/g,
            "\\$&"
        );

        const pins = await Pin.find({
            title: {
                $regex: escapedKeyword,
                $options: "i"
            }
        })
            .populate("user", "username profileImage")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: pins.length,
            pins
        });

    } catch (error) {
        console.error("Search Error:", error);

        res.status(500).json({
            success: false,
            message: "Search failed."
        });
    }
});

// 3. GET USER PINS
router.get("/user/:userId", async (req, res) => {
    try {
        const { userId } = req.params;

        if (!isValidId(userId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID."
            });
        }

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        const pins = await Pin.find({ user: userId })
            .populate("user", "username profileImage")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: pins.length,
            pins
        });

    } catch (error) {
        console.error("User Pins Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch user pins."
        });
    }
});

// 4. CREATE PIN
router.post("/", protect, upload.single("image"), async (req, res) => {
    try {
        const { title, description } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: "Pin title is required."
            });
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please upload an image."
            });
        }

        const pin = await Pin.create({
            title: title.trim(),
            description: description ? description.trim() : "",
            image: `/uploads/${req.file.filename}`,
            user: req.user._id
        });

        const populatedPin = await Pin.findById(pin._id)
            .populate("user", "username profileImage");

        res.status(201).json({
            success: true,
            message: "Pin created successfully!",
            pin: populatedPin
        });

    } catch (error) {
        console.error("Create Pin Error:", error);

        // Remove image if database creation fails
        if (req.file) {
            deleteImage(req.file.filename);
        }

        res.status(500).json({
            success: false,
            message: "Unable to create pin."
        });
    }
});

// 5. GET SINGLE PIN
router.get("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid pin ID."
            });
        }

        const pin = await Pin.findById(id)
            .populate("user", "username profileImage")
            .populate("savedBy", "username");

        if (!pin) {
            return res.status(404).json({
                success: false,
                message: "Pin not found."
            });
        }

        res.status(200).json({
            success: true,
            pin
        });

    } catch (error) {
        console.error("Single Pin Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch pin."
        });
    }
});

// 6. SAVE / UNSAVE PIN
router.put("/:id/save", protect, async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid pin ID."
            });
        }

        const pin = await Pin.findById(id);

        if (!pin) {
            return res.status(404).json({
                success: false,
                message: "Pin not found."
            });
        }

        const alreadySaved = pin.savedBy.some(
            userId => userId.toString() === req.user._id.toString()
        );

        if (alreadySaved) {
            pin.savedBy = pin.savedBy.filter(
                userId => userId.toString() !== req.user._id.toString()
            );
        } else {
            pin.savedBy.push(req.user._id);
        }

        await pin.save();

        res.status(200).json({
            success: true,
            message: alreadySaved
                ? "Pin removed from saved pins."
                : "Pin saved successfully!",
            saved: !alreadySaved
        });

    } catch (error) {
        console.error("Save Pin Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to save pin."
        });
    }
});

// 7. DELETE OWN PIN
router.delete("/:id", protect, async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid pin ID."
            });
        }

        const pin = await Pin.findById(id);

        if (!pin) {
            return res.status(404).json({
                success: false,
                message: "Pin not found."
            });
        }

        if (pin.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You can only delete your own pins."
            });
        }

        deleteImage(pin.image);

        await pin.deleteOne();

        res.status(200).json({
            success: true,
            message: "Pin deleted successfully!"
        });

    } catch (error) {
        console.error("Delete Pin Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to delete pin."
        });
    }
});

module.exports = router;
