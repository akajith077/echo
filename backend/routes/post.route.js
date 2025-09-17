import express from "express";
const router = express.Router();
import {
  createPost,
  deletePost,
  createComment,
  likeUnlikePost,
  getAllPost,
  getLikedPosts,
  getFollowingPosts,
  getUserPosts,
} from "../controllers/post.controller.js";

import protectRoute from "../middleWare/protectRoute.js";

router.get("/all", protectRoute, getAllPost);
router.get("/following", protectRoute, getFollowingPosts); // this is for getting post of those whoever you are following
router.get("/likes/:id", protectRoute, getLikedPosts);
router.get("/user/:username", protectRoute, getUserPosts); // get all posts of the user who's name is set in the url
router.post("/create", protectRoute, createPost);
router.post("/like/:id", protectRoute, likeUnlikePost);
router.post("/comment/:id", protectRoute, createComment);
router.delete("/deletePost/:id", protectRoute, deletePost);

export default router;
