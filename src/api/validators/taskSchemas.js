import { z } from 'zod';


// Schema cho body của /tasks/initiate
export const initiateTaskSchema = z.object({
  body: z.object({
    taskType: z.string().min(1, 'taskType là bắt buộc'),
    params: z.object({}).loose(), 
    description: z.string().min(1, 'description là bắt buộc'),
    runType: z.string().optional().default('MANUAL'),
  }),
}).loose();

export const getTaskParamsSchema = z.object({
  query: z.object({
    taskId: z.string().min(1, 'Query parameter "taskId" là bắt buộc'),
  }),
}).loose();