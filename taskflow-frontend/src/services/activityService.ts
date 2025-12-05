import api from "./api";
import type { Activity } from "../types";

export const getBoardActivities = async (
  boardId: string
): Promise<Activity[]> => {
  const response = await api.get(`/activities/${boardId}`);
  return response.data;
};
