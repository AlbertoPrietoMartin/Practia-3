import { Router} from "express";
import dotenv from "dotenv";
import { ObjectId } from "mongodb";
import {getDB } from "../mongo";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {products} from "../routes/productos";
import { AuthRequest, verifyToken } from "./middlewares/verifyToken";
dotenv.config();

const coleccionCart = () => getDB().collection<carts>("CartsMana");
const coleccionProducts = () => getDB().collection<products>("ProductosMana");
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
router.put("/cart/add", verifyToken, async(req: AuthRequest, res)=>{
    try{
        const {productId, quantity} = req.body as cartItem;

        const product = await coleccionProducts().findOne({_id: new ObjectId(productId)});

        if(!product){
            return res.status(404).json({message: "Producto no encontrao"});
        }

        if(product.stock < quantity){
            return res.status(404).json({message: "No hay suficiente stock"});
        }

        const userId = req.user?.id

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
            return res.status(201).json(nuevoCart)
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
router.get("/cart", async(req, res)=>{
    try{
        res.status(200).json({message: "Estos son mis carros:  ", carts : carros});
    }catch(err){
        res.status(500).json({message:err});
    }
});

export default router;