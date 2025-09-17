import express from 'express'
const router = express.Router()
import {getProfile} from "../controllers/user.controller.js"
import { followUnfollowUser } from "../controllers/user.controller.js"
import {getSuggestedUsers,updateUser} from "../controllers/user.controller.js"

import protectRoute from "../middleWare/protectRoute.js"

router.get("/profile/:username", protectRoute, getProfile)
router.post("/follow/:id", protectRoute, followUnfollowUser)
router.get("/suggested", protectRoute, getSuggestedUsers)
router.post("/update" , protectRoute, updateUser)

export default router;