import jwt from "jsonwebtoken";

export function verifyToken(req, res, next) {

    const header = req.headers.authorization;

    if (!header) {
        return res.status(401).json("Access denied. No token.");
    }

    try {

        const token = header.split(" ")[1];

        const verified = jwt.verify(
            token,
            process.env.JWT_SECRET || "secret"
        );

        req.student = verified;

        next();

    }
    catch {

        res.status(403).json("Invalid token");

    }

}