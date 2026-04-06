const bcrypt = require('bcryptjs');
const OTP = require('../models/OTP');
const jwt = require('jsonwebtoken');
const { sendOTPEmail } = require('../utils/email');
const User = require('../models/User');




const generateToken = (id,role)=>{
    return jwt.sign(
        {id,role},
        process.env.JWT_SECRET,
        {expiresIn:'7d'}
    );
}





exports.registerUser = async (req, res) => {

    const { name, email, password } = req.body;
    //check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
        return res.status(400).json({ message: 'User already exists with this email' });
    }
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    try {//create new user
        const user = await User.create({ name, email, password: hashedPassword, role: 'user', isVerified: false });

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        console.log(`OTP for ${email}: ${otp}`);
        await OTP.create({ email, otp, action: 'account_verification' });
        await sendOTPEmail(email, otp, 'account_verification');
        res.status(201).json({
            message: 'User registered successfully. Please check your email!!',
            email: user.email
        });

    }
    catch (error) {
        console.error('Error registering user:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};



exports.loginUser = async (req, res) => {
    const { email, password } = req.body;
    let user = await User.findOne({ email });
    if (!user) {
        return res.status(400).json({ message: 'Invalid credentials, Please Sign Up First!' });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
        return res.status(400).json({ message: 'Invalid credentials' });
    }
    if (!user.isVerified && user.role === 'user') {
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        await OTP.deleteMany({ email, action: 'account_verification' });
        await OTP.create({ email, otp, action: 'account_verification' });
        await sendOTPEmail(email, otp, 'account_verification');
        return res.status(400).json({
            message: 'Account not verified. Please check your email for OTP.'
        });
    }
    res.status(200).json({
        message: 'Login successful',
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token:generateToken(user._id,user.role)

    });
};


// facing issue in this function, need to check once again
exports.verifyOTP = async (req, res) => {
    const { email, otp } = req.body;
    const otpRecord = await OTP.findOne({ email, otp, action: 'account_verification' });    
    if (!otpRecord) {
        return res.status(400).json({ message: 'Invalid or expired OTP' });
    }
    const user = await User.findOneAndUpdate({ email }, { isVerified: true });       
    await OTP.deleteMany({ email, action: 'account_verification' });
    res.status(200).json({
         message: 'Account verified successfully. You can now log in.',
            email:user.email,
            _id:user._id,
            name:user.name,
            role:user.role,
            token:generateToken(user._id,user.role)
         });
}   

