import { useQuery } from "@tanstack/react-query";
import { topicService } from "@/services/topic-service";

export const TOPICS_QUERY_KEY = ["topics"] as const;

export function useTopics() {
  return useQuery({
    queryKey: TOPICS_QUERY_KEY,
    queryFn: () => topicService.getTopics(),
    staleTime: 5 * 60 * 1000,
  });
}
