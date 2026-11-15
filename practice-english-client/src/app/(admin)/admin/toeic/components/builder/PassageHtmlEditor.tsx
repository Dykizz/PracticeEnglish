"use client";

import { memo, useMemo, useRef } from "react";
import CodeMirror, { ReactCodeMirrorRef } from "@uiw/react-codemirror";
import { html } from "@codemirror/lang-html";
import DOMPurify from "dompurify";
import parse from "html-react-parser";
import { useTheme } from "next-themes";
import { Highlighter } from "lucide-react";
import { toast } from "sonner";

const SAMPLE_PASSAGE_HTML = `<div class="space-y-3 text-sm leading-relaxed">
  <div class="border-b pb-2 text-xs text-muted-foreground">
    <div><strong>From:</strong> HR Department &lt;hr@company.com&gt;</div>
    <div><strong>To:</strong> All Staff</div>
    <div><strong>Subject:</strong> Annual Training Schedule</div>
  </div>
  <p>Dear Team,</p>
  <p>Please be advised that our annual compliance workshop will take place on <strong>Friday, May 16</strong> in Conference Room B.</p>
</div>`;

const PREVIEW_PROSE_CLASS =
  "prose prose-sm dark:prose-invert max-w-none text-foreground [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:border-border [&_td]:px-2.5 [&_td]:py-1.5 [&_th]:border [&_th]:border-border [&_th]:bg-muted/50 [&_th]:px-2.5 [&_th]:py-1.5 [&_[data-ev]]:bg-amber-500/20 [&_[data-ev]]:border-b-2 [&_[data-ev]]:border-amber-500 [&_[data-ev]]:px-0.5 [&_[data-ev]]:rounded-xs";

function getNodePath(root: Node, target: Node): number[] {
  const path: number[] = [];
  let current: Node | null = target;
  while (current && current !== root) {
    const parent: Node | null = current.parentNode;
    if (!parent) break;
    const index = Array.prototype.indexOf.call(parent.childNodes, current);
    path.unshift(index);
    current = parent;
  }
  return path;
}

function resolveNodePath(root: Node, path: number[]): Node | null {
  let current: Node | null = root;
  for (const index of path) {
    if (!current || index < 0 || index >= current.childNodes.length) {
      return null;
    }
    current = current.childNodes[index];
  }
  return current;
}

interface PassageHtmlEditorProps {
  htmlEn: string;
  htmlVi: string;
  onChangeEn: (value: string) => void;
  onChangeVi: (value: string) => void;
}

