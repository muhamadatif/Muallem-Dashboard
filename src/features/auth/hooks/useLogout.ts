"use client";

import { useMutation } from "@tanstack/react-query";
import { logout } from "../services/auth.service";

export const useLogout = (onSuccess: () => void) =>
  useMutation({
    mutationFn: logout,
    onSuccess,
  });
