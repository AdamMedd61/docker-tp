import express from "express";
import mongoose from "mongoose"
import dotenv from "dotenv";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import cors from "cors";
import { Student } from "./models/Student.mjs";
import { verifyToken } from "./middleware/auth.js";

const app = express();
app.use(cors())
app.use(express.json());
app.use(express.static('public'))

await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/");
console.log("MongoDB connected");

const SALT = parseInt(process.env.SALT);
app.post("/students"  , async(req , res) => {
    const {nom , age , filiere , email , mot_de_passe } = req.body;
    if ( !nom || !age || !filiere || !email || !mot_de_passe) {
        return res.status(400).json("all feild must be filled")
    }
    const existing = await Student.findOne({email})

    if (existing) {
        return res.status(400).json("email already exist")
    }

    const hashed = await bcrypt.hash(mot_de_passe , SALT);
    const lastStudent = await Student.findOne().sort({id: -1});
    const newId = lastStudent ? !isNaN(Number(lastStudent.id)) + 1 : 1;
    const student = new Student ({
        id: newId,
        nom,
        age,
        filiere, 
        email,
        mot_de_passe: hashed
    })
    const saved = await student.save();
    if(saved) {
        res.status(201).json(saved);
    }
    else{
        res.status(500).json("failed  to create student")
    }
})
app.get("/students", async ( req , res) => {
    const students = await Student.find()
    res.status(200).json(students)
})
app.get("/students/:id"  ,async (req , res) => {
    const studentID = parseInt(req.params.id)
    if (!studentID) {
        res.status(404).json("not found")
    }
    else {
        const student  = await Student.findOne({id:studentID})
        if (student) {
            res.status(200).json({
                id: student.id,
                nom: student.nom,
                age: student.age,
                filiere: student.filiere,
                enail: student.email
            }
            )
        }
        else {
            res.status(404).json("not found")
        }
}
})

app.put("/students/:id" , async (req , res) => {
    const {nom , age , filiere , email , mot_de_passe} = req.body;
    const student = await Student.findOne({id: Number(req.params.id)})
        if ( !nom || !age || !filiere || !email || !mot_de_passe) {
        return res.status(400).json("bad request")
    }
    else {
        student.nom = nom
        student.age = age
        student.filiere = filiere
        student.email = email
        student.mot_de_passe = await bcrypt.hash(mot_de_passe , SALT)

        const updated= await student.save();
        res.status(200).json(updated)
    }
    
})

app.delete("/students/:id" , async (req , res) => {
    const student = await Student.findOne({id: Number(req.params.id)})
    if (!student) {
        res.status(404).json("Not found")
    }
    else {
        const student = await Student.findOneAndDelete({id: Number(req.params.id)})
        res.status(200).json("deleted", student)
    }
})

app.post("/login", async (req, res) => {
    const { email, mot_de_passe } = req.body;

    if (!email || !mot_de_passe) {
        return res.status(400).json({ message: "Bad request" });
    }

    // ✅ ADD await
    const user = await Student.findOne({ email });

    if (!user) {
        return res.status(404).json({ message: "User not found" });
    }

    const ismatch = await bcrypt.compare(mot_de_passe, user.mot_de_passe);

    if (!ismatch) {
        return res.status(400).json({ message: "Wrong password" });
    }

    // ✅ USE user._id NOT ismatch
    const token = jwt.sign(
        { id: user._id },
        "tokennn",
        { expiresIn: "1h" }
    );

    res.json({ token });
});






app.listen(5001, () => {
    console.log("Server running");
});    

