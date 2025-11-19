const User = require("../model/userModel");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");


// ✅ User Login
exports.loginUser = async (req, res) => {
    try {
        const { password } = req.body;

        // ✅ Check if user exists
        const user = await User.findOne({
            $or: [
                { email: req.body.email },
                { mobileNumber: req.body.mobileNumber }
            ]
        });

        if (!user) {
            return res.status(400).json({ message: "Invalid email or password" });
        }

        // ✅ Compare passwords
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Invalid email or password" });
        }

        // ✅ Generate JWT token
        const token = jwt.sign(
            { userId: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );
        res.status(200).json({ token, user });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ✅ Protect Routes Middleware
exports.protect = async (req, res, next) => {
    try {
        const token = req.header("Authorization");
        if (!token) {
            return res.status(401).json({ message: "Access Denied. No token provided." });
        }
        const decoded = jwt.verify(token.replace("Bearer ", ""), process.env.JWT_SECRET);
        req.user = { userId: decoded.userId, role: decoded.role };
        next();
    } catch (error) {
        res.status(401).json({ message: "Invalid Token" });
    }
};



exports.roleMiddleware = (roles) => (req, res, next) => {
    if (!req.user || !req.user.role) {
        return res.status(403).json({ message: "Access Forbidden: Role not found in user data" });
    }

    if (!roles.includes(req.user.role)) {
        return res.status(403).json({ message: "Access Forbidden: Insufficient privileges" });
    }

    next();
};
