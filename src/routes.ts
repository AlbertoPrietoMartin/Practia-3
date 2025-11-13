import { Router } from "express";//permite crear rutas del servidor principal
import { getDB } from "./mongo";//traemos la conexion a la base de datos de mongo.ts
import { ObjectId } from "mongodb";//convertir IDs que vienen en string a formato ObjetoId mongoDB

const router = Router();//para registrar los endpoints
const coleccion = () => getDB().collection("Mondongo");//devuelve la coleccion Mondongo

router.get('/', (req, res) => {
  res.send('Servidor del MegaMondongo funcionando :)');
});

export default router;