import Post from "./Post";
import PostSkeleton from "../skeletons/PostSkeleton";
import { POSTS } from "../../utils/db/dummy";
import { baseurl } from "../../constant/url";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";

const Posts = ({ feedType, username ,userId}) => {
	

	const getPostEndPoint = () => {
		switch (feedType) {
			case "Trending":
				return `${baseurl}/api/posts/all`;
			case "Following":
				return `${baseurl}/api/posts/following`;
			case "posts":
				return `${baseurl}/api/posts/user/${username}`;
			case "likes":
				return `${baseurl}/api/posts/likes/${userId}`;
			default:
				return `${baseurl}/api/posts/all`;
		}
	}
	const POST_ENDPOINT = getPostEndPoint();
	
	const { data : posts, isLoading ,refetch,isRefetching} = useQuery({
		queryKey: ["posts"],
		queryFn: async () => {
			try {
				const res = await fetch(POST_ENDPOINT, {
					method: "GET",
					credentials: "include",
					headers: {
						"Content-type": "application/json",
						"accept": "application/json"
					}
				})
				
				const data = await res.json();
				
				if (!res.ok) {
					throw new Error (data.error || "somthing went wrong")
				}
					return data;
				}catch(error){
					throw error;
				}
		}
	})

	useEffect(() => {
		refetch();
	 },[feedType,refetch,username])	
	 								

	return (
		<>
			{(isLoading || isRefetching) && (
				<div className='flex flex-col justify-center'>
					<PostSkeleton />
					<PostSkeleton />
					<PostSkeleton />
				</div>
			)}
			{!isLoading && posts?.length === 0 && <p className='text-center my-4'>No posts in this tab. Switch 👻</p>}
			{!isLoading && posts && (
				<div>
					{posts.map((post) => (
						<Post key={post._id} post={post} />
					))}
				</div>
			)}
		</>
	);
};
export default Posts;



 