import React from 'react'
import { useQueryClient ,useMutation} from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { baseurl} from '../constant/url'

const useUpdateUserProfile = () => {
  const queryClient = useQueryClient()
  const { mutateAsync: updateProfile , isPending: isUpdatingProfile } = useMutation({
        mutationFn: async (formData) => {
          try {
            const res = await fetch(`${baseurl}/api/users/update`, {
              method: "POST",
              credentials: "include",
              headers: {
                "content-Type" : "application/json"
              },
              body : JSON.stringify(formData)
            })	
            const data = await res.json();
            if (!res.ok) {
              throw new Error (data.error || "Something went wrong")
            }
          } catch (error) {
            throw error
          }
        },
        onSuccess: () => {
          toast.success("Profile Updated Successfully")
          Promise.all([
            // refetch the authUser,userProfile
            queryClient.invalidateQueries({ queryKey: ["authUser"] }),
            queryClient.invalidateQueries({ queryKey: ["userProfile"] }),	
          ])
        },
        onError: () => {
          toast.error(error.message)
        }
      })
  return{updateProfile , isUpdatingProfile}
}

export default useUpdateUserProfile