import mongoose from "mongoose";

const studentSchema = new mongoose.Schema({
    id: {
        type: Number,
        unique: true
    },
    nom : {
        type: String,
        required: true
    },
    age : {
        type: Number,
        required: true
    },
    filiere : {
        type : String,
        required: true
    },
    email : {
        type: String,
        required: true,
        unique: true
    },

    mot_de_passe: {
        type: String,
        required: true
    }
});

export const Student = mongoose.model("student" , studentSchema);