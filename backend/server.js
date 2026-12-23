import express from "express";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import path from "path";
import {fileURLToPath} from "url";
import User from "./models/User.js";
import auth from "./middleware/auth.js";
dotenv.config();
const app=express();
app.use(express.json({limit:"20kb"}));
const dir=path.dirname(fileURLToPath(import.meta.url));
app.get("/api/health",(req,res)=>res.json({message:"Auth API running"}));
const tokenFor=id=>jwt.sign({id},process.env.JWT_SECRET,{expiresIn:"1h"});
app.post("/api/auth/register",async(req,res)=>{
 try{
 const {name,email,password}=req.body;
 if(typeof name!=="string"||!name.trim()||typeof email!=="string"||!/^\S+@\S+\.\S+$/.test(email)||typeof password!=="string"||password.length<6||Buffer.byteLength(password)>72)
 return res.status(400).json({message:"Enter a valid name, email and password (6+ characters, max 72 bytes)"});
 const normalized=email.trim().toLowerCase();
 if(await User.findOne({email:normalized})) return res.status(409).json({message:"Email already registered"});
 const user=await User.create({name:name.trim(),email:normalized,password:await bcrypt.hash(password,12)});
 res.status(201).json({message:"Registration successful"});
 }catch(e){res.status(e.code===11000?409:500).json({message:"Registration failed"});}
});
app.post("/api/auth/login",async(req,res)=>{
 try{
 const {email,password}=req.body;
 if(typeof email!=="string"||typeof password!=="string") return res.status(400).json({message:"Email and password required"});
 const user=await User.findOne({email:email.trim().toLowerCase()}).select("+password");
 if(!user||!await bcrypt.compare(password,user.password)) return res.status(401).json({message:"Invalid email or password"});
 res.json({token:tokenFor(user._id)});
 }catch{res.status(500).json({message:"Login failed"});}
});
app.get("/api/auth/me",auth,async(req,res)=>{
 try{
 const user=await User.findById(req.userId);
 if(!user) return res.status(404).json({message:"User not found"});
 res.json({id:user._id,name:user.name,email:user.email,createdAt:user.createdAt});
 }catch{res.status(500).json({message:"Server error"});}
});
app.use(express.static(path.join(dir,"../frontend/dist")));
app.get("*",(req,res)=>res.sendFile(path.join(dir,"../frontend/dist/index.html")));
if(!process.env.MONGO_URI||!process.env.JWT_SECRET) throw Error("Set MONGO_URI and JWT_SECRET");
mongoose.connect(process.env.MONGO_URI).then(()=>app.listen(process.env.PORT||5000,()=>console.log("Server running"))).catch(e=>{console.error(e.message);process.exit(1)});
