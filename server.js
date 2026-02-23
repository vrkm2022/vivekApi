const jwt = require('jsonwebtoken');

const SECRET_KEY = "vivek_secret_key";   // interview me bolo env variable use karte hain

let registeredUsers = [];




const express = require('express');
const app = express();

app.use(express.json());

// Fake Data
let users = [
    { id: 1, name: "Vivek", job: "QA Engineer" },
    { id: 2, name: "Rahul", job: "Developer" }
];

// GET all users
app.get('/api/users', (req, res) => {
    res.status(200).json({
        page: 1,
        data: users
    });
});

// GET single user
app.get('/api/users/:id', (req, res) => {
    const user = users.find(u => u.id == req.params.id);
    if (user) {
        res.status(200).json(user);
    } else {
        res.status(404).json({ message: "User not found" });
    }
});

// POST user
app.post('/api/users', (req, res) => {
    const newUser = {
        id: users.length + 1,
        name: req.body.name,
        job: req.body.job
    };
    users.push(newUser);
    res.status(201).json(newUser);
});

// Register user
app.post('/api/register', (req, res) => {

    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: "Username and password required" });
    }

    const userExists = registeredUsers.find(u => u.username === username);
    if (userExists) {
        return res.status(409).json({ message: "User already exists" });
    }

    registeredUsers.push({ username, password });

    res.status(201).json({ message: "User registered successfully" });
});

//Login user
app.post('/api/login', (req, res) => {

    const { username, password } = req.body;

    const user = registeredUsers.find(
        u => u.username === username && u.password === password
    );

    if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
        { username: user.username },
        SECRET_KEY,
        { expiresIn: "1h" }
    );

    res.status(200).json({
        message: "Login successful",
        token: token
    });
});



// PUT user
app.put('/api/users/:id', (req, res) => {
    const user = users.find(u => u.id == req.params.id);
    if (user) {
        user.name = req.body.name;
        user.job = req.body.job;
        res.status(200).json(user);
    } else {
        res.status(404).json({ message: "User not found" });
    }
});

// DELETE user
app.delete('/api/users/:id', (req, res) => {
    users = users.filter(u => u.id != req.params.id);
    res.status(204).send();
});

app.listen(3000, () => {
    console.log("Server running on port 3000");
});



function authenticateToken(req, res, next) {

    const authHeader = req.headers['authorization'];

    if (!authHeader) {
        return res.status(401).json({ message: "Token missing" });
    }

    const token = authHeader.split(" ")[1];

    jwt.verify(token, SECRET_KEY, (err, user) => {

        if (err) {
            return res.status(403).json({ message: "Invalid or expired token" });
        }

        req.user = user;
        next();
    });
}


app.get('/api/profile', authenticateToken, (req, res) => {

    res.status(200).json({
        message: "Protected profile data",
        user: req.user
    });
});