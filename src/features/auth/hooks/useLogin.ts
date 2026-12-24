"use client";

import { useMutation } from "@tanstack/react-query";
import { login } from "../services/auth.service";

export const useLogin = (onSuccess: () => void) =>
  useMutation({
    mutationFn: login,
    onSuccess,
  });
