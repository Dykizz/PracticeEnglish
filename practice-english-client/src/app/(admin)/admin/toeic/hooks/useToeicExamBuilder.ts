"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { toeicService } from "@/services/toeic-service";
import {
  ToeicExamSource,
  ToeicPartNumber,
  ToeicSectionType,
  UpsertToeicExamRequest,
  UpsertToeicGroupDto,
} from "@/types/toeic-dto";
import {
  createDefaultGroup,
  DEFAULT_TOEIC_DURATION_MINUTES,
  getPartMeta,
  normalizeToeicSource,
  renumberExamGroups,
  slugifyTitle,
  ToeicBuilderTab,
  validateToeicExamBeforeSubmit,
} from "../components/builder/toeic-builder-utils";
import { useToeicPendingMedia } from "./useToeicPendingMedia";

/**
 * Quản lý toàn bộ state và luồng tạo/cập nhật đề thi TOEIC trong Admin Builder
 * (thông tin chung, CRUD nhóm câu hỏi Part 1-7, import JSON, validate và submit).
 */
export function useToeicExamBuilder({
  examId,
  initialData,
}: {
  examId?: string;
  initialData: UpsertToeicExamRequest;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const isEdit = Boolean(examId);

  const [activeTab, setActiveTab] = useState<ToeicBuilderTab>(
    ToeicBuilderTab.Builder
  );
  const [title, setTitle] = useState(initialData.title);
  const [slug, setSlug] = useState(initialData.slug);
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [source, setSource] = useState<ToeicExamSource>(initialData.source);
  const [year, setYear] = useState(String(initialData.year));
  const [durationMinutes, setDurationMinutes] = useState(
    String(initialData.durationMinutes)
  );
  const [description, setDescription] = useState(initialData.description);
  const [isPublished, setIsPublished] = useState(initialData.isPublished);
  const [groups, setGroups] = useState<UpsertToeicGroupDto[]>(initialData.groups);
  const [submitStatus, setSubmitStatus] = useState<string | null>(null);

  const {
    pendingFiles,
    hasUnsavedUploadedMedia,
    markUploadedMediaSaved,
    handleBulkMediaUpload,
    handleRegisterPendingFile,
    handleRemovePendingFile,
    uploadAndResolveGroups,
  } = useToeicPendingMedia({ groups, setGroups });

  const [activePart, setActivePart] = useState<ToeicPartNumber>(
    ToeicPartNumber.Part1
  );
  const [selectedGroupCode, setSelectedGroupCode] = useState<string | null>(
    () =>
      initialData.groups.find((g) => g.partNumber === ToeicPartNumber.Part1)
        ?.groupCode ?? null
  );

  const partGroups = useMemo(
    () =>
      groups
        .filter((g) => g.partNumber === activePart)
        .sort((a, b) => a.orderIndex - b.orderIndex),
    [groups, activePart]
  );

  const activeGroup = useMemo(
    () =>
      partGroups.find((g) => g.groupCode === selectedGroupCode) ??
      partGroups[0] ??
      null,
    [partGroups, selectedGroupCode]
  );

  const sectionCounts = useMemo(() => {
    let listening = 0;
    let reading = 0;
    const perPart: Record<number, number> = {
      [ToeicPartNumber.Part1]: 0,
      [ToeicPartNumber.Part2]: 0,
      [ToeicPartNumber.Part3]: 0,
      [ToeicPartNumber.Part4]: 0,
      [ToeicPartNumber.Part5]: 0,
      [ToeicPartNumber.Part6]: 0,
      [ToeicPartNumber.Part7]: 0,
    };

    groups.forEach((g) => {
      const count = g.questions.length;
      perPart[g.partNumber] = (perPart[g.partNumber] ?? 0) + count;
      if (getPartMeta(g.partNumber).section === ToeicSectionType.Listening) {
        listening += count;
      } else {
        reading += count;
      }
    });

    return { listening, reading, total: listening + reading, perPart };
  }, [groups]);

  const saveMutation = useMutation({
    mutationFn: (payload: UpsertToeicExamRequest) =>
      examId
        ? toeicService.updateExam(examId, payload)
        : toeicService.createExam(payload),
    onSuccess: (saved) => {
      markUploadedMediaSaved();
      toast.success(
        isEdit
          ? `Đã cập nhật đề thi "${saved.title}".`
          : `Đã tạo đề thi "${saved.title}".`
      );
      queryClient.invalidateQueries({ queryKey: ["admin-toeic-exams"] });
      queryClient.invalidateQueries({ queryKey: ["admin-toeic-exam-detail", saved.id] });
      router.push("/admin/toeic");
    },
  });

  const isSaving = saveMutation.isPending || Boolean(submitStatus);

  useEffect(() => {
    const hasPendingMedia = Object.keys(pendingFiles).length > 0;
    if (!isSaving && !hasUnsavedUploadedMedia && !hasPendingMedia) return;

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isSaving, hasUnsavedUploadedMedia, pendingFiles]);

  const handleTitleChange = useCallback(
    (val: string) => {
      setTitle(val);
      if (!slugTouched) {
        setSlug(slugifyTitle(val));
      }
    },
    [slugTouched]
  );

  const handleSlugChange = useCallback((val: string) => {
    setSlugTouched(true);
    setSlug(val);
  }, []);

  const handleSelectPart = useCallback(
    (part: ToeicPartNumber) => {
      setActivePart(part);
      const first = groups.find((g) => g.partNumber === part);
      setSelectedGroupCode(first?.groupCode ?? null);
    },
    [groups]
  );

  const handleAddGroup = useCallback(() => {
    const meta = getPartMeta(activePart);
    const currentCount = sectionCounts.perPart[activePart] ?? 0;
    if (currentCount >= meta.targetQuestions) {
      toast.warning(
        `Part ${activePart} đã đủ ${meta.targetQuestions}/${meta.targetQuestions} câu theo quy định.`
      );
      return;
    }
    const created = createDefaultGroup(activePart, groups);
    setGroups((prev) => renumberExamGroups([...prev, created]));
    setSelectedGroupCode(created.groupCode);
  }, [activePart, groups, sectionCounts.perPart]);

  const handleUpdateGroup = useCallback(
    (updated: UpsertToeicGroupDto, shouldRenumber = false) => {
      setGroups((prev) => {
        const next = prev.map((g) =>
          g.groupCode === updated.groupCode ? updated : g
        );
        return shouldRenumber ? renumberExamGroups(next) : next;
      });
    },
    []
  );

  const handleDeleteGroup = useCallback(
    (groupCode: string) => {
      setGroups((prev) =>
        renumberExamGroups(prev.filter((g) => g.groupCode !== groupCode))
      );
      setSelectedGroupCode((prevSelected) =>
        prevSelected === groupCode ? null : prevSelected
      );
    },
    []
  );

  const applyImportedExam = useCallback(
    (
      importedGroups: UpsertToeicGroupDto[],
      parsed: Record<string, unknown> | null
    ) => {
      const normalizedGroups = renumberExamGroups(importedGroups);
      setGroups(normalizedGroups);

      if (parsed) {
        if (typeof parsed.title === "string" && parsed.title.trim()) {
          setTitle(parsed.title.trim());
          if (!parsed.slug && !slugTouched) {
            setSlug(slugifyTitle(parsed.title.trim()));
          }
        }
        if (typeof parsed.slug === "string" && parsed.slug.trim()) {
          setSlug(parsed.slug.trim());
          setSlugTouched(true);
        }
        const normalizedSource = normalizeToeicSource(parsed.source);
        if (normalizedSource) setSource(normalizedSource);
        if (typeof parsed.year === "number" && !Number.isNaN(parsed.year)) {
          setYear(String(parsed.year));
        }
        if (
          typeof parsed.durationMinutes === "number" &&
          !Number.isNaN(parsed.durationMinutes)
        ) {
          setDurationMinutes(String(parsed.durationMinutes));
        }
        if (typeof parsed.description === "string") {
          setDescription(parsed.description);
        }
        if (typeof parsed.isPublished === "boolean") {
          setIsPublished(parsed.isPublished);
        }
      }

      const firstInActivePart = normalizedGroups.find(
        (g) => g.partNumber === activePart
      );
      if (firstInActivePart) {
        setSelectedGroupCode(firstInActivePart.groupCode);
      } else if (normalizedGroups[0]) {
        setActivePart(normalizedGroups[0].partNumber);
        setSelectedGroupCode(normalizedGroups[0].groupCode);
      }

      setActiveTab(ToeicBuilderTab.Builder);
      toast.success(
        `Đã nạp thông tin đề thi và ${normalizedGroups.length} nhóm câu hỏi vào trình soạn thảo.`
      );
    },
    [activePart, slugTouched]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateToeicExamBeforeSubmit({
      title,
      slug,
      year: Number(year),
      durationMinutes: Number(durationMinutes),
      isPublished,
      groups,
    });
    if (!validation.ok) {
      const { error } = validation;
      toast.error(error.message);
      setActiveTab(error.tab);
      if (error.partNumber) {
        setActivePart(error.partNumber);
      }
      if (error.groupCode) {
        setSelectedGroupCode(error.groupCode);
      }
      return;
    }

    try {
      const resolvedGroups = await uploadAndResolveGroups({
        slug,
        onStatus: setSubmitStatus,
      });

      setSubmitStatus("Đang lưu bài thi...");

      await saveMutation.mutateAsync({
        title: title.trim(),
        slug: slug.trim().toLowerCase(),
        description: description.trim(),
        source,
        year: Number(year),
        durationMinutes: Number(durationMinutes),
        audioUrl: null,
        isPublished,
        groups: resolvedGroups,
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Không thể lưu đề thi TOEIC.";
      toast.error(message);
    } finally {
      setSubmitStatus(null);
    }
  };

  return {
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
    parsedDurationMinutes:
      Number(durationMinutes) || DEFAULT_TOEIC_DURATION_MINUTES,
    description,
    setDescription,
    isPublished,
    setIsPublished,
    groups,
    partGroups,
    activePart,
    activeGroup,
    selectedGroupCode,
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
  };
}
