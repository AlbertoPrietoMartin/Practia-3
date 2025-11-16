import { Router} from "express";
import dotenv from "dotenv";
import { ObjectId } from "mongodb";
import {getDB } from "../mongo";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
dotenv.config();

const SECRET = process.env.SECRET;

const coleccion = () => getDB().collection<users>("UserManana");
const router = Router();

type users={
_id?: ObjectId 
username: string,
email: string, 
passwordHash: string
createdAt: Date
};

//POST register
router.post("/register", async(req, res)=>{
    try{
        const { username, email, password } = req.body as { username: string; email: string; password: string };
        const _users = await coleccion();

        const existing = await _users.findOne({email});

        if (!username || !email || !password) {
            return res.status(400).json({ message: "te has olvidao de algo" });
        }
        
        if(existing){
            return res.status(409).json({message: "Ya existe un usuario con dicho email"});
        };

    //sirve para encriptar y elegir la "dificultad" de la encriptacion (max = 25)
        const passToEncripta = await bcrypt.hash(password, 10);
        await _users.insertOne({username, email, passwordHash: passToEncripta, createdAt: new Date()});

        res.status(201).json({message: "Usuario creado chachipe"});

    }catch(err){
        res.status(500).json({message:err}) //500 es error de conexion
    }
});

//POST login
router.post("/login", async(req, res)=>{
    try{
        const { username, email, password } = req.body as {username: string; email: string; password: string};
        const _users = await coleccion();

        const _user = await _users.findOne({email});
        if(!_user){
            return res.status(404).json({message: "No existe ningun usuario con dicho email"});
        }

        const passEncriptarYSinEncriptarIguales = await bcrypt.compare(password, _user.passwordHash);

        if(!passEncriptarYSinEncriptarIguales) {return res.status(401).json({message: "Contraseña incorrecta"});}

        if (!SECRET) {
            console.error("SECRET no definido en .env");
            return res.status(500).json({ message: "Error interno del servidor" });
        }

        const token = jwt.sign({id: _user._id?.toString(), email: _user.email}, SECRET as string, {
            expiresIn: "1h"
        });

        console.log("Token generado:", token);
        
        res.status(200).json({message: "Login correct Maní", token});

    }catch(err){
        console.error(err); 
        res.status(500).json({ message: "error de conexion" });
    }
});

export default router;

export {
    users
}