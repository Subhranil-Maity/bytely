import { request } from "./client";

import type { LoginDto, LoginResponseDto } from "@repo/dto/auth/login";
import type { RegisterDto, RegisterResponceDto } from "@repo/dto/auth/register";

export type LoginPayload = LoginDto;
export type RegisterPayload = RegisterDto;
export type LoginResponse = LoginResponseDto;

export type RegisterResponse = Omit<RegisterResponceDto, "createdAt"> & {
  createdAt: string;
};

export interface WhoamiResponse {
  userId: number;
  userName: string;
}

export const authApi = {
  login: (data: LoginPayload) =>
    request<LoginResponse>("/auth/login", { method: "POST", body: data }),

  register: (data: RegisterPayload) =>
    request<RegisterResponse>("/auth/register", {
      method: "POST",
      body: data,
    }),

  whoami: (token: string) =>
    request<WhoamiResponse>("/auth/whoami", { token }),
};
