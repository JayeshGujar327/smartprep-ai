import api from "./api";
import { UserProfile, StorageStats, DeviceSession } from "../types";

export interface UpdateProfilePayload {
  name?: string;
  email?: string;
  avatar?: string;
  college?: string;
  branch?: string;
  semester?: string;
  prn?: string;
}

export const getUserProfile = async (): Promise<{ user: UserProfile }> => {
  const response = await api.get<{ user: UserProfile }>("/user/profile");
  return response.data;
};

export const updateUserProfile = async (
  userData: UpdateProfilePayload
): Promise<{ message: string; user: UserProfile }> => {
  const response = await api.put<{ message: string; user: UserProfile }>("/user/profile", userData);
  return response.data;
};

export const getStorageStats = async (): Promise<StorageStats> => {
  const response = await api.get<StorageStats>("/user/storage");
  return response.data;
};

export const clearStorageCache = async (): Promise<{ message: string; freedMB: number }> => {
  const response = await api.delete<{ message: string; freedMB: number }>("/user/storage/cache");
  return response.data;
};

export const changeUserPassword = async (passwordData: {
  currentPassword: string;
  newPassword: string;
}): Promise<{ message: string }> => {
  const response = await api.post<{ message: string }>("/user/change-password", passwordData);
  return response.data;
};

export const getUserSessions = async (): Promise<{ sessions: DeviceSession[] }> => {
  const response = await api.get<{ sessions: DeviceSession[] }>("/user/sessions");
  return response.data;
};

export const revokeSession = async (
  sessionId: string
): Promise<{ message: string; sessionId: string }> => {
  const response = await api.delete<{ message: string; sessionId: string }>(
    `/user/sessions/${sessionId}`
  );
  return response.data;
};

export const revokeAllOtherSessions = async (): Promise<{ message: string }> => {
  const response = await api.post<{ message: string }>("/user/sessions/revoke-others");
  return response.data;
};

export const disableUserAccount = async (): Promise<{ message: string }> => {
  const response = await api.post<{ message: string }>("/user/disable");
  return response.data;
};

export const deleteUserAccount = async (): Promise<{ message: string }> => {
  const response = await api.delete<{ message: string }>("/user/account");
  return response.data;
};

// Aliases matching Profile.jsx imports
export const disableAccount = disableUserAccount;
export const deleteAccount = deleteUserAccount;

