import jwt from "jsonwebtoken";
import {User} from "../Model/User.js";

export const isAuth = async (req, res, next) => {
    try {
        let token;
        
        // Check for Bearer token in Authorization header
        if (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")) {
            token = req.headers.authorization.split(" ")[1];
        } 
        // Fallback to custom token header
        else if (req.headers.token) {
            token = req.headers.token;
        }

        if (!token) {
            return res.status(403).json({ Message: "Please Login To Access" });           
        }

        // decoding token
        const decodedData = jwt.verify(token, process.env.TOKEN);
        req.user = await User.findById(decodedData._id);
        if (!req.user) {
            return res.status(403).json({ Message: "User not found, please login again" });
        }
        next();
    } catch (error) {
        return res.status(403).json({ Message: "Invalid or expired token, please login again" });
    }
}