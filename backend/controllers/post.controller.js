import User from "../models/user.model.js"
import Post from "../models/post.model.js"
import Notification from "../models/notification.model.js"
import mongoose from "mongoose"
import { likedPost } from "./user.controller.js"
import cloudinary from "cloudinary"



export const createPost = async (req, res) => {
    try {
        const { text } = req.body
        let { img } = req.body
        const userId = req.user._id.toString()

        const user = await User.findOne({ _id: userId })
        if (!user) {
            return res.status(400).json({error:"user not found"})
        }
        if (!text && !img) {
            return res.status(400).json({error:"post must have text or image"})
        }

        if (img) {
            const uploadedResponse = await cloudinary.uploader.upload(img)
            img = uploadedResponse.secure_url
        }

        const newPost = new Post({
            user : userId,
            text,
            img 
        })
        await newPost.save()
        res.status(201).json(newPost)
    } catch (error) {
        console.log(`Error in createPost controller ${error}`);
        return res.status(500).json({ error : " internal server error"})
        
    }

}

export const deletePost = async (req, res) => {
    try {
        let { id } = req.params
        const post = await Post.findOne({ _id:id })
        if (!post) {
            return res.status(400).json({error: "post not found"})
        }
        if (post.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({error: "you are not authorized to delete this post"})
        }
        if (post.img) {
            const imgId = post.img.split("/").pop().split(".")[0]
            await cloudinary.uploader.destroy(imgId)
        }   
        await Post.findByIdAndDelete({ _id: id })
        res.status(200).json({message : "Post deleted successfully"})
        
    } catch (error) {
        console.log(`Error in createPost controller ${error}`);
        return res.status(500).json({ error : " internal server error"})
    }
}

export const createComment = async (req, res) => {
    try {
        const postId = req.params.id
        let { text } = req.body
        const user = req.user._id

        if (!text) {
            return res.status(400).json({error:"comment not found"})
        }
        const commentingPost = await Post.findOne({ _id: postId })
        if (!commentingPost) {
            return res.status(400).json({error:"post not found"})
        }
        
        // const newComment = {
        //     text: text,
        //     user: user
        // }
        // commentingPost.comments.push(newComment)
        // await commentingPost.save()
        //  res.status(200).json(commentingPost)

        await Post.findByIdAndUpdate(
            postId,
            { $push: { comments: { text, user } } },
            { new: true } // chatgpt gave
            );
        
        res.status(200).json(commentingPost)

    } catch (error) {
        console.log(`Error in createPost controller ${error}`);
        return res.status(500).json({ error : " internal server error"})
    }
}

// export const likeUnlikePost = async (req, res) => {
//     try {
//         const userId = req.user._id
//         const { id: postId } = req.params
//         const post = await Post.findOne({ _id: postId })
//         if (!post) {
//             return res.status(404).json({ error:"post not found"})
//         }
//         const userLikedPost = post.likes.includes(userId)
//         if (userLikedPost) {
//             // unLikePost
//             await Post.updateOne({ _id: postId }, { $pull: { likes: userId } })
//             await User.updateOne({ _id : userId} , {$pull : {likedPost : postId}})
//             // await Post.findByIdAndUpdate(postId , {$pull : {likes:userId }})
//             // post.likes.pull(userId)
            
//             const updateLikes = post.likes.filter((id) => id.toString() !== userId.toString())
//             return res.status(200).json(updateLikes)
//         } else {
//             //likePost
//             post.likes.push(userId)
//             await post.save()
//             await User.updateOne({ _id : userId} , {$push : {likedPost : postId}})
            
//             // await Post.findByIdAndUpdate(postId , {$push : { likes: userId }})

//             const notification = new Notification({
//                 from: userId,
//                 to: post.user,
//                 type : "like"
//             })
//             await notification.save()
//             const updatedLikes = post.likes;
//             return res.status(200).json(updatedLikes);
//         }
        
        
//     } catch(error) {
//          console.log(`Error in likeUnlike controller ${error}`);
//         return res.status(500).json({ error : " internal server error"})
//     }
// }
export const likeUnlikePost = async (req, res) => {
  try {
    const userId = req.user._id;
    const { id: postId } = req.params;

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }

    const userLikedPost = post.likes.includes(userId);

    if (userLikedPost) {
      // Unlike Post
      await Post.updateOne({ _id: postId }, { $pull: { likes: userId } });
      await User.updateOne({ _id: userId }, { $pull: { likedPost: postId } });

      const updatedPost = await Post.findById(postId).select("likes");
      return res.status(200).json(updatedPost.likes);
    } else {
      // Like Post
      post.likes.push(userId);
      await post.save();
      await User.updateOne({ _id: userId }, { $push: { likedPost: postId } });

      const notification = new Notification({
        from: userId,
        to: post.user,
        type: "like",
      });
      await notification.save();

      return res.status(200).json(post.likes);
    }
  } catch (error) {
    console.error(`Error in likeUnlike controller: ${error}`);
    return res.status(500).json({ error: "Internal server error" });
  }
};


