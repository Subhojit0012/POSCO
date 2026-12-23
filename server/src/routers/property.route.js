import { Router } from "express";

import { property} from "../models/Property.model"

const router = Router();

// use case: Admin and User endpoints

// list of properties
router.get("/properties", async(req, res) => {
  const { propertyId } = req.body;

  // test it first
  res.redirect(`/properties/:${propertyId}`);
});

// retrive a property
router.get("/properties/:id", async(req, res) => {
  const { id } = req.params;

  // retrive id data...
});

// list a property
router.post("/property", async(req, res)=> {
  const {name, address, price, type } = req.body;

  try {
    if(!name || !address || !price || !type){
    throw new Error("property missing!")
  }

  const demoOwner = "";

  const listProperty = await property.create({
    owner: demoOwner,
    address: address,
    propertyName: name,
    propertyType: type,
    price: price
  });

  if(!!listProperty){
    res
    .status(300)
    .json({message: "property registered"})
  }
  } catch (error) {
    throw error;
  }
});

// update property details
router.patch("/property/update")

// dalete property
router.delete("/delete");

export default router;