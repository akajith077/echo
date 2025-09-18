import { Link } from "react-router-dom";
import RightPanelSkeleton from "../skeletons/RightPanelSkeleton"; 
import { USERS_FOR_RIGHT_PANEL } from "../../utils/db/dummy";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { baseurl } from "../../constant/url";
import useFollow from "../../hooks/useFollow";
import LoadingSpinner from "./LoadingSpinner";


const RightPanel = () => {

const queryClient = useQueryClient()

	const { data: suggestedUsers, isLoading } = useQuery({
		queryKey: ["suggestedUsers"],
		queryFn: async () => {
			try {
				const res = await fetch(`${baseurl}/api/users/suggested`, {
					method: "GET",
					credentials: "include",
					headers: {
						"Content-Type": "application/json"
					}
				})
				const data = await res.json();
				if (!res.ok) {
					throw new Error(data.error || "Something went wrong")
				}
				return data
			} catch (error) {
				throw error
			}
		}
	
	})

	const{follow , isPending} = useFollow()

	if (suggestedUsers?.length === 0) return <div className='md:w-64 w-0'></div>;

	return (
		<div className='hidden lg:block mx-2'>
			<div className='bg-[rgb(25,31,39)] pt-4 pb-6 border-b border-gray-700 '>
				<p className='font-bold mb-2 ml-2 text-xl'>Suggested</p>
				<div className='flex justify-around'>
					{/* item */}
					{isLoading && (
						<>
							<RightPanelSkeleton />
							<RightPanelSkeleton />
							<RightPanelSkeleton />
							<RightPanelSkeleton />
						</>
					)}
					{!isLoading &&
						suggestedUsers?.map((user) => (
							<Link
								to={`/profile/${user.username}`}
								key={user._id}
							>
								<div className='flex gap-2 items-center'>
									<div className='avatar'>
										<div className='w-8 rounded-full'>
											<img src={user.profileImg || "/avatar-placeholder.png"} />
										</div>
									</div>
									<div className='flex flex-col'>
										<span className='font-semibold tracking-tight truncate w-28'>{user.fullName}</span>
										<span className='text-xs text-slate-500'>@{user.username}</span>
									</div>
								</div>
								<div>
									<button
										className='btn bg-primary text-black hover:bg-white hover:opacity-90 rounded-full btn-sm w-25'
										onClick={(e) => {
											e.preventDefault();
											follow(user._id)
										}}
									>
										
										{isPending ? <LoadingSpinner size="sm"/> : "Follow"}
									</button>
								</div>
							</Link>
						))}
				</div>
			</div>
		</div>
	);
};
export default RightPanel;

