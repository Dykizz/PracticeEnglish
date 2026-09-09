import { Skeleton } from "@/components/ui/skeleton";

export function EmailDetailSkeleton() {
  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-16 animate-pulse">
      {/* Khung tải: Điều hướng trên cùng & các huy hiệu */}
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-40 rounded-lg" />
        <div className="flex gap-2">
          <Skeleton className="h-6 w-28 rounded-md" />
          <Skeleton className="h-6 w-16 rounded-md" />
        </div>
      </div>

      {/* Khung tải: Khối tiêu đề & ngữ cảnh email */}
      <div className="rounded-2xl border border-border/70 p-6 space-y-4 bg-card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <Skeleton className="h-9 w-2/3 sm:w-1/2 rounded-lg" />
          <Skeleton className="h-10 w-36 rounded-xl" />
        </div>
        <Skeleton className="h-14 w-full rounded-xl" />
        <Skeleton className="h-28 w-full rounded-xl" />
      </div>

      {/* Khung tải: Thanh chuyển tab */}
      <Skeleton className="h-10 w-64 rounded-xl" />

      {/* Khung tải: Lưới 2 cột nội dung chính */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Khung tải cột trái: Danh sách câu */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-3">
          <Skeleton className="h-24 w-full rounded-xl" />
          <Skeleton className="h-24 w-full rounded-xl" />
          <Skeleton className="h-24 w-full rounded-xl" />
        </div>
        {/* Khung tải cột phải: Thanh bên phân tích */}
        <div className="lg:col-span-5 xl:col-span-4 space-y-4">
          <Skeleton className="h-[320px] w-full rounded-2xl" />
          <Skeleton className="h-24 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}
