const User = require('../models/user.model');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const env = require('../config/environment');

class AuthController {

    //User register
    async register(req, res) {
        try {
            const { name, email, password, phone } = req.body;

            // Check existing user
            const existingUser = await User.findOne({ email });

            if (existingUser) {
                return res.status(409).json({
                    success: false,
                    message: "Email already exists"
                });
            }

            // Hash password 
            const hashedPassword = await bcrypt.hash(password, 10);


            // Create user
            const user = await User.create({
                name,
                email,
                password: hashedPassword,
                phone,
                role: 'customer'
            });

            return res.status(201).json({
                success: true,
                message: "User registered successfully",
                data: user
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }


    // LOGIN USER
    async login(req, res) {
        try {
            const { email, password } = req.body;

            // Find user by email
            const user = await User.findOne({ email }).select("+password");

            if (!user || !user.isActive) {
                return res.status(401).json({
                    success: false,
                    message: "Invalid email or password"
                });
            }

            console.log("2. User active:", user.isActive);
            console.log("3. Password exists:", !!user.password);
            console.log("4. Stored password:", user.password);


            // Compare password
            const isMatch = await bcrypt.compare(
                password,
                user.password
            );

            console.log("5. Password matched:", isMatch);

            if (!user.isActive || !isMatch) {
                return res.status(401).json({
                    success: false,
                    message: "Invalid email or password"
                });
            }

            // Generate JWT Token
            const token = jwt.sign(
                {
                    userId: user._id,
                    role: user.role
                },
                env.JWT_SECRET,
                { expiresIn: env.JWT_EXPIRES_IN }
            );

            // Send response
            return res.status(200).json({
                success: true,
                message: "Login successful",
                token,
                data: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role
                }
            });

        } catch (error) {
            console.log("Login Error:", error);
            
            return res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }
}

module.exports = new AuthController();