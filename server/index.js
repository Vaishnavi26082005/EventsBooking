const express= require('express');
const dotenv= require('dotenv');
const cors = require('cors');
const mongoose =require('mongoose');
const authRoutes= require('./routes/authRouter')
const eventRoutes= require('./routes/eventRouter');
const bookingRoutes= require('./routes/bookingRouter');

dotenv.config();

const app= express();
app.use(cors());
app.use(express.json());

//routes
app.use('/api/auth',authRoutes);
// app.use('/api/events',eventRoutes);
app.use('/api/bookings',bookingRoutes);

//connecting mongoDb and server
const PORT= process.env.PORT||5000;
const startServer = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to your MongoDB database");

    app.listen(PORT, () => {
      console.log(`server is running on port ${PORT}`);
    });

  } catch (error) {
    console.log("Error connecting to Database", error);
  }
};

startServer();

