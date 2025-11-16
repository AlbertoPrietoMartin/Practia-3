import { Router} from "express";
import dotenv from "dotenv";
import { Auth, ObjectId } from "mongodb";
import {getDB } from "../mongo";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {products} from "../routes/productos";
import { AuthRequest, verifyToken } from "./middlewares/verifyToken";
import {users} from "../routes/auth";

dotenv.config();

const coleccionCart = () => getDB().collection<carts>("CartsMana");
const coleccionProducts = () => getDB().collection<products>("ProductosMana");
const coleccion = () => getDB().collection<users>("UserManana");
const router = Router();

const SECRET = process.env.SECRET;

type cartItem = {
    productId: ObjectId,
    quantity: number,
}

type carts = {
    _id?: ObjectId
    userId?: ObjectId 
    items: cartItem [];
}

let carros: carts[]=[];

//PUT carts
router.put("/add", verifyToken, async(req: AuthRequest, res)=>{
    try{
        const {productId, quantity} = req.body as { productId: string; quantity: number };

        if (!productId || !quantity || quantity <= 0) {
            return res.status(400).json({ message: "productId o quantity invalido/s" });
        }

        const productA = await coleccionProducts().findOne({ _id: new ObjectId(productId) });
        if (!productA) {
            return res.status(404).json({ message: "producto no encontrado" });
        }

        if (productA.stock < quantity) {
            return res.status(400).json({ message: "stock insuficiente" });
        }

        const product = await coleccionProducts().findOne({_id: new ObjectId(productId)});

        if(!product){
            return res.status(404).json({message: "producto no encontrado"});
        }

        if(product.stock < quantity){
            return res.status(400).json({message: "No hay suficiente stock"});
        }

        const userName = req.user;

       const encontrarID = await coleccionCart().findOne({
            username: userName
       });
       
       const userId = encontrarID?._id;

        const _cart = await coleccionCart().findOne({
            userId: new ObjectId(userId)
        });

        if(!_cart){
            const nuevoCart: carts={
                userId: new ObjectId(userId),
                items: [{
                    productId: new ObjectId(productId),
                    quantity
                }]
            }

            await coleccionCart().insertOne(nuevoCart);
            return res.status(201).json({message: "Carritos creado", nuevoCart});

        }else{
            const indice = _cart.items.findIndex(item=> item.productId.equals(product._id));

            if(indice>1){
                _cart.items[indice].quantity += quantity;
            }else{
                _cart.items.push({productId:product._id, quantity});
            }
            
            await coleccionCart().updateOne(
                {userId: new ObjectId(userId)},
                {$set: {items: _cart.items}}
            );

            res.status(200).json({message: "Carro modificado chachipe"});
        }
        

    }catch(err){
        res.status(500).json({message:err});  
    }
});

//GET carts
router.get("/", async(req: AuthRequest, res)=>{
    try{
        const userName = req.user; 

       const encontrarID = await coleccionCart().findOne({
            username: userName
       });
       
        const userId = encontrarID?._id;


       const carro = await coleccionCart().findOne({
            userId: new ObjectId(userId)
       })

       if (!carro) {
            return res.status(200).json({ items: [] });
        }

        res.status(200).json({message: "Estos son mis carros:  ", carts : carro});

    }catch(err){
        res.status(500).json({message:err});
    }
});

export default router;