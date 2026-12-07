const jwt = require('jsonwebtoken');

function authMiddleware(req, res, next) {
    try {
        const token = req.header("token");

        const decoded = jwt.verify(token, "secret");

        if (decoded.userId) {
            req.userId = decoded.userId;
            next();
        }
        else {
            return res.status(403).json({
                msg: "Token invalid or not found"
            });
        }
    }
    catch (err) {
        return res.status(403).json({
            msg: "Token invalid or not found"
        });
    }
}

module.exports = {
    authMiddleware
};