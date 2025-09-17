import express from 'express'
const router = express.Router()
import {signup, login, logout, getMe} from '../controllers/auth.controller.js'
import protectRoute from '../middleWare/protectRoute.js'


router.post("/signup", signup)
router.post("/login", login)
router.post("/logout", logout)
router.get("/me", protectRoute , getMe ) //to protect router - protectRoute function(actually it is a custom middle ware)

export default router;