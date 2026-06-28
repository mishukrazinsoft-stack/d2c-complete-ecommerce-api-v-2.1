const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const UserSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, "Please add an email"],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,})+$/, "Please add a valid email address"],
    },
    password: {
      type: String,
      required: [true, "Please add a valid password"],
      select: false,
    },
    name: {
      type: String,
      required: [true, "Please add your name"],
      trim: true,
      minlength: [2, "Name is too short"],
      maxlength: 50,
    },
    phoneNumber: {
      type: String,
      required: [true, "Please add your phone number"],
      unique: true,
    },
    avatar: String,
    isAccountVerified: {
      type: Boolean,
      default: false,
    },
    socialProfiles: {
      twitter: String,
      facebook: String,
      linkedin: String,
      instagram: String,
    },
    role: {
      type: String,
      enum: ["user"],
      default: "user",
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(doc, ret) {
        delete ret.password;
        return ret;
      },
    },
    toObject: {
      transform(doc, ret) {
        delete ret.password;
        return ret;
      },
    },
  }
);

UserSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

UserSchema.methods.verifyPassword = function (password) {
  return bcrypt.compare(password, this.password);
};

UserSchema.methods.generateToken = function () {
  return jwt.sign(
    { id: this._id, role: this.role },
    process.env.USER_PASSWORD_SECRET,
    { expiresIn: "3d" }
  );
};

module.exports = mongoose.model("User", UserSchema);
