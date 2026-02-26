import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    console.log('MONGO URI:', process.env.MONGO_URI);  // ✅ Add this line
    await mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
    console.log('MongoDB connected');
  } catch (err) {
    console.error('Error connecting to MongoDB:', err);
  }
};

export default connectDB;