import { Router} from "express";
import dotenv from "dotenv";
import { ObjectId } from "mongodb";
import {getDB } from "../mongo";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { AuthRequest, verifyToken } from "./middlewares/verifyToken";
dotenv.config();

const coleccion = () => getDB().collection<products>("ProductosMana");
const router = Router();

const SECRET = process.env.SECRET;

let productos: products[]=[];

type products = {
    _id?: ObjectId
    name: string, 
    description: string, 
    price: number,
    stock: number, 
    createdAt: Date 
}

//GET products
router.get("/products", async(req, res)=>{
    try{
        res.status(200).json({message: "Estos son mis productos:  ", products : productos});
    }catch(err){
        res.status(500).json({message:err});
    }
});

//POST products
router.post("/products", verifyToken, async(req: AuthRequest, res)=>{
    try{
        const {name, description, price,stock} = req.body as products;

        const productos = await coleccion();

        productos.insertOne({name, description, price, stock, createdAt: new Date});
        
        res.status(201).json({message: "Producto creado chachipe"});

    }catch(err){
        res.status(500).json({message:err});  
    }
});

export default router;

export{
    products
}