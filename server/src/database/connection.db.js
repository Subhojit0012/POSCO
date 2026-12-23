import mongoose from 'mongoose';

export async function connectToMongoDB(mongodbUri = process.env.MONGODB_URI) {
  try {
    await mongoose.connect(mongodbUri);
    console.log("You successfully connected to MongoDB!");
    return mongoose;
  } catch (err) {
    console.dir(err);
  }
}

// Call this only when your application terminates
export async function disconnectFromMongoDB() {
  await mongoose.connection.close();
}