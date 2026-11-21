"use client";

import { memo } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Headphones,
  HelpCircle,
  Loader2,
  Plus,
  Save,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import {
  TOEIC_SOURCE_LABELS,
  ToeicExamSource,
  ToeicPartNumber,
  ToeicSectionType,
} from "@/types/toeic";
import { UpsertToeicExamRequest, UpsertToeicGroupDto } from "@/types/toeic-dto";
import { useToeicExamBuilder } from "../../hooks/useToeicExamBuilder";
import { ExamJsonTab } from "./ExamJsonTab";
import { ToeicExamPreviewPane } from "./ToeicExamPreviewPane";
import { ToeicGroupEditor } from "./ToeicGroupEditor";
import {
  getGroupMissingMaterials,
  getPartMeta,
  MAX_TOEIC_YEAR,
  MIN_TOEIC_YEAR,
  TOEIC_PARTS_META,
  TOEIC_SECTION_TOTALS,
  TOEIC_SOURCE_OPTIONS,
  ToeicBuilderTab,
  ToeicPartMeta,
} from "./toeic-builder-utils";

interface ToeicExamBuilderFormProps {
  examId?: string;
  initialData: UpsertToeicExamRequest;
  isStructureLocked?: boolean;
}

export function ToeicExamBuilderForm({
  examId,
  initialData,
  isStructureLocked = false,
}: ToeicExamBuilderFormProps) {
  const {
    isEdit,
    isSaving,
    submitStatus,
    activeTab,
    setActiveTab,
    title,
    handleTitleChange,
    slug,
    handleSlugChange,
    source,
    setSource,
    year,
    setYear,
    durationMinutes,
    setDurationMinutes,
    parsedDurationMinutes,
    description,
    setDescription,
    isPublished,
    setIsPublished,
    groups,
    partGroups,
    activePart,
    activeGroup,
    setSelectedGroupCode,
    sectionCounts,
    pendingFiles,
    handleSelectPart,
    handleAddGroup,
    handleUpdateGroup,
    handleDeleteGroup,
    applyImportedExam,
    handleBulkMediaUpload,
    handleRegisterPendingFile,
    handleRemovePendingFile,
    handleSubmit,
  } = useToeicExamBuilder({ examId, initialData });

  const activePartMeta = getPartMeta(activePart);
  const activeGroupIndex = activeGroup
    ? partGroups.findIndex((g) => g.groupCode === activeGroup.groupCode)
    : -1;
  const prevGroup = activeGroupIndex > 0 ? partGroups[activeGroupIndex - 1] : null;
  const nextGroup =
    activeGroupIndex >= 0 && activeGroupIndex < partGroups.length - 1
      ? partGroups[activeGroupIndex + 1]
      : null;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <ExamOverviewBar
        listeningCount={sectionCounts.listening}
        readingCount={sectionCounts.reading}
        totalCount={sectionCounts.total}
        groupCount={groups.length}
        isPublished={isPublished}
        onPublishedChange={setIsPublished}
        isEdit={isEdit}
        isSaving={isSaving}
        submitStatus={submitStatus}
      />

      {isStructureLocked && (
        <div className="rounded-2xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs sm:text-sm text-amber-800 dark:text-amber-200">
          Đề thi đã có lượt làm bài hoặc phiên đang thi — cấu trúc câu hỏi (thêm/xóa nhóm, thêm/xóa câu, đổi số thứ tự) được khóa để bảo toàn lịch sử. Bạn vẫn có thể sửa nội dung, đáp án, giải thích, từ vựng và media.
        </div>
      )}

      <Tabs
        value={activeTab}
        onValueChange={(val) => setActiveTab(val as ToeicBuilderTab)}
        className="space-y-4"
      >
        <TabsList className="rounded-xl bg-muted/60 p-1">
          <TabsTrigger value={ToeicBuilderTab.General} className="rounded-lg px-4">
            Thông tin chung
          </TabsTrigger>
          <TabsTrigger value={ToeicBuilderTab.Builder} className="rounded-lg px-4">
            Soạn câu hỏi
          </TabsTrigger>
          <TabsTrigger value={ToeicBuilderTab.Json} className="rounded-lg px-4">
            Nhập / Xuất JSON
          </TabsTrigger>
          <TabsTrigger value={ToeicBuilderTab.Preview} className="rounded-lg px-4">
            Xem trước
          </TabsTrigger>
        </TabsList>

        <TabsContent value={ToeicBuilderTab.General}>
          <ExamGeneralInfoTab
            title={title}
            onTitleChange={handleTitleChange}
            slug={slug}
            onSlugChange={handleSlugChange}
            source={source}
            onSourceChange={setSource}
            year={year}
            onYearChange={setYear}
            durationMinutes={durationMinutes}
            onDurationChange={setDurationMinutes}
            description={description}
            onDescriptionChange={setDescription}
          />
        </TabsContent>

        <TabsContent value={ToeicBuilderTab.Builder} className="space-y-4">
          <PartNavigationStrip
            activePart={activePart}
            perPartCounts={sectionCounts.perPart}
            onSelectPart={handleSelectPart}
          />

          <div className="grid grid-cols-1 lg:grid-cols-[270px_1fr] gap-4 items-start">
            <PartGroupSidebar
              activePart={activePart}
              activePartMeta={activePartMeta}
              partGroups={partGroups}
              allGroupsCount={groups.length}
              partQuestionCount={sectionCounts.perPart[activePart] ?? 0}
              activeGroupCode={activeGroup?.groupCode ?? null}
              isStructureLocked={isStructureLocked}
              onAddGroup={handleAddGroup}
              onSelectGroup={setSelectedGroupCode}
              onBulkMediaUpload={handleBulkMediaUpload}
            />

            <div className="rounded-3xl border border-border/70 bg-card p-5 sm:p-6 shadow-xs min-h-[360px]">
              {activeGroup ? (
                <div className="space-y-4">
                  {partGroups.length > 1 && (
                    <div className="flex items-center justify-between gap-2 pb-3 border-b border-border/60">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={!prevGroup}
                        onClick={() =>
                          prevGroup && setSelectedGroupCode(prevGroup.groupCode)
                        }
                        className="h-8 rounded-xl text-xs gap-1 cursor-pointer"
                      >
                        <ArrowLeft className="size-3.5" />
                        <span>Nhóm trước</span>
                      </Button>
                      <span className="text-xs font-medium text-muted-foreground">
                        Nhóm {activeGroupIndex + 1} / {partGroups.length}
                      </span>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={!nextGroup}
                        onClick={() =>
                          nextGroup && setSelectedGroupCode(nextGroup.groupCode)
                        }
                        className="h-8 rounded-xl text-xs gap-1 cursor-pointer"
                      >
                        <span>Nhóm tiếp</span>
                        <ArrowRight className="size-3.5" />
                      </Button>
                    </div>
                  )}

                  <ToeicGroupEditor
                    group={activeGroup}
                    partQuestionCount={sectionCounts.perPart[activePart] ?? 0}
                    examDurationMinutes={parsedDurationMinutes}
                    pendingFiles={pendingFiles}
                    isStructureLocked={isStructureLocked}
                    onRegisterPendingFile={handleRegisterPendingFile}
                    onRemovePendingFile={handleRemovePendingFile}
                    onChange={handleUpdateGroup}
                    onDeleteGroup={() => handleDeleteGroup(activeGroup.groupCode)}
                  />
                </div>
              ) : (
                <div className="h-full min-h-[280px] flex flex-col items-center justify-center text-center space-y-3">
                  <p className="text-sm font-semibold text-foreground">
                    {activePartMeta.label}
                  </p>
                  <p className="text-xs text-muted-foreground max-w-md">
                    Nhấn nút bên dưới để tạo nhóm câu hỏi mới đúng chuẩn{" "}
                    {activePartMeta.defaultQuestionsPerGroup} câu/nhóm cho Part{" "}
                    {activePart}.
                  </p>
                  <Button
                    type="button"
                    disabled={isStructureLocked}
                    onClick={handleAddGroup}
                    className="rounded-xl gap-1.5 cursor-pointer"
                  >
                    <Plus className="size-4" />
                    <span>Thêm nhóm đầu tiên</span>
                  </Button>
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value={ToeicBuilderTab.Json}>
          <ExamJsonTab
            slug={slug}
            groups={groups}
            onApplyImport={applyImportedExam}
          />
        </TabsContent>

        <TabsContent value={ToeicBuilderTab.Preview}>
          {activeTab === ToeicBuilderTab.Preview && (
            <ToeicExamPreviewPane
              title={title}
              durationMinutes={parsedDurationMinutes}
              groups={groups}
            />
          )}
        </TabsContent>
      </Tabs>
    </form>
  );
}

// Các subcomponent nội bộ của form tạo/sửa đề thi

function ExamOverviewBar({
  listeningCount,
  readingCount,
  totalCount,
  groupCount,
  isPublished,
  onPublishedChange,
  isEdit,
  isSaving,
  submitStatus,
}: {
  listeningCount: number;
  readingCount: number;
  totalCount: number;
  groupCount: number;
  isPublished: boolean;
  onPublishedChange: (value: boolean) => void;
  isEdit: boolean;
  isSaving: boolean;
  submitStatus: string | null;
}) {
  return (
    <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-xs flex flex-wrap items-center justify-between gap-4">
      <div className="flex flex-wrap items-center gap-6">
        <div className="flex items-center gap-2.5">
          <div className="size-9 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Headphones className="size-4" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Listening (Part 1-4)</p>
            <p className="text-sm font-bold text-foreground tabular-nums">
              {listeningCount} / {TOEIC_SECTION_TOTALS.listening} câu
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="size-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <BookOpen className="size-4" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Reading (Part 5-7)</p>
            <p className="text-sm font-bold text-foreground tabular-nums">
              {readingCount} / {TOEIC_SECTION_TOTALS.reading} câu
            </p>
          </div>
        </div>

        <div className="hidden sm:block h-8 w-px bg-border/70" />

        <div>
          <p className="text-xs text-muted-foreground">Tổng đề</p>
          <p className="text-sm font-bold text-primary tabular-nums">
            {totalCount} / {TOEIC_SECTION_TOTALS.total} câu • {groupCount} nhóm
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 w-full sm:w-auto">
        <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
          <span>Xuất bản ngay</span>
          <Switch checked={isPublished} onCheckedChange={onPublishedChange} />
        </div>

        <Button
          type="submit"
          disabled={isSaving}
          className="rounded-xl font-bold gap-2 cursor-pointer"
        >
          {isSaving ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Save className="size-4" />
          )}
          <span>
            {submitStatus
              ? submitStatus
              : isEdit
                ? "Lưu thay đổi"
                : "Lưu bài thi"}
          </span>
        </Button>
      </div>
    </div>
  );
}

