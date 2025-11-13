import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import { NextFunction, Request, Response } from "express";

dotenv.config();

const SECRET = process.env.SECRET;

type JwPayload ={
    id: string;
}

export interface AuthRequest extends Request{
    user?: JwPayload
};

//key
export const verifyToken = (req: AuthRequest, res: Response, next: NextFunction)=>{

    const headerToken = req.headers["authorization"];
    const token = headerToken && headerToken.split(" ")[1];

    if(!token){
        return res.status(404).json.apply({message: "Token no encontrado"});
    };

    jwt.verify(token, SECRET as string, (err, decoded)=>{
        if(err){
            return res.status(401).json.apply({message: "Token no valido"});            
        }

        req.user = decoded as JwPayload;
        next();
    })
}
