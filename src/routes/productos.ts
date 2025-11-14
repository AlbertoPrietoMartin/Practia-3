import { Router} from "express";
import dotenv from "dotenv";
import { ObjectId } from "mongodb";
import {getDB } from "../mongo";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { AuthRequest, verifyToken } from "./middlewares/verifyToken";
dotenv.config();

const coleccionProducts = () => getDB().collection<products>("ProductosMana");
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
router.get("/", async (req, res) => {
    try {
        const allProducts = await coleccionProducts().find().toArray();
        res.status(200).json({message: "Estos son mis productos", allProducts});
    } catch (err) {
        res.status(500).json({ message: "Internal Server Error" });
    }
});


//POST products
router.post("/", verifyToken, async(req: AuthRequest, res)=>{
    try{
        const {name, description, price,stock} = req.body as products;

        if (!name || typeof name !== "string") {
            return res.status(400).json({ message: "Invalid or missing 'name'" });
        }

        if (price === undefined || typeof price !== "number" || price <= 0) {
            return res.status(400).json({ message: "Invalid 'price'" });
        }

        if (stock === undefined || typeof stock !== "number" || stock < 0) {
            return res.status(400).json({ message: "Invalid 'stock'" });
        }

        const productos = await coleccionProducts();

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