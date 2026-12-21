import api, { API_BASE_URL } from "./api";
import axios from "axios";
import { UserProfile } from "../types";

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export const login = async (credentials: LoginCredentials): Promise<string> => {
  const response = await axios.post<string | { token: string }>(
    `${API_BASE_URL}/auth/login`,
    credentials
  );
  const data = response.data;
  const token = typeof data === "object" && "token" in data ? data.token : String(data);
  return token;
};

export const register = async (userData: RegisterPayload): Promise<string> => {
  const response = await axios.post<string>(`${API_BASE_URL}/auth/register`, userData);
  return response.data;
};

export const getProfile = async (): Promise<{ user: UserProfile }> => {
  const response = await api.get<{ user: UserProfile }>("/user/profile");
  return response.data;
};

