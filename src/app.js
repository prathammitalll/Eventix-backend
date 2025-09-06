import express from "express"
import dotenv from "dotenv"
import cors from "cors"
import cookieParser from "cookie-parser"

dotenv.config({path: "./.env"})

const app = express()

app.use(express.json({limit: "16kb"}))
app.use(express.urlencoded({extended: true, limit: "16kb"}))
app.use(cors())
app.use(cookieParser())



import userRouter from "./routes/index.js"

app.use("/api/v1/users", userRouter)

export { app }