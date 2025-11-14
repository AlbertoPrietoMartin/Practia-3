import { connectToMongoDB } from "./mongo";//conectar visual con la base de datos MongoDB
import express from "express";
import rutillas from "./routes/auth";
import dotenv from "dotenv";//para cargar las variables .env
import rutaProductos from "./routes/productos";
import rutaCarro from "./routes/cart";



dotenv.config();//cargar las variables definidas del .env en el proyecto

connectToMongoDB();//lama la funcion que se conecta a mongo db
const app = express();
app.use(express.json());

app.use("/api/auth", rutillas);
app.use("/api/products", rutaProductos);
app.use("/api/cart", rutaCarro);


app.listen(3000, ()=> console.log("El API comenzó en el puerto 3000"));