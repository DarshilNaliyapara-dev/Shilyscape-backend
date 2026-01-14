import mongoose from 'mongoose'
import { DB_NAME } from '../constants.js'

const connectMongoDB = async () => {
    try {
       const mongoConnection =  await mongoose.connect(`${process.env.MONGODB_URI}/${DB_NAME}`);
        console.log(`MongoDB connected successfully!!`)
      } catch (error) {
        console.log("MongoDB Connection Error:", error);
        process.exit(1)
      }
}

export default connectMongoDB