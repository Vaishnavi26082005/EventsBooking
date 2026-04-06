const mongoose= require('mongoose');
const bookingSchema= new mongoose.Schema({
    userId:{
        type: mongoose.Schema.Types.ObjectId,       
        ref: 'User',
        required:true
    },      
    eventId:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Event',
        required:true
    },
    
    bookingDate:{
        type:Date,
        default:Date.now
    },
    status:{
        type:String,
        enum:['pending','confirmed','cancelled'],
        default:'pending'
    },
    paymentStatus:{
        type:String,
        enum:['non_paid','paid' 
        ],
        default:'non_paid'
    } ,
        createdAt: {
         type: Date, 
         default: Date.now
     },
     amount:{
        type:Number,
        required:true
     }
},
    {timestamps:true});

module.exports= mongoose.model('Booking',bookingSchema);