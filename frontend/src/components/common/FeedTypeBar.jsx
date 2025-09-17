import { useQueryClient } from '@tanstack/react-query';
import React, { useState } from 'react';
import HomePage from '../../pages/home/HomePage';
import { MdTrendingUp } from "react-icons/md";
import { SlUserFollowing } from "react-icons/sl";


const FeedTypeBar = ({feedType,setFeedType}) => {
    //   const [feedType, setFeedType] = useState("Trending");
  const queryClient = useQueryClient();
    const authUser = queryClient.getQueryData(["authUser"]);
    
  return (
    <>
      {authUser && (
        <div className=" sticky top-10 z-10">
          {/* Desktop version */}
          <div className="hidden md:flex flex-col w-70">
            <div className=' border-b border-gray-800 w-60 pb-10'>
            <div
              className="flex justify-center flex-1 p-3 mb-3 mr-20 hover:bg-secondary transition duration-300 cursor-pointer relative font-bold text-xl"
              onClick={() => setFeedType("Trending")}
            >
              <MdTrendingUp className='w-6 h-6 mr-2'/>
              Trending
              {feedType === "Trending" && (
                <div className="absolute bottom-0 w-10 h-1 rounded-full bg-primary ml-7"></div>
              )}
            </div>
            <div
              className="flex justify-center flex-1 p-3 mr-20 hover:bg-secondary transition duration-300 cursor-pointer relative font-bold text-xl"
              onClick={() => setFeedType("Following")}
            >
              <SlUserFollowing className='mt-1 mr-2 ml-3' />
              Following
              {feedType === "Following" && (
                <div className="absolute bottom-0 w-10 h-1 rounded-full bg-primary ml-7"></div>
              )}
            </div>
            </div>
            <div className='mt-15 m-5'>
              <p className='font-extrabold'><b className='text-2xl'>Echo</b> is the best way to keep up with what's happening. </p>
                <p className='mt-4'>Follow anyone across the federated universe and see it all in chronological order. No algorithms, ads, or clickbait in sight. </p>
             
            </div>
          </div>
          
                  


          {/* Mobile version with DaisyUI Drawer at bottom */}
          <div className="md:hidden max-w-52">
            <div className="drawer drawer-end">
              <input id="feed-drawer" type="checkbox" className="drawer-toggle" />
              <div className="drawer-content">
                {/* Floating button bottom-right */}
                <label
                  htmlFor="feed-drawer"
                  className="btn btn-circle btn-primary fixed bottom-4 right-4 shadow-lg"
                >
                  {/* hamburger icon */}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                </label>
              </div>

              {/* Drawer bottom sheet */}
              <div className="drawer-side drawer-bottom">
                <label htmlFor="feed-drawer" className="drawer-overlay"></label>
                <ul className="menu p-4 bg-black text-white border-t border-gray-700">
                  <li
                    className={`p-3 cursor-pointer ${feedType === "Trending" ? "bg-primary text-black rounded-md" : ""}`}
                    onClick={() => setFeedType("Trending")}
                  >
                    Trending
                  </li>
                  <li
                    className={`p-3 cursor-pointer ${feedType === "Following" ? "bg-primary text-black rounded-md" : ""}`}
                    onClick={() => setFeedType("Following")}
                  >
                    Following
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
          )}
          
    </>
  );
};

export default FeedTypeBar;



