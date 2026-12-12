
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const fs = require("fs");
const path = require("path");

const User = require("../models/User");
const protect = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

// Generate JWT token
const generateToken = (userId) => {
    return jwt.sign(
        { id: userId },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );
};

// Safely remove an uploaded profile image
const removeProfileFile = async (imagePath) => {
    try {
        if (!imagePath || !imagePath.startsWith("/uploads/")) {
            return;
        }

        const filename = path.basename(imagePath);
        const filePath = path.join(__dirname, "../uploads", filename);

        await fs.promises.unlink(filePath);
    } catch (error) {
        if (error.code !== "ENOENT") {
            console.error("Profile Image Cleanup Error:", error);
        }
    }
};

// REGISTER
router.post("/register", async (req, res) => {
    try {
        const { username, email, password } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required."
            });
        }

        if (username.trim().length < 3) {
            return res.status(400).json({
                success: false,
                message: "Username must contain at least 3 characters."
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address."
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 6 characters."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const normalizedUsername = username.trim();

        const existingUser = await User.findOne({
            $or: [
                { email: normalizedEmail },
                { username: normalizedUsername }
            ]
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Username or email already exists."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            username: normalizedUsername,
            email: normalizedEmail,
            password: hashedPassword
        });

        const token = generateToken(user._id);

        res.status(201).json({
            success: true,
            message: "Registration successful!",
            token,
            user: {
                _id: user._id,
                username: user.username,
                email: user.email,
                profileImage: user.profileImage
            }
        });

    } catch (error) {
        console.error("Registration Error:", error);

        res.status(500).json({
            success: false,
            message: "Registration failed."
        });
    }
});

// LOGIN
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        }).select("+password");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const token = generateToken(user._id);

        res.status(200).json({
            success: true,
            message: "Login successful!",
            token,
            user: {
                _id: user._id,
                username: user.username,
                email: user.email,
                profileImage: user.profileImage
            }
        });

    } catch (error) {
        console.error("Login Error:", error);

        res.status(500).json({
            success: false,
            message: "Login failed."
        });
    }
});

// GET LOGGED-IN USER
router.get("/me", protect, async (req, res) => {
    try {
        res.status(200).json({
            success: true,
            user: {
                _id: req.user._id,
                username: req.user.username,
                email: req.user.email,
                profileImage: req.user.profileImage
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to retrieve user."
        });
    }
});

// UPDATE PROFILE
router.put(
    "/profile",
    protect,
    upload.single("profileImage"),
    async (req, res) => {
        let uploadedImage = "";

        try {
            const username = req.body.username?.trim();

            if (!username || username.length < 3) {
                if (req.file) {
                    await removeProfileFile(`/uploads/${req.file.filename}`);
                }

                return res.status(400).json({
                    success: false,
                    message: "Username must contain at least 3 characters."
                });
            }

            uploadedImage = req.file
                ? `/uploads/${req.file.filename}`
                : "";

            const existingUser = await User.findOne({
                username,
                _id: { $ne: req.user._id }
            });

            if (existingUser) {
                if (uploadedImage) {
                    await removeProfileFile(uploadedImage);
                }

                return res.status(409).json({
                    success: false,
                    message: "This username is already taken."
                });
            }

            const user = await User.findById(req.user._id);

            if (!user) {
                if (uploadedImage) {
                    await removeProfileFile(uploadedImage);
                }

                return res.status(404).json({
                    success: false,
                    message: "User not found."
                });
            }

            const oldProfileImage = user.profileImage;

            user.username = username;

            if (req.file) {
                user.profileImage = uploadedImage;
            } else if (req.body.removeProfileImage === "true") {
                user.profileImage = "";
            }

            await user.save();

            // Delete the previous image after successful update
            if (
                oldProfileImage &&
                oldProfileImage !== user.profileImage
            ) {
                await removeProfileFile(oldProfileImage);
            }

            res.status(200).json({
                success: true,
                message: "Profile updated successfully!",
                user: {
                    _id: user._id,
                    username: user.username,
                    email: user.email,
                    profileImage: user.profileImage
                }
            });

        } catch (error) {
            console.error("Profile Update Error:", error);

            if (uploadedImage) {
                await removeProfileFile(uploadedImage);
            }

            if (error.code === 11000) {
                return res.status(409).json({
                    success: false,
                    message: "This username is already taken."
                });
            }

            res.status(500).json({
                success: false,
                message: "Unable to update profile."
            });
        }
    }
);

module.exports = router;
