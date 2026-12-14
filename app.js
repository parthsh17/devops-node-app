const express = require("express");
const { MongoClient } = require("mongodb");

const app = express();
const PORT = process.env.PORT || 3000;

const MONGO_URL =
    process.env.MONGO_URL || "mongodb://localhost:27017";

const client = new MongoClient(MONGO_URL);

app.get("/health", (req, res) => {
    res.json({ status: "healthy" });
});

app.get("/", async (req, res) => {
    try {
        await client.connect();

        const db = client.db("devopsdb");
        const collection = db.collection("visits");

        await collection.updateOne(
            { _id: "counter" },
            { $inc: { count: 1 } },
            { upsert: true }
        );

        const result = await collection.findOne({
            _id: "counter"
        });

        res.send(`
            <html>
                <body style="text-align:center;
                    font-family:Arial;
                    padding:50px">

                    <h1>Welcome to My DevOps Project</h1>

                    <h2>MongoDB Connected Successfully</h2>

                    <h3>Total Visits: ${result.count}</h3>

                    <p>Running using Docker Compose</p>
                </body>
            </html>
        `);
    } catch (error) {
        res.status(503).send("Database unavailable");
    }
});

app.listen(PORT, () => {
    console.log(`Application running on port ${PORT}`);
});