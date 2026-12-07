const express = require('express');
const { itemModel } = require('./models');
const { houseModel } = require('./models');
const z = require('zod');
const { authMiddleware } = require('./middleware');

const router = express.Router();

router.get("/api/items", authMiddleware, async (req, res) => {
    const status = req.params.status;
    const category = req.params.category;

    const userId = req.userId;
    const householdId = userModel.findOne( u => u.householdId == householdId);


    const requiredItems = await houseModel.find({
        householdId,
        status,
        category
    });

    res.json({
        requiredItems
    })
})

const itemsZod = z.object({
    name: z.string(),
    category: z.string(),
    expiryDate: z.date,
    quantity: z.number()
})


let itemId = 0;

router.post("/api/items", authMiddleware, async (req, res) => {
    const { data, success } = z.safeParse(req.body);
    if(!success) {
        return res.status(403).json({
            msg: "Invalid input"
        })
    } 

    const userId = req.userId;

    const userDetails = userModel.findOne( u => u._id == userId );

    const householdId = userDetails.householdId;

    const name = data.name;
    const category = data.category;
    const expiryDate = data.expiryDate;
    const quantity = data.quantity;
    const status = data.status;

    itemId++;
    await itemModel.create({
        itemId,
        "addedBy": userId,
        householdId,
        name,
        category,
        quantity,
        expiryDate,
        status,
    })

    return res.json({
        msg: "Items added"
    })
})


const updateItem = z.object({
    name: z.string().optional(),
    category: z.string().optional(),
    quantity: z.number.optional(),
    status: z.string().optional()
})

router.put("/api/items/:id", authMiddleware, async (req, res) => {
    const id = req.params.id;

    const { data } = z.safeParse(req.body);


    const userId = req.userId;
    const userDetails = await userModel.findOne( u => u._id == userId );
    const householdId = userDetails.householdId;

    const item = await itemModel.findByIdAndUpdate({ itemId }, {
        data
    });

    res.json ({
        msg: "Updated",
        data
    })

})

router.patch("/api/items/:id/status", authMiddleware, async (req, res) => {
    const id = req.params.id;
    const status = req.body.status;

    const userId = req.userId;
    const userDetails = await userModel.findOne( u => u._id == userId );
    const householdId = userDetails.householdId;

    const item = await itemModel.findByIdAndUpdate({ householdId }, {
        status
    })
})

router.delete("/api/items/:id", authMiddleware, async (req, res) => {
    const itemId = req.params.id;

    await itemDetails.findByIdAndDelete(itemId);

    res.json({
        msg: "Item deleted!"
    })
})


module.exports = router;