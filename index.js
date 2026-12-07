const express = require('express');
const z = require('zod');
const jwt = require('jsonwebtoken');
const { userModel } = require('./models');
const bcrypt = require('bcrypt');
const householdRoutes = require('./households');


const app = express();
app.use(express.json());
app.use(householdRoutes);

const inputSchema = z.object({
    name: z.string().min(2).max(30),
    email: z.email(),
    password: z.string().min(6)
});

app.post("/api/auth/register", async (req, res) => {
    const { data, success } = inputSchema.safeParse(req.body);

    if (!success) {
        return res.status(403).json({
            msg: "Invalid credentials"
        });
    }

    const name = data.name;
    const email = data.email;
    const password = data.password;

    const existingUser = await userModel.findOne({ email });

    if (existingUser) {
        return res.status(403).json({
            msg: "User with this mail already exists"
        });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const document = await userModel.create({
        name,
        email,
        password: hashedPassword
    });

    const userId = document._id;

    const token = jwt.sign({ userId }, "secret");

    return res.json({
        msg: "Registered!",
        token
    });
});


app.post("/api/auth/login", async (req, res) => {
    const { data, success } = inputSchema.safeParse(req.body);

    if (!success) {
        return res.status(403).json({
            msg: "Invalid credentials"
        });
    }

    const email = data.email;
    const password = data.password;

    const existingUser = await userModel.findOne({ email });

    if (!existingUser) {
        return res.status(403).json({
            msg: "User doesn't exists, please register"
        });
    }

    const isMatch = await bcrypt.compare(
        password,
        existingUser.password
    );

    if (!isMatch) {
        return res.status(403).json({
            msg: "Password isn't matching"
        });
    }

    const userId = existingUser._id;

    const token = jwt.sign({ userId }, "secret");

    return res.json({
        token
    });
});


app.listen(3000);