
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Not authorized. Please login."
            });
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Fetch current user and role from database
        const user = await User.findById(decoded.id);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User no longer exists"
            });
        }

        req.user = {
            id: user._id.toString(),
            role: user.role
        };

        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });
    }
};

module.exports = { protect };


// const jwt = require("jsonwebtoken")

// const protect = (req, res, next)=>{
//     let token;
//     try{
//         if(req.headers.authorization && req.headers.authorization.startsWith("Bearer ")){
//             token = req.headers.authorization.split(" ")[1];
//         }
//         if(!token){
//             return res.status(401).json({
//             sucess: false,
//             message: "invalid user, please login"
//         })
//         }
//         // verify JWT
//         const decoded = jwt.verify(token, process.env.JWT_SECRET)
//         // assign id to user 
//         req.user = {id: decoded.id}

//         next()
//     }
//     catch(error){
//         return res.status(401).json({
//             sucess: false,
//             message: "expired or invalid token"
//         })
//     }
// }

// module.exports = {protect}