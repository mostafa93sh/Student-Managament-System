import { z } from 'zod';

export const createStudentSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Invalid email format'),
  dateOfBirth: z.string().min(1, 'Date of birth is required'),
  class: z.string().min(1, 'Class is required'),
  grade: z.number().min(0).max(100).nullable().optional(),
});

export const updateStudentSchema = createStudentSchema.partial();

export const updateGradeSchema = z.object({
  grade: z.number().min(0).max(100).nullable(),
});
