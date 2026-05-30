import { z } from 'zod';

export const step1Schema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  college: z.string().min(1, 'Please select your college'),
  yearOfStudy: z.number().min(1).max(5, 'Year must be 1-5'),
});

export const step2Schema = z.object({
  skills: z.array(z.string()).min(1, 'Select at least one skill'),
  role: z.string().min(1, 'Please select a role'),
  experienceLevel: z.string().min(1, 'Please select experience level'),
});

export const step3Schema = z.object({
  hackathonInterests: z.array(z.string()).min(1, 'Select at least one type'),
  lookingFor: z.string().min(1, 'Please select what you\'re looking for'),
  bio: z.string().max(150, 'Bio must be under 150 characters').optional(),
  github: z.string().url('Invalid URL').optional().or(z.literal('')),
  linkedin: z.string().url('Invalid URL').optional().or(z.literal('')),
});
