const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, unique: true, sparse: true },
    phone: { type: String, unique: true, sparse: true },
    password: { type: String, required: true },
  },
  { timestamps: true, collection: "users" }
);

userSchema.pre('validate', function(next) {
  if (!this.email && !this.phone) {
    next(new Error('At least one of email or phone must be provided'));
  } else {
    next();
  }
});

module.exports = mongoose.model("User", userSchema);
