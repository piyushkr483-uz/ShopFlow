
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { z } = require("zod");

// Validation schemas
const registerSchema = z.object({
    name: z.string().trim().min(2).max(50),
    email: z.string().trim().email(),
    password: z.string().min(8)
});

const loginSchema = z.object({
    email: z.string().trim().email(),
    password: z.string().min(1)
});

// Generate JWT
const generateToken = (userId) => {
    return jwt.sign(
        { id: userId },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
    );
};

// REGISTER USER
const registerUser = async (req, res) => {
    try {
        const validation = registerSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid input",
                errors: validation.error.issues
            });
        }

        const { name, email, password } = validation.data;

        // Check whether user already exists
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Create user
        const user = await User.create({
            name,
            email,
            password: hashedPassword
        });

        // Generate JWT
        const token = generateToken(user._id.toString());

        res.status(201).json({
            success: true,
            message: "Registration successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        console.error("Registration error:", error);

        res.status(500).json({
            success: false,
            message: "Registration failed"
        });
    }
};

// LOGIN USER
const loginUser = async (req, res) => {
    try {
        const validation = loginSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const { email, password } = validation.data;

        // Find user and explicitly include password
        const user = await User.findOne({ email }).select("+password");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // Compare entered password with stored hash
        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // Generate JWT
        const token = generateToken(user._id.toString());

        res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Login error:", error);

        res.status(500).json({
            success: false,
            message: "Login failed"
        });
    }
};

// GET CURRENT USER
const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        res.status(200).json({
            success: true,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Profile error:", error);

        res.status(500).json({
            success: false,
            message: "Could not fetch profile"
        });
    }
};

module.exports = {
    registerUser,
    loginUser,
    getMe
};

// const user = require("..models/User")
// const jwt = require("jsonwebtoken")
// const z = require("zod")
// const bcrypt = require("bcrypt")
// const User = require("../models/User")

// //Validate schema
// const registerSchema = z.object({
//     name: z.string().trim().min(1).max(12),
//     email: z.string().trim().email(),
//     password: z.string().trim().min(8)
// })  
// const loginSchema = z.object({
//     email: z.string().trim().email(),
//     password: z.string().trim().min(8)
// })

// //Generate JWT
// const generateToken = (userId)=>{
//     return jwt.sign({id: userId}, process.env.JWT_SECRET, {expiresIn: "1d"})
// }

// //Register User
// async function registerUser(req, res) {
//     try{
//         const validation = registerSchema.safeParse(req.body);
//         if(!validation.success){
//             res.status(400).json({
//                 success: false,
//                 message: "invalid input",
//                 error: validation.error.issues //this line
//             })}
//         const {name, email, password}= validation.data
//         //chicking if the user already exists
//         if(await user.findOne({email})){
//             res.status(409).json({
//                 success: false,
//                 message: "user already exists"
//             })
//         //hashing password
//         const hashedPassword = await bcrypt.hash(password, 12)
//         //creating user
//         const user = await User.create({name, email, password: hashedPassword})
//         }
//         //generate jwt
//         const token = generateToken(user._id.toString())
//         res.status(201)({
//             success: true,
//             message: "user created"
//         })
//     }
//     catch{
//         if(error.code === 1100){
//             return res.status(409).json({
//                 message: "email already exists"
//             })
//         }
//         console.error("Registration Error", error)
//         res.status(500).json({message: "Registration failed"})
//     }
// }

// //Login User
// async function loginUser(res, req){
//     try{
//         const validation = loginSchema.selfParse(req.body)
//     }
//     catch{

//     }
// } 