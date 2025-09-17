import mongoose from 'mongoose'


const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URL)
        console.log('mongo db connected');
        
    } catch(error) {
        console.log(`error in connecting DB: ${error}`);
        process.exit(1); // it stops all server execution once an error come
        
    }
}

export default connectDB