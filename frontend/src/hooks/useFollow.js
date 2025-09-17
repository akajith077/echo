// custom hook should start with use, just for naming convention

// this hook to follow user from  RightPanel follow button and user profile

import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { baseurl } from "../constant/url";

const useFollow = () => {
	const queryClient = useQueryClient();

	const { mutate: follow, isPending } = useMutation({
		mutationFn: async (userId) => {
			try {
				const res = await fetch(`${baseurl}/api/users/follow/${userId}`, {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type" : "application/json"
                    }
				});

				const data = await res.json();
				if (!res.ok) {
					throw new Error(data.error || "Something went wrong!");
				}
				return data;
			} catch (error) {
				throw error;
			}
		},
		onSuccess: () => {
			Promise.all([ // promise is used for running parallel these two invalidates(7.00.00)
				queryClient.invalidateQueries({ queryKey: ["suggestedUsers"] }),
				queryClient.invalidateQueries({ queryKey: ["authUser"] }), // need to change the follow button as unfollow in user profile, if he already followed him, if only invalidate the query then can update the button. 
			]);
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});

	return { follow, isPending };
};

export default useFollow;