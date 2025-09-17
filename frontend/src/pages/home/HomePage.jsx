import { useState } from "react";
import Posts from "../../components/common/Posts";
import CreatePost from "./CreatePost";
import TopPanel from "../../components/common/RightPanel";
import FeedTypeBar from "../../components/common/FeedTypeBar";
import { useQueryClient } from "@tanstack/react-query";

const HomePage = () => {
  const [feedType, setFeedType] = useState("Trending"); 
  const queryClient = useQueryClient(); 
  const authUser = queryClient.getQueryData(["authUser"]);

  return (
    <div className="flex min-h-screen">
      <div className='flex-[4_4_0] mr-auto border-r border-gray-700 relative w-230'>
        {authUser && (
          <div className="sticky top-0 z-20 bg-black">
            <TopPanel />
          </div>
        )}

        <CreatePost />
        <Posts feedType={feedType} /> {/* pass feedType here */}
      </div>
      <div >
        <FeedTypeBar feedType={feedType} setFeedType={setFeedType} />
      </div>
    </div>
  );
};

export default HomePage;
