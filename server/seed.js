import dotenv from "dotenv";
dotenv.config();
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import { User } from "./Model/User.js";
import { Food } from "./Model/Food.js";
import { Order } from "./Model/Order.js";

const hash = (pw) => bcrypt.hash(pw, 10);
const future = (hours) => new Date(Date.now() + hours * 60 * 60 * 1000);

await mongoose.connect(process.env.MONGO_URI);
console.log("Connected to MongoDB");

await User.deleteMany({});
await Food.deleteMany({});
await Order.deleteMany({});
console.log("Cleared existing collections");

const usersRaw = [
  { name: "Arjun Sharma",   email: "arjun@example.com",   password: "pass1234", role: "donor" },
  { name: "Priya Nair",     email: "priya@example.com",   password: "pass1234", role: "donor" },
  { name: "Karthik Rajan",  email: "karthik@example.com", password: "pass1234", role: "donor" },
  { name: "Meena Devi",     email: "meena@example.com",   password: "pass1234", role: "user"  },
  { name: "Rahul Verma",    email: "rahul@example.com",   password: "pass1234", role: "user"  },
];

const userDocs = await Promise.all(
  usersRaw.map(async (u) => ({
    name:     u.name,
    email:    u.email,
    password: await hash(u.password),
    role:     u.role,
  }))
);

const insertedUsers = await User.insertMany(userDocs);
console.log("Inserted " + insertedUsers.length + " users");

const [arjun, priya, karthik, meena, rahul] = insertedUsers;

const foodDocs = [
  { food_type: "Vegetable Biryani",      amount: "20 plates",   location: "Anna Nagar, Chennai",  contact: "9876543210", available_time: future(3), donorId: arjun._id,   isConfirmed: false },
  { food_type: "Idli & Sambar",          amount: "50 pieces",   location: "T. Nagar, Chennai",    contact: "9876543210", available_time: future(2), donorId: arjun._id,   isConfirmed: false },
  { food_type: "Chapati & Dal",          amount: "30 servings", location: "Velachery, Chennai",   contact: "9123456780", available_time: future(4), donorId: priya._id,   isConfirmed: false },
  { food_type: "Pongal & Chutney",       amount: "25 servings", location: "Adyar, Chennai",       contact: "9123456780", available_time: future(1), donorId: priya._id,   isConfirmed: true  },
  { food_type: "Rice & Rasam",           amount: "40 plates",   location: "Tambaram, Chennai",    contact: "9988776655", available_time: future(5), donorId: karthik._id, isConfirmed: false },
  { food_type: "Poori & Kurma",          amount: "60 pieces",   location: "Porur, Chennai",       contact: "9988776655", available_time: future(6), donorId: karthik._id, isConfirmed: false },
  { food_type: "Dosa & Coconut Chutney", amount: "35 pieces",   location: "Chromepet, Chennai",   contact: "9988776655", available_time: future(2), donorId: karthik._id, isConfirmed: false },
  { food_type: "Fruit Salad",            amount: "15 bowls",    location: "Guindy, Chennai",      contact: "9876543210", available_time: future(1), donorId: arjun._id,   isConfirmed: false },
];

const insertedFood = await Food.insertMany(foodDocs);
console.log("Inserted " + insertedFood.length + " food listings");

const [biry, idli, chap, , rice, , dosa] = insertedFood;

const orderDocs = [
  { foodId: biry._id, seekerId: meena._id, donorId: arjun._id,   seekerName: meena.name, seekerEmail: meena.email, status: "pending"   },
  { foodId: idli._id, seekerId: rahul._id, donorId: arjun._id,   seekerName: rahul.name, seekerEmail: rahul.email, status: "confirmed" },
  { foodId: chap._id, seekerId: meena._id, donorId: priya._id,   seekerName: meena.name, seekerEmail: meena.email, status: "pending"   },
  { foodId: rice._id, seekerId: rahul._id, donorId: karthik._id, seekerName: rahul.name, seekerEmail: rahul.email, status: "pending"   },
  { foodId: dosa._id, seekerId: meena._id, donorId: karthik._id, seekerName: meena.name, seekerEmail: meena.email, status: "confirmed" },
];

const insertedOrders = await Order.insertMany(orderDocs);
console.log("Inserted " + insertedOrders.length + " orders");

console.log("");
console.log("=================================================");
console.log("  SEED COMPLETE  (password for all: pass1234)");
console.log("=================================================");
console.log("DONORS:");
console.log("  arjun@example.com   - Arjun Sharma   (3 listings)");
console.log("  priya@example.com   - Priya Nair     (2 listings)");
console.log("  karthik@example.com - Karthik Rajan  (3 listings)");
console.log("SEEKERS:");
console.log("  meena@example.com   - Meena Devi     (3 orders)");
console.log("  rahul@example.com   - Rahul Verma    (2 orders)");
console.log("=================================================");

await mongoose.disconnect();
process.exit(0);
