import mongoose from "mongoose";

const userSchema = mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
    },
    fullName: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
      minLength: 6,
    },
    followers: [
      {
        type: mongoose.Schema.Types.ObjectId, // here, we are going to add id s of followers into this array
        ref: "User",
        default: [],
      },
    ],
    following: [
      {
        type: mongoose.Schema.Types.ObjectId, // here, we are going to add id s of followers into this array
        ref: "User",
        default: [],
      },
    ],
    profileImg: {
      type: String, // we are going to upload the image into cloudinary, so it gives a string for each image as an id, that id should be added to the mongodb
      default: "",
    },
    coverImg: {
      type: String,
      default: "",
    },
    bio: {
      type: String,
      default: "",
    },
    link: {
      type: String,
      default: "",
    },
    likedPost: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Posts",
        default : []
      },
    ],
  },
  { timestamps: true }
); // it crates a created and modified time of the user

const User = mongoose.model("User", userSchema);
export default User;
