import mongoose, { Schema } from "mongoose";
// import { property } from "./Property.model";

const users = new Schema({
  name: {
    required: true,
    type: String,
  },
  email: {
    required: true,
    type: String,
  },
  password: {
    required: true,
    type: String,
  },
  role: [
    {
      type: String,
      default: "client",
      enum: ["client", "admin"],
    },
  ],
  propertyOwner: {
    type: Boolean,
    default: false,
  },

  propertyRef: {
    type: [mongoose.Types.ObjectId],
    ref: "property",
  },
});

export const User = mongoose.model("User", users);
