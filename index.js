const express = require("express");
const bodyParser = require("body-parser");
const fs = require("fs");
const app = express();
const PORT = 3000;

app.use(bodyParser.json());

const usersFile = "./users.json";


function readUsers() {
    const data = fs.readFileSync(usersFile, "utf8");
    return JSON.parse(data);
}


function writeUsers(users) {
    fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));
}


app.post("/user", (req, res) => {
    const { name, age, email } = req.body;
    if (!name || !age || !email) {
        return res.status(400).json({ message: "All fields required" });
    }

    const users = readUsers();
    const emailExists = users.some(u => u.email === email);
    if (emailExists) {
        return res.status(400).json({ message: "Email already exists" });
    }

    const newUser = {
        id: Date.now().toString(),
        name,
        age,
        email
    };

    users.push(newUser);
    writeUsers(users);
    res.status(201).json(newUser);
});


app.patch("/user/:id", (req, res) => {
    const { id } = req.params;
    const { name, age, email } = req.body;

    const users = readUsers();
    const user = users.find(u => u.id === id);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (name) user.name = name;
    if (age) user.age = age;
    if (email) {
        const emailExists = users.some(u => u.email === email && u.id !== id);
        if (emailExists) return res.status(400).json({ message: "Email already exists" });
        user.email = email;
    }

    writeUsers(users);
    res.json(user);
});


app.delete("/user/:id", (req, res) => {
    const { id } = req.params;
    let users = readUsers();
    const user = users.find(u => u.id === id);
    if (!user) return res.status(404).json({ message: "User not found" });

    users = users.filter(u => u.id !== id);
    writeUsers(users);
    res.json({ message: "User deleted" });
});


app.get("/user/getByName", (req, res) => {
    const { name } = req.query;
    if (!name) return res.status(400).json({ message: "Name query required" });

    const users = readUsers();
    const filtered = users.filter(u => u.name.toLowerCase() === name.toLowerCase());
    res.json(filtered);
});


app.get("/user", (req, res) => {
    const users = readUsers();
    res.json(users);
});


app.get("/user/filter", (req, res) => {
    const minAge = parseInt(req.query.minAge);
    if (isNaN(minAge)) return res.status(400).json({ message: "minAge query required" });

    const users = readUsers();
    const filtered = users.filter(u => u.age >= minAge);
    res.json(filtered);
});


app.get("/user/:id", (req, res) => {
    const { id } = req.params;
    const users = readUsers();
    const user = users.find(u => u.id === id);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
