const express = require("express");
const cors = require("cors");
const app = express();
const port = process.env.PORT || 3000;
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
require("dotenv").config();

// middleware
app.use(cors());
app.use(express.json());

// connect MongoDB

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.au1728f.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    // await client.connect();

    const itemsCollection = client.db("track_back").collection("items");

    // lost and found items api
    app.get("/items", async (req, res) => {
      const { email, status } = req.query;

      const query = {};
      if (email) {
        query.contact = email;
      }
      if (status) {
        query.status = status;
      }

      try {
        const result = await itemsCollection.find(query).toArray();
        res.send(result);
      } catch (error) {
        console.error("Failed to fetch items:", error);
        res.status(500).send({ error: "Failed to fetch items" });
      }
    });

    // accessing specific item api
    app.get("/items/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await itemsCollection.findOne(query);
      res.send(result);
    });

    // inserting one data from client side
    app.post("/items", async (req, res) => {
      const newItem = req.body;
      const result = await itemsCollection.insertOne(newItem);
      res.send(result);
    });

    // update one item
    app.put("/items/:id", async (req, res) => {
      try {
        const id = req.params.id;
        if (!ObjectId.isValid(id)) {
          return res.status(400).send({ error: "Invalid ID format" });
        }

        const updatedItem = req.body;
        delete updatedItem._id; // remove _id if present

        const filter = { _id: new ObjectId(id) };
        const updateDoc = { $set: updatedItem };

        const result = await itemsCollection.updateOne(filter, updateDoc);
        res.send(result);
      } catch (error) {
        console.error("Error in PUT /items/:id:", error);
        res.status(500).send({ error: error.message, stack: error.stack });
      }
    });

    // deleting one item
    app.delete("/items/:id", async (req, res) => {
      const id = req.params.id;
      const filter = { _id: new ObjectId(id) };
      const result = await itemsCollection.deleteOne(filter);
      if (result.deletedCount > 0) {
        res.send({ success: true });
      } else {
        res.status(404).send({ success: false, message: "Item not found" });
      }
    });

    // Send a ping to confirm a successful connection
    // await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);

app.get("/", async (req, res) => {
  res.send("TrackBack Server Is on Its Way");
});

app.listen(port, () => {
  console.log(`TrackBack is running on port ${port}`);
});
