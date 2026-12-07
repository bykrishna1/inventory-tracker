const mongoose = require('mongoose');
require('dotenv').config();

mongoose.connect(process.env.MONGO_URL)
    .then(() => {
        console.log("DB connected!");
    })
    .catch(() => {
        console.log("Something went wrong in DB connection");
    });


const userSchema = new mongoose.Schema({
    name: String,
    email: String,
    password: String,
    householdId: mongoose.Schema.Types.ObjectId,
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const householdSchema = new mongoose.Schema({
    name: String,
    inviteCode: {
        type: String,
        unique: true
    },
    members: [mongoose.Schema.Types.ObjectId],
    wasteScore: {
        type: Number,
        default: 0
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});


const itemSchema = mongoose.Schema({
    itemId: {
        type: Number
    },
    householdId: mongoose.Schema.Type.ObjectId,
    addedBy: mongoose.Schema.Type.ObjectId,
    name: String,
    category: {
        type: String,
        enum: [produce, dairy, meat, pantry, frozen, other]
    },
    quantity: {
        type: Number,
        default: 1
    },
    expiryDate: Date,
    status: {
        type: String,
        enum: [fresh, expiring-soon, expired, used, wasted]
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
})

const userModel = mongoose.model("users", userSchema);
const houseModel = mongoose.model("household", householdSchema);
const itemModel = mongoose.model("items", itemSchema);

module.exports = {
    userModel,
    houseModel,
    itemModel
};