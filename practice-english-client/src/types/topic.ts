export interface TopicDto {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  totalEssays: number;
  completedEssays: number;
}
