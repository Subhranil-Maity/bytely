import { request } from "./client";

export interface LoginPayload {
  userName: string;
  password: string;
}

export interface RegisterPayload {
  userName: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  userid: number;
}

export interface WhoamiResponse {
  userId: number;
  userName: string;
}

export const authApi = {
  login: (data: LoginPayload) =>
    request<LoginResponse>("/auth/login", { method: "POST", body: data }),

  register: (data: RegisterPayload) =>
    request<{ id: number; userName: string }>("/auth/register", {
      method: "POST",
      body: data,
    }),

  whoami: (token: string) =>
    request<WhoamiResponse>("/auth/whoami", { token }),
};
