"use client";

import React, { useMemo } from "react";
import parse, {
  attributesToProps,
  DOMNode,
  domToReact,
  Element,
  HTMLReactParserOptions,
} from "html-react-parser";
import DOMPurify from "dompurify";
import { cn } from "@/lib/utils";
import {
  EvidenceRef,
  getEvidenceColor,
  pickEvidenceForSentence,
} from "../constants/evidence-colors";
import ToeicMultiEvidencePill from "./ToeicMultiEvidencePill";

interface ToeicHtmlStimulusProps {
  htmlContent: string;
  evidenceMap?: Record<string, EvidenceRef[]>;
  focusedEvidenceQNum?: number | null;
  onSelectQuestion?: (questionNumber: number) => void;
  sentenceIdPrefix?: string;
  className?: string;
}

export default function ToeicHtmlStimulus({
  htmlContent,
  evidenceMap = {},
  focusedEvidenceQNum = null,
  onSelectQuestion,
  sentenceIdPrefix = "sentence-",
  className,
}: ToeicHtmlStimulusProps) {
  const sanitizedHtml = useMemo(() => {
    const cleaned = htmlContent.replace(/\\n/g, " ");
    if (typeof window === "undefined") return cleaned;
    return DOMPurify.sanitize(cleaned, {
      ADD_ATTR: ["data-ev"],
    });
  }, [htmlContent]);

  const parsedContent = useMemo(() => {
    const options: HTMLReactParserOptions = {
      replace: (domNode) => {
        if (!(domNode instanceof Element)) return;
        const evId = domNode.attribs?.["data-ev"];
        if (!evId) return;

        const evInfo = pickEvidenceForSentence(
          evidenceMap[evId],
          focusedEvidenceQNum
        );
        const evColor = evInfo
          ? getEvidenceColor(evInfo.primary.colorIndex)
          : null;

        const reactProps = attributesToProps(domNode.attribs) as Record<
          string,
          unknown
        >;
        const existingClass =
          typeof reactProps.className === "string" ? reactProps.className : "";

        const nextProps: Record<string, unknown> = {
          ...reactProps,
          id: `${sentenceIdPrefix}${evId}`,
          className: cn(
            existingClass,
            evInfo &&
              "rounded px-1 py-0.5 box-decoration-clone transition-colors cursor-pointer",
            evInfo &&
              (evInfo.isFocused
                ? evColor?.highlightActive
                : evColor?.highlight)
          ),
        };

        if (evInfo) {
          nextProps.title = `Dẫn chứng câu ${evInfo.allRefs
            .map((r) => r.questionNumber)
            .join(", ")}`;
          nextProps.onClick = (e: React.MouseEvent) => {
            e.stopPropagation();
            onSelectQuestion?.(evInfo.primary.questionNumber);
          };
        }

        const evidencePill =
          evInfo && evInfo.allRefs.length > 0 ? (
            <ToeicMultiEvidencePill
              key="ev-pill"
              refs={evInfo.allRefs}
              focusedEvidenceQNum={focusedEvidenceQNum}
              onSelectQuestion={onSelectQuestion}
            />
          ) : null;

        return React.createElement(
          domNode.name,
          nextProps,
          evidencePill,
          domToReact(domNode.children as DOMNode[], options)
        );
      },
    };

    return parse(sanitizedHtml, options);
  }, [
    sanitizedHtml,
    evidenceMap,
    focusedEvidenceQNum,
    onSelectQuestion,
    sentenceIdPrefix,
  ]);

  return (
    <div
      className={cn(
        "toeic-html-doc text-[14.5px] sm:text-[15.5px] leading-relaxed text-foreground/90",
        "[&_.text-xs]:text-[0.87em] [&_.text-sm]:text-[1em] [&_.text-base]:text-[1.1em] [&_.text-lg]:text-[1.22em]",
        "[&_table]:w-full [&_table]:border-collapse [&_table]:my-2 [&_table]:text-[13px] sm:[&_table]:text-[15px]",
        "[&_th]:border [&_th]:border-border/80 [&_th]:bg-muted/50 [&_th]:px-3 [&_th]:py-1.5 [&_th]:text-left [&_th]:font-semibold",
        "[&_td]:border [&_td]:border-border/80 [&_td]:px-3 [&_td]:py-1.5 [&_td]:align-top",
        "[&_p]:mb-3 [&_p:last-child]:mb-0",
        "[&_ul]:list-disc [&_ul]:pl-5 [&_ul]:my-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:my-2",
        "[&_hr]:border-border/70 [&_hr]:my-3",
        className
      )}
    >
      {parsedContent}
    </div>
  );
}

