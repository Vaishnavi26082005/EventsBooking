const nodemialer= require('nodemailer');
const dotenv= require('dotenv');

dotenv.config();

const transporter= nodemialer.createTransport({
    service:'gmail',
    auth:{ 
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

const sendOTPEmail= async(email,otp,type)=>{
    try{
      const title= type==='account_verification' ? 'Account Verification' : 'Event Booking';
      const message= type==='account_verification' ?
       `Please use the following OTP to verify your account` :
        `Please use the following OTP to complete your event booking`;
        const mailOptions={
            from: process.env.EMAIL_USER,
            to: email,
            subject: title,
            html:`
            <div style="font-family: Arial, sans-serif; text-align:center,padding: 20px; background-color: #f9f9f9; border: 1px solid #ddd; border-radius: 5px;">
                <h2 style="color: #111;">${title}</h2>
                <p style="color: #555; font-size: 16px;">${message}</p>
                <div style="font-size: 24px; font-weight: bold; color: #333; margin: 20px 0;">
                ${otp}
                </div>
                <p style="color: #999; font-size: 12px;">This OTP will expire in 5 minutes.</p>
            </div>
            `
        };   
    
        await transporter.sendMail(mailOptions);
        console.log(`OTP email sent to ${email} for ${type}`);
    }
    catch(error){
        console.error(`Error sending OTP email to ${email} for ${type}:`,error);
    }
};

const sendBookingEmail= async(userEmail,userName,eventTitle)=>{
    try{
        const mailOptions={     
            from: process.env.EMAIL_USER,
            to: userEmail,
            subject: 'Event Booking Confirmation for :${eventTitle}',
            html:`
            <h2>Hi ${userName}!</h2>
            <p>Your booking for the event <strong>${eventTitle}</strong> has been confirmed.</p>
            <p>Thank you for booking with us!</p>
            `
        };
        await transporter.sendMail(mailOptions);
        console.log(`Booking confirmation email sent to ${userEmail} for event: ${eventTitle}`);
    }

    catch(error){
        console.error(`Error sending booking confirmation email to ${userEmail} for event: ${eventTitle}:`,error);
    }       
};

module.exports={
    sendOTPEmail,
    sendBookingEmail
};