import jwt from 'jsonwebtoken'
import User from '../models/user.model.js'

const protectRoute = async (req, res, next) => {  
    try {
        const token = req.cookies.jwt;
        if (!token) {
            return res.status(400).json({ error: "Unauthorized : No token Provided" })
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET)  //checks whether there is secret key inside the cookie which come from the browser
        if (!decoded) {
            return res.status(400).json({error : "Unauthorized : Invalid Token"})
        }

        const user = await User.findOne({ _id: decoded.userId }).select("-password")  //it brings the data from database using userid unless using password
        
        if (!user) {
            return res.status(400).json({ error: "User not found" })
        }
        req.user = user
        next()

    } catch (error) {
        console.log(`Error in ProtectRoute middleware : ${error}`);
        res.status(500).json({error : "Internal server error"})        
        
    }
}

export default protectRoute;