export const getAllPost = async (req, res) => {
    try {
        const posts = await Post.find().sort({ createdAt: -1 }).populate({          // -1 indicates it will order from recent to old posts
            path: "user",
            select: "-password"
        })
        .populate({
            path: "comments.user",
            select :[ "-password", "-email", "-following" , "-followers" , "-bio" , "-link"]
        })
        
        
        if (posts.length == 0) {
            return res.status(200).json([]) // we will show all posts in front end  using  map method(bcz, it returns an array), so here giving empty array is suitable.
        }
       
            res.status(200).json(posts)
       
    } catch (error) {
        console.log(`Error in getAllPost controller ${error}`);
        return res.status(500).json({ error : " internal server error"})
    }
}

// this route is for getting posts whichever i liked and if login into another person account, getting the posts he liked
export const getLikedPosts = async (req, res) => {
    try {
        const userId = req.params.id
        const user = await User.findOne({ _id: userId })
        if (!user) {
            return res.status(400).json({error : 'user not found'})
        }
        const likedPosts = await Post.find({ _id: { $in: user.likedPost } })
            .populate({
                path: "user",
                select : "-password"
            })
            .populate({
                path: "comments.user",
                select: "-password -email -following -followers -bio -link"
        })
        
        res.status(200).json(likedPosts)
    } catch (error) {
        console.log(`Error in getLikedPost controller ${error}`);
        return res.status(500).json({ error : " internal server error"})
    }
    
}

// chat gpt gave
// export const getFollowingPosts = async (req, res) => {
//   try {
//     const user = req.user;

//     // Step 1: Fetch all posts from each following user
//     const feedPostsPromises = user.following.map(async (followingId) => {
//       return await Post.find({ user: followingId })
//         .populate({
//           path: "user",
//           select: "-password -email -following -followers -bio -link"
//         })
//         .populate({
//           path: "comments.user",
//           select: "-password -email -following -followers -bio -link"
//         });
//     });

//     // Step 2: Wait for all promises to resolve
//     const nestedPosts = await Promise.all(feedPostsPromises);

//     // Step 3: Flatten the array of arrays into a single array
//     const feedPosts = nestedPosts.flat();

//     // Step 4: Sort all posts by createdAt (most recent first)
//     feedPosts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

//     res.status(200).json(feedPosts);
//   } catch (error) {
//     console.log(`Error in getFollowingPosts controller: ${error}`);
//     res.status(500).json({ error: "Internal server error" });
//   }
// };

export const getFollowingPosts = async(req, res) => {
    try{
    const user = req.user
    const following = user.following

    const feedPosts = await Post.find({user : {$in :following}}).sort({createdAt: -1})
    .populate({
          path: "user",
          select: "-password -email -following -followers -bio -link"
        })
    .populate({
          path: "comments.user",
          select: "-password -email -following -followers -bio -link"
    });
    
    res.status(200).json(feedPosts)

     } catch (error) {
        console.log(`Error in getLikedPost controller ${error}`);
        return res.status(500).json({ error : " internal server error"})
    }
    
}

export const getUserPosts = async (req, res) => {
    try {
        const { username } = req.params
        const user = await User.findOne({ username })
        if (!user) {
            return res.status(400).json({ error: " user not found" })
        }
        const Posts = await Post.find({ user: user._id }).sort({ createdAt: -1 })
        .populate({
          path: "user",
          select: "-password -email -following -followers -bio -link"
        })
        .populate({
          path: "comments.user",
          select: "-password -email -following -followers -bio -link"
        });
        
        res.status(200).json(Posts)
        
     } catch (error) {
        console.log(`Error in getLikedPost controller ${error}`);
        return res.status(500).json({ error : " internal server error"})
    }
}