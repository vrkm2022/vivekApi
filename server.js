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