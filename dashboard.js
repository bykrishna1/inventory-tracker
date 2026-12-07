const mongoose = require('mongoose');
const { authMiddleware } = require('./models');
const { userModel } = require('./models');
const { itemModel } = require('./models');
const router = express.Router();


router.get("/api/dashboard/stats", authMiddelware, async (req, res) => {
    // Waste score, counts by status
    const userId = req.userId;
    const userData = userModel.find({ householdId });
    const householdId = userData.householdId;
    const itemData = itemModel.find({ householdId });

    const greenItems = itemData.filter(item => item.status == 'green');
    const yellowItems = itemData.filter(item => item.status == 'yellow');
    const redItems = itemData.filter(item => item.status == 'red');
    
    res.json({
        greenItems,
        yellowItems,
        redItems
    })
})


router.get("/api/dashboard/expiring", authMiddleware, async (req, res) => {
    // Items expiring in 24h
})