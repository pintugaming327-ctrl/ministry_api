// Usage: npm run seed   (loads data/ministries.json into MongoDB)
require("dotenv").config();
const mongoose = require("mongoose");
const Ministry = require("../models/Ministry");
const data = require("../data/ministries.json");

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/ministry_db");
    await Ministry.init(); // make sure indexes exist
    let inserted = 0;
    for (const m of data) {
      const res = await Ministry.updateOne({ id: m.id }, { $setOnInsert: m }, { upsert: true });
      if (res.upsertedCount) inserted++;
    }
    console.log(`Seed complete: ${inserted} new, ${data.length - inserted} already present`);
  } catch (err) {
    console.error("Seed failed:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
