import dotenv from "dotenv";
import jwt, { JwtPayload } from "jsonwebtoken";
import { NextFunction, Request, Response } from "express";

dotenv.config();

const SECRET = process.env.SECRET;


export interface AuthRequest extends Request{
    user?: { id: string; email: string } | jwt.JwtPayload | string;
};

//key
export const verifyToken = (req: AuthRequest, res: Response, next: NextFunction)=>{


    const headerToken = req.headers["authorization"];
    console.log("Authorization header recibido:", req.headers["authorization"]);
    const token = headerToken?.split(" ")[1];

    if (!headerToken) {
        return res.status(401).json({ message: "Token inválido" });
    }
    
    if(!token){
        return res.status(401).json({message: "No hay token"});
    };


    jwt.verify(token, SECRET as string, (err, decoded)=>{
        if(err){
            console.log("Error al verificar token:", err);
            return res.status(401).json({message: "Token no valido"});            
        }

        req.user = decoded;
        next();
    })

    
}
