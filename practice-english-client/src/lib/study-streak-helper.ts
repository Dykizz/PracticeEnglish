export interface DailyActivityPoint {
  date: string; // Định dạng YYYY-MM-DD
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
  isToday: boolean;
  isFuture: boolean;
  dayOfWeek: number; // 0 = Thứ Hai, 6 = Chủ Nhật
  formattedDate: string; // Định dạng ngày hiển thị tiếng Việt (DD/MM/YYYY)
  dayName: string; // VD: "Thứ Hai"
}

export interface HeatmapWeek {
  weekIndex: number;
  days: DailyActivityPoint[];
}

export interface MonthlyActivityItem {
  key: string; // Định dạng "YYYY-MM"
  monthName: string; // VD: "Tháng 11, 2026"
  year: number;
  month: number;
  totalReviews: number;
  activeDays: number;
  maxDayCount: number;
}

const DAY_NAMES = ["Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy", "Chủ Nhật"];

export function formatDateKey(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatVietnameseDate(d: Date): string {
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

export function getStudyIntensityLevel(count: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0) return 0;
  if (count <= 4) return 1;
  if (count <= 9) return 2;
  if (count <= 15) return 3;
  return 4;
}

/**
 * Sinh cấu trúc tuần & ngày cho biểu đồ nhiệt với thuật toán chống đè chữ chuẩn GitHub
 */
export function generateStreakHeatmapData(
  activityMap: Record<string, number>,
  weeksCount: number = 52
): {
  weeks: HeatmapWeek[];
  monthMap: Record<number, string>;
} {
  const today = new Date();
  const todayKey = formatDateKey(today);
  const todayDayOfWeek = (today.getDay() + 6) % 7;

  const endSunday = new Date(today);
  endSunday.setDate(today.getDate() + (6 - todayDayOfWeek));

  const startMonday = new Date(endSunday);
  startMonday.setDate(endSunday.getDate() - (weeksCount * 7 - 1));

  const weeks: HeatmapWeek[] = [];
  const currentIterDate = new Date(startMonday);

  // Bước 1: Thu thập tất cả các tuần và mốc thay đổi tháng
  const rawMonthCandidates: { weekIndex: number; month: number }[] = [];
  let prevMonth = -1;

  for (let w = 0; w < weeksCount; w++) {
    const mondayOfMonth = new Date(currentIterDate);
    const monthIndex = mondayOfMonth.getMonth();

    if (monthIndex !== prevMonth) {
      rawMonthCandidates.push({ weekIndex: w, month: monthIndex });
      prevMonth = monthIndex;
    }

    const days: DailyActivityPoint[] = [];
    for (let d = 0; d < 7; d++) {
      const dateKey = formatDateKey(currentIterDate);
      const isToday = dateKey === todayKey;
      const isFuture = currentIterDate > today;
      const count = isFuture ? 0 : (activityMap[dateKey] || 0);
      const dayOfWeek = (currentIterDate.getDay() + 6) % 7;

      days.push({
        date: dateKey,
        count,
        level: isFuture ? 0 : getStudyIntensityLevel(count),
        isToday,
        isFuture,
        dayOfWeek,
        formattedDate: formatVietnameseDate(currentIterDate),
        dayName: DAY_NAMES[dayOfWeek],
      });
      currentIterDate.setDate(currentIterDate.getDate() + 1);
    }

    weeks.push({ weekIndex: w, days });
  }

  // Bước 2: Lọc nhãn tháng chống đè chữ (GitHub Algorithm: cách nhau tối thiểu >= 3 tuần)
  const monthMap: Record<number, string> = {};
  let lastLabeledWeek = -999;

  for (let i = 0; i < rawMonthCandidates.length; i++) {
    const cand = rawMonthCandidates[i];
    const nextCand = rawMonthCandidates[i + 1];

    // Nếu nhãn đầu (w=0) quá sát nhãn tiếp theo (< 3 tuần), bỏ qua vì chỉ là đuôi tháng trước
    if (cand.weekIndex === 0 && nextCand && nextCand.weekIndex < 3) {
      continue;
    }

    // Khoảng cách tối thiểu giữa 2 nhãn phải >= 3 tuần (khoảng 50px) để không bị đè chữ
    if (cand.weekIndex - lastLabeledWeek < 3) {
      continue;
    }

    // Không in nhãn nếu quá sát mép phải (< 2 tuần)
    if (weeksCount - cand.weekIndex < 2) {
      continue;
    }

    monthMap[cand.weekIndex] = `Thg ${cand.month + 1}`;
    lastLabeledWeek = cand.weekIndex;
  }

  return { weeks, monthMap };
}

/**
 * Tổng hợp thống kê chi tiết theo từng tháng (Giống Timeline Contribution của GitHub)
 */
export function getMonthlyActivitySummary(
  activityMap: Record<string, number>,
  limitMonths: number = 6
): MonthlyActivityItem[] {
  const groups: Record<string, { total: number; activeDays: number; max: number; year: number; month: number }> = {};

  Object.entries(activityMap).forEach(([dateStr, count]) => {
    if (!dateStr || count <= 0) return;
    const parts = dateStr.split("-");
    if (parts.length < 3) return;
    const key = `${parts[0]}-${parts[1]}`;

    if (!groups[key]) {
      groups[key] = {
        total: 0,
        activeDays: 0,
        max: 0,
        year: parseInt(parts[0], 10),
        month: parseInt(parts[1], 10),
      };
    }

    groups[key].total += count;
    groups[key].activeDays += 1;
    groups[key].max = Math.max(groups[key].max, count);
  });

  return Object.entries(groups)
    .sort(([keyA], [keyB]) => keyB.localeCompare(keyA))
    .slice(0, limitMonths)
    .map(([key, data]) => ({
      key,
      monthName: `Tháng ${data.month}, ${data.year}`,
      year: data.year,
      month: data.month,
      totalReviews: data.total,
      activeDays: data.activeDays,
      maxDayCount: data.max,
    }));
}
