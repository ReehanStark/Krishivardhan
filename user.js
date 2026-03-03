const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
  username: String,
  password: String,
  fields: [
    {
      name: String,
      crop: String,
      health: Number
    }
  ]
});

module.exports = mongoose.model("User", UserSchema);