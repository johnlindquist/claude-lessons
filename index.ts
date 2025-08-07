import { tasksSchema, type Tasks } from "./schemas/tasks.zod";

const tasksInput = await Bun.stdin.json();
const tasks: Tasks = tasksSchema.parse(tasksInput);

console.log(tasks.map((task) => task.name));