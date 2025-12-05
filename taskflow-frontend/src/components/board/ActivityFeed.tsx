import React, { useEffect, useState } from "react";
import { format } from "date-fns";
import type { Activity } from "../../types";
import { getBoardActivities } from "../../services/activityService";
import { socketService } from "../../services/socketService";

interface Props {
  boardId: string;
}

const ActivityFeed: React.FC<Props> = ({ boardId }) => {
  const [activities, setActivities] = useState<Activity[]>([]);

  useEffect(() => {
    fetchActivities();

    const handleNewActivity = (activity: Activity) => {
      // Check if activity belongs to this board
      if (activity.board === boardId) {
        setActivities((prev) => [activity, ...prev]);
      }
    };

    socketService.onActivityNew(handleNewActivity);

    // Cleanup logic would usually go here, but socketService doesn't export removal method easily
    // In a production app, we should add off() methods to socketService.

    return () => {
      // ideally remove listener
    };
  }, [boardId]);

  const fetchActivities = async () => {
    try {
      if (!boardId) return;
      const data = await getBoardActivities(boardId);
      setActivities(data);
    } catch (error) {
      console.error("Failed to fetch activities", error);
    }
  };

  const getActionText = (activity: Activity) => {
    switch (activity.action) {
      case "created":
        return `created ${activity.entityType.toLowerCase()} "${
          activity.entityTitle
        }"`;
      case "updated":
        return `updated ${activity.entityType.toLowerCase()} "${
          activity.entityTitle
        }"`;
      case "deleted":
        return `deleted ${activity.entityType.toLowerCase()} "${
          activity.entityTitle
        }"`;
      case "moved":
        return `moved ${activity.entityType.toLowerCase()} "${
          activity.entityTitle
        }"`;
      case "commented":
        return `commented on ${activity.entityType.toLowerCase()} "${
          activity.entityTitle
        }"`;
      default:
        return `${activity.action} ${activity.entityType.toLowerCase()} "${
          activity.entityTitle
        }"`;
    }
  };

  return (
    <div className="bg-base-100/95 backdrop-blur-sm rounded-xl h-full flex flex-col border border-base-200 shadow-sm">
      <div className="p-4 border-b border-base-200 bg-base-100 rounded-t-xl sticky top-0 z-10 flex items-center gap-2">
        <span className="text-xl">⚡</span>
        <h3 className="font-bold text-base text-[#172b4d]">Activity Stream</h3>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-5 custom-scrollbar">
        {activities.map((activity, index) => (
          <div key={activity._id} className="relative pl-6">
            {/* Timeline Line */}
            {index !== activities.length - 1 && (
              <div className="absolute top-8 left-[11px] bottom-[-20px] w-[2px] bg-gray-100"></div>
            )}

            {/* User Avatar */}
            <div className="absolute top-0 left-0 w-6 h-6 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-500 text-white flex items-center justify-center text-[10px] font-bold shadow-sm z-10 ring-2 ring-white">
              {activity.user?.name?.charAt(0).toUpperCase()}
            </div>

            <div className="flex flex-col gap-0.5">
              <p className="text-sm text-gray-800 leading-snug">
                <span className="font-bold text-[#172b4d]">
                  {activity.user?.name}
                </span>{" "}
                <span className="text-gray-600">{getActionText(activity)}</span>
              </p>

              {/* Optional: Show details like comment text or checklist item if available in future */}
              {activity.action === "commented" && (
                <div className="mt-1 bg-gray-50 p-2 rounded text-xs text-gray-600 italic border border-gray-100">
                  "Comment text placeholder"
                </div>
              )}

              <p className="text-[11px] text-gray-400 font-medium mt-0.5">
                {format(new Date(activity.createdAt), "MMM d • h:mm a")}
              </p>
            </div>
          </div>
        ))}
        {activities.length === 0 && (
          <div className="flex flex-col items-center justify-center h-40 text-gray-400 text-sm">
            <span className="text-2xl mb-2">🍃</span>
            <p>No activity yet</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ActivityFeed;
