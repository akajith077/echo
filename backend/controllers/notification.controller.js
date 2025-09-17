import Notification from "../models/notification.model.js"

export const getNotifications = async (req, res) => {
    try {
        const userId = req.user._id

        const notification = await Notification.find({ to: userId }) 
            .populate({
                path: "from",
                select: "username profileImg"
        })

        await Notification.updateMany({ to: userId }, { read: true }) // if this changes as true , then it will show the notification on frontend
        // updateMany - bcz, changing all notification of the current user as true

        res.status(200).json(notification)
    } catch (error) {
        console.log(`error in getNotification controller ${error}`)
        res.status(500).json({error :"internal server error"})
    
    }
}

export const deleteNotifications = async (req, res) => {
    try {
        const userId = req.user._id
        await Notification.deleteMany({ to: userId })
        // res.status(200).json({message :'Notification deleted successfully'})
        res.status(200).json([])
    } catch (error) {
        console.log(`error in getNotification controller ${error}`)
        res.status(500).json({error :"internal server error"})
    
    }
}