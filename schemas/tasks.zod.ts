import { z } from "zod"

export const tasksSchema = z.array(z.object({ "name": z.string().describe("The name of the task"), "description": z.string().describe("A detailed description of the task") }).strict())
export type Tasks = z.infer<typeof tasksSchema>