function ExamGeneralInfoTab({
  title,
  onTitleChange,
  slug,
  onSlugChange,
  source,
  onSourceChange,
  year,
  onYearChange,
  durationMinutes,
  onDurationChange,
  description,
  onDescriptionChange,
}: {
  title: string;
  onTitleChange: (val: string) => void;
  slug: string;
  onSlugChange: (val: string) => void;
  source: ToeicExamSource;
  onSourceChange: (val: ToeicExamSource) => void;
  year: string;
  onYearChange: (val: string) => void;
  durationMinutes: string;
  onDurationChange: (val: string) => void;
  description: string;
  onDescriptionChange: (val: string) => void;
}) {
  return (
    <div className="rounded-3xl border border-border/70 bg-card p-6 space-y-5 shadow-xs">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="lr-title" className="text-sm font-medium">
            Tiêu đề đề thi
          </label>
          <Input
            id="lr-title"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="VD: ETS TOEIC 2024 - Test 01"
            className="rounded-xl"
            required
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="lr-slug" className="text-sm font-medium">
            Slug đường dẫn
          </label>
          <Input
            id="lr-slug"
            value={slug}
            onChange={(e) => onSlugChange(e.target.value)}
            placeholder="ets-toeic-2024-test-1"
            className="rounded-xl font-mono text-sm"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="space-y-1.5">
          <label className="text-sm font-medium">Nguồn đề</label>
          <Select
            value={source}
            onValueChange={(val) => val && onSourceChange(val as ToeicExamSource)}
          >
            <SelectTrigger className="rounded-xl">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              {TOEIC_SOURCE_OPTIONS.map((opt) => (
                <SelectItem key={opt} value={opt}>
                  {TOEIC_SOURCE_LABELS[opt]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="lr-year" className="text-sm font-medium">
            Năm phát hành
          </label>
          <Input
            id="lr-year"
            type="number"
            min={MIN_TOEIC_YEAR}
            max={MAX_TOEIC_YEAR}
            value={year}
            onChange={(e) => onYearChange(e.target.value)}
            className="rounded-xl"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="lr-duration" className="text-sm font-medium">
            Thời lượng (phút)
          </label>
          <Input
            id="lr-duration"
            type="number"
            min={1}
            max={300}
            value={durationMinutes}
            onChange={(e) => onDurationChange(e.target.value)}
            className="rounded-xl"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="lr-desc" className="text-sm font-medium">
          Mô tả đề thi
        </label>
        <Textarea
          id="lr-desc"
          rows={3}
          value={description}
          onChange={(e) => onDescriptionChange(e.target.value)}
          placeholder="Mô tả nội dung đề thi và đối tượng mục tiêu..."
          className="rounded-xl resize-none"
        />
      </div>
    </div>
  );
}

const PartNavigationStrip = memo(function PartNavigationStrip({
  activePart,
  perPartCounts,
  onSelectPart,
}: {
  activePart: ToeicPartNumber;
  perPartCounts: Record<number, number>;
  onSelectPart: (part: ToeicPartNumber) => void;
}) {
  return (
    <div className="rounded-2xl border border-border/70 bg-card p-3 shadow-xs space-y-2.5">
      <div className="flex flex-wrap items-center gap-1.5">
        {TOEIC_PARTS_META.map((meta) => {
          const count = perPartCounts[meta.partNumber] ?? 0;
          const isSelected = activePart === meta.partNumber;
          const isListening = meta.section === ToeicSectionType.Listening;

          return (
            <button
              key={meta.partNumber}
              type="button"
              onClick={() => onSelectPart(meta.partNumber)}
              className={cn(
                "px-3 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer flex items-center gap-2",
                isSelected
                  ? isListening
                    ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                    : "bg-emerald-600 text-white border-emerald-600 shadow-xs"
                  : "bg-background text-foreground border-border/70 hover:border-primary/40"
              )}
            >
              <span>Part {meta.partNumber}</span>
              <span
                className={cn(
                  "text-[11px] tabular-nums",
                  isSelected ? "text-white/90" : "text-muted-foreground"
                )}
              >
                ({count}/{meta.targetQuestions})
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
});

const PartGroupSidebar = memo(function PartGroupSidebar({
  activePart,
  activePartMeta,
  partGroups,
  allGroupsCount,
  partQuestionCount,
  activeGroupCode,
  isStructureLocked,
  onAddGroup,
  onSelectGroup,
  onBulkMediaUpload,
}: {
  activePart: ToeicPartNumber;
  activePartMeta: ToeicPartMeta;
  partGroups: UpsertToeicGroupDto[];
  allGroupsCount: number;
  partQuestionCount: number;
  activeGroupCode: string | null;
  isStructureLocked: boolean;
  onAddGroup: () => void;
  onSelectGroup: (groupCode: string) => void;
  onBulkMediaUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  const isPartFull = partQuestionCount >= activePartMeta.targetQuestions;
  const missingCount = partGroups.filter(
    (g) => getGroupMissingMaterials(g).length > 0
  ).length;

  return (
    <div className="rounded-2xl border border-border/70 bg-card p-3.5 space-y-3 shadow-xs">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Part {activePart} ({partGroups.length} nhóm)
        </span>
        <Button
          type="button"
          size="sm"
          onClick={onAddGroup}
          disabled={isPartFull || isStructureLocked}
          title={
            isStructureLocked
              ? "Đề đã có người làm, không thể thêm nhóm câu hỏi"
              : isPartFull
                ? `Part ${activePart} đã đủ ${activePartMeta.targetQuestions} câu`
                : undefined
          }
          className="h-8 rounded-xl text-xs gap-1 cursor-pointer"
        >
          <Plus className="size-3.5" />
          <span>Thêm nhóm</span>
        </Button>
      </div>

      {allGroupsCount > 0 && (
        <div className="flex items-center gap-1.5">
          <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 h-8 rounded-xl border border-dashed border-primary/40 bg-primary/5 hover:bg-primary/10 text-primary text-xs font-medium cursor-pointer transition-colors">
            <Upload className="size-3.5" />
            <span>Gắn nhanh Media</span>
            <input
              type="file"
              multiple
              accept="audio/*,image/*"
              onChange={onBulkMediaUpload}
              className="sr-only"
            />
          </label>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger
                render={
                  <button
                    type="button"
                    className="size-8 rounded-xl border border-border/70 bg-background hover:bg-muted text-muted-foreground hover:text-foreground inline-flex items-center justify-center shrink-0 transition-colors cursor-help"
                    aria-label="Quy tắc đặt tên tệp"
                  />
                }
              >
                <HelpCircle className="size-3.5" />
              </TooltipTrigger>
              <TooltipContent side="right" className="max-w-xs p-2.5">
                <div className="flex flex-col gap-1 text-xs leading-snug text-left">
                  <span className="font-semibold">Đặt tên tệp theo số câu:</span>
                  <span>
                    • 1 câu: <code className="font-mono">1.jpg</code>,{" "}
                    <code className="font-mono">7.mp3</code>
                  </span>
                  <span>
                    • Nhóm câu: <code className="font-mono">32-34.mp3</code>,{" "}
                    <code className="font-mono">62-64.jpg</code>
                  </span>
                </div>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      )}

      {partGroups.length === 0 ? (
        <div className="py-8 text-center space-y-2">
          <p className="text-xs text-muted-foreground">
            Chưa có nhóm câu hỏi nào trong {activePartMeta.label}.
          </p>
        </div>
      ) : (
        <>
          {missingCount > 0 && (
            <p className="text-[11px] font-medium text-amber-600 dark:text-amber-400 px-1">
              Còn {missingCount}/{partGroups.length} nhóm thiếu tài liệu bắt buộc
            </p>
          )}
          <div className="space-y-1.5 max-h-[540px] overflow-y-auto pr-1">
            {partGroups.map((g, idx) => {
              const firstQ = g.questions[0]?.questionNumber;
              const lastQ = g.questions[g.questions.length - 1]?.questionNumber;
              const rangeText =
                g.questions.length === 1
                  ? `Câu ${firstQ ?? idx + 1}`
                  : `Câu ${firstQ ?? "?"}-${lastQ ?? "?"}`;
              const isSelected = activeGroupCode === g.groupCode;
              const missing = getGroupMissingMaterials(g);

              return (
                <button
                  key={g.groupCode}
                  type="button"
                  onClick={() => onSelectGroup(g.groupCode)}
                  title={missing.length > 0 ? missing.join(" • ") : undefined}
                  className={cn(
                    "w-full text-left px-3 py-2.5 rounded-xl border text-xs transition-colors cursor-pointer flex items-center justify-between gap-2",
                    isSelected
                      ? "bg-primary/10 border-primary/40 text-primary font-bold"
                      : "bg-background border-border/60 text-foreground hover:bg-muted/50"
                  )}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      {missing.length > 0 && (
                        <span
                          className="size-2 rounded-full bg-amber-500 shrink-0"
                          aria-label={missing.join(", ")}
                        />
                      )}
                      <span className="truncate">
                        Nhóm {idx + 1} • {rangeText}
                      </span>
                    </div>
                    {missing.length > 0 && (
                      <p className="text-[11px] font-normal text-amber-600 dark:text-amber-400 mt-0.5 pl-3.5 truncate">
                        {missing.join(" · ")}
                      </p>
                    )}
                  </div>
                  <span className="text-[11px] text-muted-foreground shrink-0">
                    {g.questions.length} câu
                  </span>
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
});
