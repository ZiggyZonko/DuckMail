const express = require('express');
const path = require('path');
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const Email = require('./models/email');
require('dotenv').config();

const createUser = require('./createuser');
const User = require('./models/user');

const app = express();
const port = process.env.PORT || 5503;
const sessionSecret = crypto.randomBytes(32);
const sessionCookieName = 'duckmail_session';
const sessionMaxAgeSeconds = 60 * 60 * 8;

const mongoose = require('mongoose');
  
app.use(express.static('../client'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.set('view engine', 'ejs');
app.set('views', '../client')

function createSessionToken(username) {
    const payload = Buffer.from(JSON.stringify({
        username,
        expiresAt: Date.now() + sessionMaxAgeSeconds * 1000
    })).toString('base64url');
    const signature = crypto.createHmac('sha256', sessionSecret)
        .update(payload)
        .digest('base64url');

    return `${payload}.${signature}`;
}

function getSessionUsername(req) {
    const cookieHeader = req.headers.cookie;
    if (!cookieHeader) return null;

    const sessionCookie = cookieHeader.split(';')
        .map(cookie => cookie.trim())
        .find(cookie => cookie.startsWith(`${sessionCookieName}=`));
    if (!sessionCookie) return null;

    const token = sessionCookie.slice(sessionCookieName.length + 1);
    const [payload, signature] = token.split('.');
    if (!payload || !signature) return null;

    const expectedSignature = crypto.createHmac('sha256', sessionSecret)
        .update(payload)
        .digest();
    let actualSignature;
    try {
        actualSignature = Buffer.from(signature, 'base64url');
    } catch {
        return null;
    }

    if (actualSignature.length !== expectedSignature.length ||
        !crypto.timingSafeEqual(actualSignature, expectedSignature)) {
        return null;
    }

    try {
        const session = JSON.parse(Buffer.from(payload, 'base64url').toString());
        if (typeof session.username !== 'string' ||
            typeof session.expiresAt !== 'number' ||
            session.expiresAt <= Date.now()) {
            return null;
        }
        return session.username;
    } catch {
        return null;
    }
}

app.post("/login", async (req, res) => {
    const username = req.body.username;
    const password = req.body.password;

    const user = await User.findOne({ username: username });

    if (!user) {
        return res.send("Invalid username or password");
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
        return res.send("Invalid username or password");
    }

    const emails = await Email.find({ recipient: user.username })
    .sort({ sentAt: -1 })
    .lean();

    res.cookie(sessionCookieName, createSessionToken(user.username), {
        httpOnly: true,
        sameSite: 'strict',
        maxAge: sessionMaxAgeSeconds * 1000,
        path: '/'
    });

    res.render('home', { username: user.username, emails });
});

app.delete('/emails/:id', async (req, res) => {
    const username = getSessionUsername(req);
    if (!username) {
        return res.status(401).json({ error: 'Please log in again.' });
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ error: 'Invalid email ID.' });
    }

    const email = await Email.findOneAndDelete({
        _id: req.params.id,
        recipient: username
    });

    if (!email) {
        return res.status(404).json({ error: 'Email not found.' });
    }

    res.status(204).end();
});

app.post("/signup", async (req, res) => {
    const { username, password } = req.body;

    try {
        await createUser(username, password);

        res.send("Signup successful 🦆");

    } catch (err) {
        if (err.message === "User already exists") {
            return res.send("User already exists");
        }

        console.log(err);
        res.status(500).send("Error creating user");
    }
});

async function startServer() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("Connected to MongoDB 🦆");

        app.listen(port, () => {
            console.log(`Server running at http://localhost:${port}`);
            console.log("Press Ctrl+C to stop the server.");
        });

    } catch (err) {
        console.error("MongoDB connection failed:", err);
        process.exit(1);
    }
}

startServer();