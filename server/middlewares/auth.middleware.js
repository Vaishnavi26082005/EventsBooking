const jwt= require('jsonwebtoken');
const User = require('../models/User');

//authenticating user using JWT token
const protect = async (req, res, next) => {
    let token= req.headers.authorization && req.headers.authorization.startsWith('Bearer') ? req.headers.authorization.split(' ')[1] : null; 
    if(!token){
        return res.status(401).json({message:'Not authorized, No token'});
    }   
    try {
        const decoded= jwt.verify(token,process.env.JWT_SECRET);
        req.user= await User.findById(decoded.id).select('-password');
        if(!req.user){
            return res.status(401).json({message:'Not authorized, User not found'});
        }
        
        next();
    } catch (error) {       
        console.error('Error in auth middleware:',error);
        res.status(401).json({message:'Not authorized, Invalid token'});
    }
};



const admin = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();     
    } else {
        res.status(403).json({ message: 'Access denied, Admins only' });
    }                           
};

module.exports= {protect, admin};
