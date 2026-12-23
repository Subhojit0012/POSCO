import mongoose,{ Schema} from "mongoose";

const schemaProperty = new Schema({
    owner: {
        type: String,
        required: true,
    },
    propertyName: {
        required: true,
        type: String,
    },
    address: {
        city: String,
        pincode: Number,
        location: String,
        state: String
    },
    price: {
        required: true,
        type: Number
    },
    propertyType: {
        type: String,
        enum: ["apartment", "falt"],
        required: true
    }
}, {timestamps: true});

export const property = mongoose.model("Property", schemaProperty);
