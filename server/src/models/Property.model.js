import { model, Schema } from "mongoose";

const addressSchema = new Schema(
  {
    street: { type: String, trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    country: { type: String, required: true, trim: true },
    postalCode: { type: String, trim: true },
  },
  { _id: false },
);

const imageSchema = new Schema(
  {
    url: { type: String, required: true, trim: true },
    publicId: { type: String, required: true, trim: true },
    altText: { type: String, trim: true },
  },
  { _id: false },
);

const contactSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, trim: true },
  },
  { _id: false },
);

const propertySchema = new Schema(
  {
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    propertyName: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    propertyType: {
      type: String,
      enum: ["apartment", "house", "building", "land", "commercial", "other"],
      required: true,
    },
    address: {
      type: addressSchema,
      required: true,
    },
    amenities: {
      type: [{ type: String, trim: true }],
      default: [],
    },
    images: {
      type: [imageSchema],
      default: [],
      validate: {
        validator: (images) => images.length <= 5,
        message: "A property can have at most 5 images.",
      },
    },
    contact: {
      type: contactSchema,
      required: true,
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
      required: true,
    },
  },
  { timestamps: true },
);

propertySchema.index({ status: 1, propertyType: 1, price: 1 });
propertySchema.index({ "address.city": 1 });
propertySchema.index({ "address.state": 1 });
propertySchema.index({ "address.country": 1 });
propertySchema.index({ amenities: 1 });

export const Property = model("Property", propertySchema);
