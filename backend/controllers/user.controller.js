import User from "../models/user.model.js";
import Notification from "../models/notification.model.js";
import bcrypt from 'bcryptjs'
import cloudinary from "cloudinary"

export const getProfile = async (req, res) => {
    try {
        const { username } = req.params
        const user = await User.findOne({ username })
        
        if (!username) {
            return res.status(400).json({ error: "user not found" })
        }
        
        res.status(200).json(user)
    } catch (error) {
        console.log(`error in get user profile controller : ${error}`);
        res.status(500).json({ error: "Internal server error" })
        
    }
}

export const followUnfollowUser = async (req, res) => {
    try {
        const { id } = req.params
        const userToModify = await User.findById({ _id: id })
        const currentUser = await User.findById({ _id: req.user._id })
        
        if (id === req.user._id) {
            return res.status(400).json({ error : "you cant follow/ unfollow yourself"})
        }

        if (!userToModify || !currentUser) {
            return res.status(404).json({error : 'user not found'})
        }

        const isFollowing = currentUser.following.includes(id)
        if (isFollowing) {
            //need to unfollow
            await User.findByIdAndUpdate({ _id: id }, { $pull: { followers: req.user._id } })
            await User.findByIdAndUpdate({ _id: req.user._id }, { $pull: { following: id } })
            res.status(200).json({mseeage : "unfollow successfully"})
        }
        else {
            // follow
            await User.findByIdAndUpdate({ _id: id }, { $push: { followers: req.user._id } })
            await User.findByIdAndUpdate({ _id: req.user._id }, { $push: { following: id } })

            const modifiedUser = await User.findById(id).populate("followers");
            // Notification
            const newNotification = new Notification({
                type: "follow",
                from: currentUser._id,
                to : userToModify._id
            })
            await newNotification.save();
            // res.status(200).json({mseeage : "follow successfully"})
            res.status(200).json(modifiedUser)
        }

    } catch (error) {
        console.log(`Error in getting followUnfollowUser ${error}`);
        res.status(500).json({error : "Internal server error"})
    }
}

export const getSuggestedUsers = async (req, res) => {
    try {
        const userId = req.user._id
        const userFollowedByMe = await User.findById({ _id: req.user._id }).select("following")
        const users = await User.aggregate([
            {
                $match: {
                    _id: { $ne: userId }
                }
            },{
                $sample: {
                        size : 10
                    }
            }
        ])
        const filteredUser = users.filter((user) => !userFollowedByMe.following.includes(user._id) )
        const suggestedUsers = filteredUser.slice(0, 4)
        suggestedUsers.forEach((user) => (user.password = null))
        res.status(200).json(suggestedUsers)

    } catch (error) {
        console.log(`Error in getting getSuggestedUsers  ${error}`);
        res.status(500).json({error : "Internal server error"})
    }
    
}

export const updateUser = async(req, res) => {
    try {
        const { username, fullName, email, currentPassword, newPassword, bio, link } = req.body
        let {profileImg,coverImg} = req.body

       let user = await User.findOne({ _id: req.user._id })  // this shoild be let, bcz we change the value
        if (!user) {
            return res.status(400).json({error : "User not found"})
        }

        if ((!newPassword && currentPassword) || (!currentPassword && newPassword)){
            return res.status(200).json({ error: "please provide both new and current password"})
        }
        if (currentPassword && newPassword) {
            const isMatch = await bcrypt.compare(currentPassword, user.password)
            if (!isMatch) {
                return res.status(400).json({error : "currentPassword is incorrect"})
            }
            if (newPassword.length < 6) {
                return res.status(400).json({ error: "password must have atleast 6 char" })
            }
            const salt = await bcrypt.genSalt(10);
            user.password = await bcrypt.hash(newPassword,salt)
        }

        if (profileImg) {

            //https: //res.cloudinary.com/dcp7yipbt/image/upload/v1726817523/cld-sample-5.jpg  <-- this is the url created for the image
            // cloudinary creates id for each img, so to delete the img need that id (that is "cld-sample-5")
        
            if (user.profileImg) {
                await cloudinary.uploader.destroy(user.profileImg.split("/").pop().split(".")[0]) //split returns an array
                // so splitted using "/" and it returns an array. then got the last string using pop() and after,seperated the ".jpg"
            }
            const uploadedResponses = await cloudinary.uploader.upload(profileImg) // this is for uploading the img to cloudinary which came from req.body. after uploaded into cloudinary it creates and gives a string for that
            profileImg = uploadedResponses.secure_url // that string actullay stores in this secure.url field
        }
        if (coverImg) {
             
            if (user.coverImg) {
                await cloudinary.uploader.destroy(user.coverImg.split("/").pop().split(".")[0]) //split returns an array
                // so splitted using "/" and it returns an array. then got the last string using pop() and after,seperated the ".jpg"
            }
            const uploadedResponses = await cloudinary.uploader.upload(coverImg) // this is for uploading the img to cloudinary which came from req.body. after uploaded into cloudinary it creates and give a string for that
            coverImg = uploadedResponses.secure_url // that string actullay stores in this secure.url field
                        // this url is used to render the image on frontend
         }
        user.fullName = fullName || user.fullName
        user.email = email || user.email
        user.username = username || user.username
        user.bio = bio || user.bio
        user.link = link || user.link
        user.profileImg = profileImg || user.profileImg
        user.coverImg = coverImg || user.coverImg

        user = await user.save()
        //this will not affect in mongodb.bcz if it is wriiten after this "user = await user.save()"" line... it is just for the response(password should not be displayed)
        user.password = null

        return res.status(200).json(user)


    } catch (error) {
        console.log(`Error in getting updateUser  ${error}`);
        res.status(500).json({error : "Internal server error"})
    }
}

export const likedPost = async (req, res) =>{
    const { id: postId } = req.params
    // const user = await User.findOne({_id: req.user._id})
    const user = req.user

    if (!postId) {
        return res(400).json({error : "likedPost not found"})
    }
    user.likedPost.push(postId)
    await user.save()

}