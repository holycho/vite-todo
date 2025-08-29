export interface TodoItem {
  id: string;
  title: string;
  content: string;
  time: number; // Unix Timestamp (秒)
  priority: string;
}

export interface ExcelRow extends Omit<TodoItem, "id" | "time"> {
  time: string;
}