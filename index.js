const express = require("express");
const cors = require("cors");
const app = express();
const port = process.env.PORT || 3000;

// middleware
app.use(cors());
app.use(express.json());

app.get("/", async (req, res) => {
  res.send("TrackBack Server Is Running");
});

app.listen(port, () => {
  console.log(`TrackBack is running on port ${port}`);
});
