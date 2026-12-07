const express = require('express');
const { houseModel, userModel } = require('./models');
const z = require('zod');
const { authMiddleware } = require('./middleware');
const crypto = require('crypto');

const router = express.Router();

const houseZod = z.object({
    name: z.string().min(3).max(30)
});


router.post("/api/households", authMiddleware, async (req, res) => {
    const { data, success } = houseZod.safeParse(req.body);

    if (!success) {
        return res.status(403).json({
            msg: "Invalid input"
        });
    }

    const name = data.name;

    let invitecode = crypto
        .randomBytes(5)
        .toString("base64url")
        .slice(0, 6)
        .toUpperCase();

    let inviteExists = await houseModel.findOne({
        inviteCode: invitecode
    });

    while (inviteExists) {
        invitecode = crypto
            .randomBytes(5)
            .toString("base64url")
            .slice(0, 6)
            .toUpperCase();

        inviteExists = await houseModel.findOne({
            inviteCode: invitecode
        });
    }

    const household = await houseModel.create({
        name,
        inviteCode: invitecode,
        members: [req.userId]
    });

    await userModel.findByIdAndUpdate(
        req.userId,
        { householdId: household._id }
    );

    return res.json({
        msg: "Household created!",
        household
    });
});


router.post("/api/households/join", authMiddleware, async (req, res) => {
    const inviteCode = req.body.inviteCode;

    const household = await houseModel.findOne({ inviteCode });

    if(!household) {
        return res.status(403).json({
            msg: "Invite invalid"
        })
    }

    const userId = req.userId;

    await houseModel.findByIdAndUpdate(household._id, { $addToSet: { members: userId }})

    await userModel.findByIdAndUpdate(userId, { householdId: household._id })
    res.json({
        msg: "You have added successfully!"
    })

});


router.get("/api/households/me", authMiddleware, async (req, res) => {
    const userId = req.userId;

    const userProfile = await userModel.findOne({ _id: userId });
    const householdId = userProfile.householdId;

    if(!householdId) {
        return res.status(403).json({
            msg: "You are not part of any household"
        })
    }
    
    const household = await houseModel.findOne({ _id: householdId });

    return res.json({
        household
    })
});

router.get("/api/households/members", authMiddleware, async (req, res) => {
    const userId = req.userId;

    const userProfile = await userModel.findOne({ _id: userId });
    const householdId = userProfile.householdId;

    if(!householdId) {
        return res.status(403).json({
            msg: "You are not part of any household"
        })
    }

    const household = await houseModel.findOne({ _id: householdId });

    await household.populate("members", "name email");

    return res.json({
        members: household.members
    })
})


module.exports = router;