export const PassageHtmlEditor = memo(function PassageHtmlEditor({
  htmlEn,
  htmlVi,
  onChangeEn,
  onChangeVi,
}: PassageHtmlEditorProps) {
  const { resolvedTheme } = useTheme();
  const enEditorRef = useRef<ReactCodeMirrorRef>(null);
  const previewEnRef = useRef<HTMLDivElement>(null);
  const htmlExtensions = useMemo(() => [html()], []);
  const editorTheme = resolvedTheme === "dark" ? "dark" : "light";

  const nextEvidenceId = () => {
    let counter = 1;
    while (htmlEn.includes(`data-ev="ev-${counter}"`)) {
      counter++;
    }
    return `ev-${counter}`;
  };

  const handleWrapSelectionEvidence = () => {
    const selection = typeof window !== "undefined" ? window.getSelection() : null;
    const previewEl = previewEnRef.current;

    if (
      previewEl &&
      selection &&
      selection.rangeCount > 0 &&
      !selection.getRangeAt(0).collapsed
    ) {
      const range = selection.getRangeAt(0);
      if (previewEl.contains(range.commonAncestorContainer)) {
        const startPath = getNodePath(previewEl, range.startContainer);
        const endPath = getNodePath(previewEl, range.endContainer);
        const clone = previewEl.cloneNode(true) as HTMLDivElement;
        const cloneStart = resolveNodePath(clone, startPath);
        const cloneEnd = resolveNodePath(clone, endPath);

        if (cloneStart && cloneEnd) {
          const evId = nextEvidenceId();
          const cloneRange = document.createRange();
          cloneRange.setStart(cloneStart, range.startOffset);
          cloneRange.setEnd(cloneEnd, range.endOffset);

          const fragment = cloneRange.extractContents();
          const span = document.createElement("span");
          span.setAttribute("data-ev", evId);
          span.appendChild(fragment);
          cloneRange.insertNode(span);

          onChangeEn(clone.innerHTML);
          selection.removeAllRanges();
          toast.success(`Đã gắn thẻ dẫn chứng ${evId}.`);
          return;
        }
      }
    }

    const view = enEditorRef.current?.view;
    if (view) {
      const { from, to } = view.state.selection.main;
      if (from !== to) {
        const evId = nextEvidenceId();
        const selected = view.state.sliceDoc(from, to);
        const wrapped = `<span data-ev="${evId}">${selected}</span>`;
        onChangeEn(htmlEn.slice(0, from) + wrapped + htmlEn.slice(to));
        toast.success(`Đã gắn thẻ dẫn chứng ${evId}.`);
        return;
      }
    }

    toast.info("Hãy bôi đen đoạn văn bản trên khung Xem trước tiếng Anh hoặc trong ô HTML.");
  };

  const sanitizedEn =
    typeof window !== "undefined"
      ? DOMPurify.sanitize(htmlEn, { ADD_ATTR: ["data-ev"] })
      : htmlEn;
  const sanitizedVi =
    typeof window !== "undefined"
      ? DOMPurify.sanitize(htmlVi, { ADD_ATTR: ["data-ev"] })
      : htmlVi;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-3 items-stretch">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2 min-h-[28px]">
            <label className="text-sm font-medium text-foreground/80">
              Tiếng Anh (HTML hoặc Text)
            </label>
            <div className="flex items-center gap-2">
              {!htmlEn.trim() && (
                <button
                  type="button"
                  onClick={() => onChangeEn(SAMPLE_PASSAGE_HTML)}
                  className="text-xs font-medium text-primary hover:underline cursor-pointer"
                >
                  Chèn mẫu Email
                </button>
              )}
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={handleWrapSelectionEvidence}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300 text-xs font-medium hover:bg-amber-500/20 transition-colors cursor-pointer"
              >
                <Highlighter className="size-3.5" />
                <span>Gắn thẻ dẫn chứng</span>
              </button>
            </div>
          </div>
          <div className="rounded-xl border border-border/80 overflow-hidden bg-card h-[220px]">
            <CodeMirror
              ref={enEditorRef}
              value={htmlEn}
              height="220px"
              theme={editorTheme}
              extensions={htmlExtensions}
              onChange={(val) => onChangeEn(val)}
              placeholder="Nhập mã HTML hoặc đoạn văn tiếng Anh..."
              basicSetup={{
                lineNumbers: true,
                foldGutter: false,
                highlightActiveLine: true,
                autocompletion: true,
              }}
              className="text-sm h-full"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between min-h-[28px]">
            <span className="text-sm font-medium text-foreground/80">
              Xem trước Tiếng Anh (bôi đen để gắn dẫn chứng)
            </span>
          </div>
          <div className="rounded-xl border border-border/80 bg-card p-3.5 h-[220px] overflow-y-auto select-text">
            {htmlEn.trim() ? (
              <div ref={previewEnRef} className={PREVIEW_PROSE_CLASS}>
                {parse(sanitizedEn)}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground italic">
                Chưa có nội dung tiếng Anh để xem trước.
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-3 items-stretch">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-foreground/80">
            Bản dịch tiếng Việt (tùy chọn)
          </label>
          <div className="rounded-xl border border-border/80 overflow-hidden bg-card h-[160px]">
            <CodeMirror
              value={htmlVi}
              height="160px"
              theme={editorTheme}
              extensions={htmlExtensions}
              onChange={(val) => onChangeVi(val)}
              placeholder="Nhập HTML hoặc văn bản dịch tiếng Việt..."
              basicSetup={{
                lineNumbers: true,
                foldGutter: false,
                highlightActiveLine: true,
                autocompletion: true,
              }}
              className="text-sm h-full"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-foreground/80">
            Xem trước Tiếng Việt
          </span>
          <div className="rounded-xl border border-border/80 bg-card p-3.5 h-[160px] overflow-y-auto">
            {htmlVi.trim() ? (
              <div className={PREVIEW_PROSE_CLASS}>{parse(sanitizedVi)}</div>
            ) : (
              <p className="text-sm text-muted-foreground italic">
                Chưa có bản dịch tiếng Việt để xem trước.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});

