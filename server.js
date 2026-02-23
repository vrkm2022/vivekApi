const express = require('express');
const jwt = require('jsonwebtoken');

const app = express();
app.use(express.json());

const SECRET_KEY = "vivek_secret_key";

// ===============================
// Fake Data
// ===============================
let users = [
    { id: 1, name: "Vivek", job: "QA Engineer" },
    { id: 2, name: "Rahul", job: "Developer" },
    { id: 3, name: "Kumar", job: "DevOps" }
];

let registeredUsers = [];

// ===============================
// GET All Users (With Filtering)
// ===============================
app.get('/api/users', (req, res) => {

    let filteredUsers = users;

    // Filter by name
    if (req.query.name) {
        filteredUsers = filteredUsers.filter(user =>
            user.name.toLowerCase().includes(req.query.name.toLowerCase())
        );
    }

    // Filter by job
    if (req.query.job) {
        filteredUsers = filteredUsers.filter(user =>
            user.job.toLowerCase().includes(req.query.job.toLowerCase())
        );
    }

    res.status(200).json({
        page: 1,
        total: filteredUsers.length,
        data: filteredUsers
    });
});

// ===============================
// GET Single User
// ===============================
app.get('/api/users/:id', (req, res) => {
    const user = users.find(u => u.id == req.params.id);

    if (user) {
        res.status(200).json(user);
    } else {
        res.status(404).json({ message: "User not found" });
    }
});

// ===============================
// CREATE User
// ===============================
app.post('/api/users', (req, res) => {

    if (!req.body.name || !req.body.job) {
        return res.status(400).json({ message: "Name and Job required" });
    }

    const newUser = {
        id: users.length + 1,
        name: req.body.name,
        job: req.body.job
    };

    users.push(newUser);

    res.status(201).json(newUser);
});

// ===============================
// UPDATE User
// ===============================
app.put('/api/users/:id', (req, res) => {

    const user = users.find(u => u.id == req.params.id);

    if (!user) {
        return res.status(404).json({ message: "User not found" });
    }

    user.name = req.body.name || user.name;
    user.job = req.body.job || user.job;

    res.status(200).json(user);
});

// ===============================
// DELETE User
// ===============================
app.delete('/api/users/:id', (req, res) => {

    const userExists = users.find(u => u.id == req.params.id);

    if (!userExists) {
        return res.status(404).json({ message: "User not found" });
    }

    users = users.filter(u => u.id != req.params.id);

    res.status(204).send();
});

// ===============================
// REGISTER API
// ===============================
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

// ===============================
// LOGIN API
// ===============================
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

// ===============================
// AUTH MIDDLEWARE
// ===============================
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

// ===============================
// PROTECTED PROFILE API
// ===============================
app.get('/api/profile', authenticateToken, (req, res) => {

    res.status(200).json({
        message: "Protected profile data",
        user: req.user
    });
});

// ===============================
// SERVER START (Render Compatible)
// ===============================
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
