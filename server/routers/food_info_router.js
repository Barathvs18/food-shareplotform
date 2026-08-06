import express from "express";
import {
  food_info,
  seek_food,
  myDonations,
  placeOrder,
  confirmOrder,
  myPendingOrders,
  myRequests
} from "../contorllers/food_info.js";
import { isAuth } from "../middleware/is_auth.js";

const foodRouters = express.Router();

// Donate food (auth required)
foodRouters.post("/food/donate", isAuth, food_info);

// Seek available food (auth required)
foodRouters.get("/food/seek", isAuth, seek_food);

// My donations (donor dashboard)
foodRouters.get("/food/my-donations", isAuth, myDonations);

// Place an order
foodRouters.post("/food/order", isAuth, placeOrder);

// Confirm an order (donor only)
foodRouters.put("/food/confirm/:orderId", isAuth, confirmOrder);

// Get pending orders for donor
foodRouters.get("/food/pending-orders", isAuth, myPendingOrders);

// Get my requests (seeker dashboard)
foodRouters.get("/food/my-requests", isAuth, myRequests);

export default foodRouters;