import { z } from 'zod';

export const registerSchema = z.object({
  body: z.object({
    username: z.string()
      .min(3, 'Username phải có ít nhất 3 ký tự')
      .regex(/^\S+$/, 'Username không được chứa dấu cách'),
    password: z.string().min(6, 'Password phải có ít nhất 6 ký tự'),
    email: z.string().email('Email không hợp lệ').optional(),
    // phone: z.string({ required_error: 'Số điện thoại là bắt buộc' }).min(1, 'Số điện thoại không được để trống'),
  }),
}).loose();

export const loginSchema = z.object({
  body: z.object({
    username: z.string().min(1, 'Vui lòng nhập username'),
    password: z.string().min(1, 'Vui lòng nhập password'),
  }),
}).loose();