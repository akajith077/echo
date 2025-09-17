import React from 'react'
import { Routes, Route, Navigate } from "react-router-dom"
import HomePage from './pages/home/HomePage'
import LoginPage from './pages/auth/login/LoginPage'
import SignUpPage from './pages/auth/signup/SignUpPage'
import Sidebar from './components/common/SideBar'
import RightPanel from './components/common/RightPanel'
import NotificationPage from './pages/notifications/NotificationPage'
import ProfilePage from './pages/profile/ProfilePage'
import { Toaster } from 'react-hot-toast'
import { useQuery } from '@tanstack/react-query'
import { baseurl } from './constant/url'
import LoadingSpinner from './components/common/LoadingSpinner'
import FeedTypeBar from './components/common/FeedTypeBar'

const App = () => {
  const { data : authUser, isLoading } = useQuery({
    queryKey: ["authUser"], // we can get this queryfn anywhere using querykey
    queryFn: async () => {
      try {
        const res = await fetch(`${baseurl}/api/auth/me`, {
          method: "GET",
          credentials: "include",
          headers: {
            "Content-Type": "application/data",
          }
        })
        const data1 = await res.json()
        if (data1.error) {
          return null // when call the authUser outside, before fetching .../me, it prints "undefined". if it iis undefined the routing wont work correctly ({authUser ? <HomePage /> : <Navigate to = "/login"/>} />). that is why it is set to null 
        }
        if (!res.ok) {
          throw new Error (data1.error || "something went wrong")
        }
        
        return data1;

      } catch (error) {
        throw(error)
        
      }
    },
    retry : false //GET http://localhost:5000/api/auth/me 400 (Bad Request) - avoiding this req calling multiple time in console
  })

  console.log(authUser)

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <LoadingSpinner size='lg' />
      </div>
    )
  }
  return (
    <div className='flex mx-auto'>
      {authUser && <Sidebar />}
      <Routes>
        <Route path="/" element={authUser ? <HomePage /> : <Navigate to = "/login"/>} />
        <Route path="/login" element={!authUser ? <LoginPage /> : <Navigate to = "/"/>} />
        <Route path="/signup" element={!authUser ?<SignUpPage /> : <Navigate to = "/"/>} />
        <Route path="/notifications" element={authUser ?<NotificationPage />: <Navigate to = "/login"/>} />
        <Route path="/profile/:username" element={authUser ?<ProfilePage/>: <Navigate to = "/login"/>}/>
      </Routes>
      
      <Toaster/>
   </div>
  )
}

export default App