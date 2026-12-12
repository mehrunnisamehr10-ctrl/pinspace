
const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const pinRoutes = require("./routes/pinRoutes");

const app = express();

// Middleware
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));

app.use(express.json());

// Serve uploaded images
app.use("/uploads", express.static(
    path.join(__dirname, "uploads")
));

// Test API
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Welcome to PinSpace API!"
    });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/pins", pinRoutes);

// Handle upload and other errors
app.use((err, req, res, next) => {
    console.error("Server Error:", err.message);

    if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({
            success: false,
            message: "Image must not exceed 5MB."
        });
    }

    if (err.message.includes("Only JPG")) {
        return res.status(400).json({
            success: false,
            message: err.message
        });
    }

    res.status(500).json({
        success: false,
        message: "Internal server error."
    });
});

// Start server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`PinSpace Backend running on port ${PORT}`);
    });
};

startServer();
