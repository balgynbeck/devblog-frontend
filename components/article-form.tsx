"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Loader2, Upload, X, Eye, Edit2, Columns,
  Bold, Italic, Heading1, Heading2, Heading3,
  Code, List, Quote, Minus, Link2,
} from "lucide-react";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { uploadImage } from "@/lib/api";
import { CodeBlock } from "@/components/code-block";
import type { Article, Category } from "@/types";

const articleSchema = z.object({
  title: z.string().min(1, "Заголовок обязателен").max(200),
  slug: z.string().min(1),
  content: z.string().min(10, "Минимум 10 символов"),
  imageUrl: z.string().optional(),
  categoryId: z.string().min(1, "Выберите категорию"),
  published: z.boolean(),
});

type ArticleFormData = z.infer<typeof articleSchema>;

interface ArticleFormProps {
  categories: Category[];
  isLoadingCategories?: boolean;
  article?: Article;
  onSubmit: (data: ArticleFormData) => Promise<void>;
  isSubmitting?: boolean;
}

function slugify(text: string): string {
  const map: Record<string, string> = {
    а:"a",б:"b",в:"v",г:"g",д:"d",е:"e",ё:"yo",ж:"zh",з:"z",и:"i",
    й:"y",к:"k",л:"l",м:"m",н:"n",о:"o",п:"p",р:"r",с:"s",т:"t",
    у:"u",ф:"f",х:"h",ц:"ts",ч:"ch",ш:"sh",щ:"sch",ъ:"",ы:"y",ь:"",
    э:"e",ю:"yu",я:"ya",
  };
  return text.toLowerCase().split("").map(c => map[c] || c).join("")
    .replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-")
    .replace(/-+/g, "-").replace(/^-|-$/g, "");
}

// ── Inline renderer ──────────────────────────────────────────────────────────
function renderInline(text: string): React.ReactNode {
  const parts = text.split(/(\*\*.*?\*\*|\*.*?\*|`[^`]+`|\[.*?\]\(.*?\))/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**"))
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("*") && part.endsWith("*"))
      return <em key={i}>{part.slice(1, -1)}</em>;
    if (part.startsWith("`") && part.endsWith("`"))
      return (
        <code key={i} className="px-1.5 py-0.5 rounded text-sm font-mono"
          style={{ background: "rgba(255,255,255,0.08)", color: "#e06c75" }}>
          {part.slice(1, -1)}
        </code>
      );
    const link = part.match(/^\[(.*?)\]\((.*?)\)$/);
    if (link)
      return <a key={i} href={link[2]} className="text-primary underline">{link[1]}</a>;
    return part;
  });
}

// ── Markdown → React preview ─────────────────────────────────────────────────
function renderMarkdown(content: string): React.ReactNode[] {
  const elements: React.ReactNode[] = [];
  const lines = content.split("\n");
  let i = 0;
  let listItems: React.ReactNode[] = [];
  let olItems:   React.ReactNode[] = [];

  const flushUl = () => {
    if (listItems.length > 0) {
      elements.push(<ul key={`ul-${i}`} className="list-disc ml-6 mb-4 space-y-1">{listItems}</ul>);
      listItems = [];
    }
  };
  const flushOl = () => {
    if (olItems.length > 0) {
      elements.push(<ol key={`ol-${i}`} className="list-decimal ml-6 mb-4 space-y-1">{olItems}</ol>);
      olItems = [];
    }
  };
  const flush = () => { flushUl(); flushOl(); };

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block
    if (line.trimStart().startsWith("```")) {
      flush();
      const lang = line.trimStart().slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trimStart().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      elements.push(
        <CodeBlock key={`code-${i}`} code={codeLines.join("\n")} language={lang || undefined} />
      );
      i++;
      continue;
    }

    // Blockquote
    if (line.startsWith("> ")) {
      flush();
      elements.push(
        <blockquote key={i} className="border-l-4 border-primary/50 pl-4 italic text-muted-foreground my-3">
          {renderInline(line.slice(2))}
        </blockquote>
      );
    }
    // HR
    else if (line.match(/^---+$/)) {
      flush();
      elements.push(<hr key={i} className="my-6 border-border" />);
    }
    // H1
    else if (line.startsWith("# ")) {
      flush();
      elements.push(<h1 key={i} className="text-3xl font-bold mt-8 mb-4 leading-tight">{renderInline(line.slice(2))}</h1>);
    }
    // H2
    else if (line.startsWith("## ")) {
      flush();
      elements.push(<h2 key={i} className="text-2xl font-semibold mt-6 mb-3 leading-tight">{renderInline(line.slice(3))}</h2>);
    }
    // H3
    else if (line.startsWith("### ")) {
      flush();
      elements.push(<h3 key={i} className="text-xl font-semibold mt-5 mb-2 leading-tight">{renderInline(line.slice(4))}</h3>);
    }
    // H4
    else if (line.startsWith("#### ")) {
      flush();
      elements.push(<h4 key={i} className="text-lg font-semibold mt-4 mb-2">{renderInline(line.slice(5))}</h4>);
    }
    // UL
    else if (line.startsWith("- ") || line.startsWith("* ")) {
      flushOl();
      listItems.push(<li key={i}>{renderInline(line.slice(2))}</li>);
    }
    // OL
    else if (/^\d+\.\s/.test(line)) {
      flushUl();
      olItems.push(<li key={i}>{renderInline(line.replace(/^\d+\.\s/, ""))}</li>);
    }
    // Empty
    else if (!line.trim()) {
      flush();
      elements.push(<div key={i} className="mb-2" />);
    }
    // Paragraph
    else {
      flush();
      elements.push(<p key={i} className="mb-4 leading-relaxed">{renderInline(line)}</p>);
    }
    i++;
  }
  flush();
  return elements;
}

// ── Toolbar button ────────────────────────────────────────────────────────────
function ToolbarBtn({
  title, onClick, children, active,
}: {
  title: string; onClick: () => void; children: React.ReactNode; active?: boolean;
}) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className={`h-8 w-8 flex items-center justify-center rounded transition-colors text-sm
        ${active
          ? "bg-primary/20 text-primary"
          : "text-muted-foreground hover:text-foreground hover:bg-muted"
        }`}
    >
      {children}
    </button>
  );
}

type EditorMode = "edit" | "split" | "preview";

export function ArticleForm({
  categories, isLoadingCategories, article, onSubmit, isSubmitting,
}: ArticleFormProps) {
  const { data: session } = useSession();
  const [isUploading, setIsUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(article?.imageUrl || "");
  const [editorMode, setEditorMode] = useState<EditorMode>("edit");
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting: formSubmitting },
  } = useForm<ArticleFormData>({
    resolver: zodResolver(articleSchema),
    defaultValues: {
      title: article?.title || "",
      slug: article?.slug || "",
      content: article?.content || "",
      imageUrl: article?.imageUrl || "",
      categoryId: article?.category?.id || "",
      published: article?.published ?? true,
    },
  });

  const title = watch("title");
  const published = watch("published");
  const categoryId = watch("categoryId");
  const content = watch("content");

  useEffect(() => {
    if (!article && title) setValue("slug", slugify(title));
  }, [title, article, setValue]);

  // ── Textarea ref merge ──────────────────────────────────────────────────────
  const { ref: rhfRef, ...contentRegister } = register("content");
  const setRef = useCallback(
    (el: HTMLTextAreaElement | null) => {
      rhfRef(el);
      textareaRef.current = el;
    },
    [rhfRef]
  );

  // ── Toolbar actions ─────────────────────────────────────────────────────────
  const wrap = (before: string, after: string, placeholder = "текст") => {
    const ta = textareaRef.current;
    if (!ta) return;
    const { selectionStart: s, selectionEnd: e, value } = ta;
    const selected = value.slice(s, e) || placeholder;
    const newVal = value.slice(0, s) + before + selected + after + value.slice(e);
    setValue("content", newVal, { shouldValidate: true });
    setTimeout(() => {
      ta.focus();
      const c = s + before.length + selected.length;
      ta.setSelectionRange(c, c);
    }, 0);
  };

  const insertLine = (prefix: string, placeholder = "текст") => {
    const ta = textareaRef.current;
    if (!ta) return;
    const { selectionStart: s, value } = ta;
    const lineStart = value.lastIndexOf("\n", s - 1) + 1;
    const lineEnd = value.indexOf("\n", s);
    const end = lineEnd === -1 ? value.length : lineEnd;
    const line = value.slice(lineStart, end);
    const newLine = line.startsWith(prefix) ? line.slice(prefix.length) : prefix + (line || placeholder);
    const newVal = value.slice(0, lineStart) + newLine + value.slice(end);
    setValue("content", newVal, { shouldValidate: true });
    setTimeout(() => { ta.focus(); ta.setSelectionRange(lineStart + newLine.length, lineStart + newLine.length); }, 0);
  };

  const insertCodeBlock = () => {
    const ta = textareaRef.current;
    if (!ta) return;
    const { selectionStart: s, value } = ta;
    const block = "\n```js\n\n```\n";
    const newVal = value.slice(0, s) + block + value.slice(s);
    setValue("content", newVal, { shouldValidate: true });
    setTimeout(() => {
      ta.focus();
      const pos = s + 5;
      ta.setSelectionRange(pos, pos + 2);
    }, 0);
  };

  const insertLink = () => {
    const ta = textareaRef.current;
    if (!ta) return;
    const { selectionStart: s, selectionEnd: e, value } = ta;
    const selected = value.slice(s, e) || "текст";
    const newVal = value.slice(0, s) + `[${selected}](url)` + value.slice(e);
    setValue("content", newVal, { shouldValidate: true });
    setTimeout(() => { ta.focus(); ta.setSelectionRange(s + selected.length + 3, s + selected.length + 6); }, 0);
  };

  // ── Image upload ─────────────────────────────────────────────────────────────
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error("Максимум 5 МБ"); return; }
    if (!session?.user?.accessToken) { toast.error("Необходима авторизация"); return; }
    setIsUploading(true);
    try {
      const { url } = await uploadImage(file, session.user.accessToken);
      setValue("imageUrl", url);
      setPreviewUrl(url);
      toast.success("Изображение загружено");
    } catch {
      toast.error("Ошибка загрузки");
    } finally {
      setIsUploading(false);
      e.target.value = "";
    }
  };

  const handleRemoveImage = () => {
    setValue("imageUrl", "");
    setPreviewUrl("");
  };

  const busy = isSubmitting || formSubmitting;

  // ── Tab key in textarea ───────────────────────────────────────────────────
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const ta = e.currentTarget;
      const { selectionStart: s, selectionEnd: end, value } = ta;
      const newVal = value.slice(0, s) + "  " + value.slice(end);
      setValue("content", newVal, { shouldValidate: true });
      setTimeout(() => ta.setSelectionRange(s + 2, s + 2), 0);
    }
  };

  const ModeBtn = ({ mode, label, icon }: { mode: EditorMode; label: string; icon: React.ReactNode }) => (
    <button
      type="button"
      onClick={() => setEditorMode(mode)}
      className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition-colors ${
        editorMode === mode
          ? "bg-background shadow-sm text-foreground"
          : "text-muted-foreground hover:text-foreground"
      }`}
    >
      {icon}{label}
    </button>
  );

  const Textarea = (
    <textarea
      {...contentRegister}
      ref={setRef}
      placeholder="Напишите вашу статью используя Markdown..."
      onKeyDown={handleKeyDown}
      className={`w-full rounded-md border bg-background px-3 py-3 text-sm font-mono resize-none
        focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 transition-colors
        ${errors.content ? "border-destructive" : "border-input"}`}
      style={{ minHeight: 400, tabSize: 2 }}
    />
  );

  const Preview = (
    <div className="min-h-[400px] rounded-md border border-input bg-background px-5 py-4 overflow-auto prose-area">
      {content
        ? renderMarkdown(content)
        : <p className="text-muted-foreground text-sm italic">Предпросмотр появится здесь...</p>}
    </div>
  );

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Title */}
      <div className="space-y-2">
        <Label htmlFor="title">Заголовок</Label>
        <Input id="title" placeholder="Введите заголовок" {...register("title")}
          className={errors.title ? "border-destructive" : ""} />
        {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
      </div>

      <input type="hidden" {...register("slug")} />

      {/* Category */}
      <div className="space-y-2">
        <Label>Категория</Label>
        {isLoadingCategories ? (
          <div className="flex items-center gap-2 h-9 px-3 border rounded-md text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Загрузка...
          </div>
        ) : (
          <Select value={categoryId} onValueChange={v => setValue("categoryId", v, { shouldValidate: true })}>
            <SelectTrigger className={errors.categoryId ? "border-destructive" : ""}>
              <SelectValue placeholder="Выберите категорию" />
            </SelectTrigger>
            <SelectContent>
              {categories.map(cat => <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>)}
            </SelectContent>
          </Select>
        )}
        {errors.categoryId && <p className="text-sm text-destructive">{errors.categoryId.message}</p>}
      </div>

      {/* Cover image */}
      <div className="space-y-2">
        <Label>Обложка (необязательно)</Label>
        <div className="flex gap-2">
          <Input
            placeholder="https://example.com/image.jpg"
            value={previewUrl}
            onChange={e => { setPreviewUrl(e.target.value); setValue("imageUrl", e.target.value); }}
            className="flex-1"
          />
          <label className="cursor-pointer">
            <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={isUploading} />
            <Button type="button" variant="outline" size="icon" disabled={isUploading} asChild>
              <span>{isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}</span>
            </Button>
          </label>
          {previewUrl && (
            <Button type="button" variant="outline" size="icon"
              className="text-destructive hover:text-destructive hover:bg-destructive/10 border-destructive/30"
              onClick={handleRemoveImage} title="Удалить обложку">
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
        {previewUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={previewUrl} alt="preview" className="rounded-md max-h-48 object-cover w-full"
            onError={() => setPreviewUrl("")} />
        )}
      </div>

      {/* Content editor */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>Содержимое</Label>
          {/* Mode switcher */}
          <div className="flex items-center gap-0.5 border rounded-md p-0.5 bg-muted/30">
            <ModeBtn mode="edit" label="Редактор" icon={<Edit2 className="h-3 w-3" />} />
            <ModeBtn mode="split" label="Split" icon={<Columns className="h-3 w-3" />} />
            <ModeBtn mode="preview" label="Превью" icon={<Eye className="h-3 w-3" />} />
          </div>
        </div>

        {/* Toolbar (hidden in preview mode) */}
        {editorMode !== "preview" && (
          <div className="flex flex-wrap gap-0.5 p-1.5 border border-input rounded-md bg-muted/20">
            <ToolbarBtn title="Жирный (Ctrl+B)" onClick={() => wrap("**", "**", "жирный")}>
              <Bold className="h-4 w-4" />
            </ToolbarBtn>
            <ToolbarBtn title="Курсив (Ctrl+I)" onClick={() => wrap("*", "*", "курсив")}>
              <Italic className="h-4 w-4" />
            </ToolbarBtn>
            <span className="w-px bg-border mx-1 self-stretch" />
            <ToolbarBtn title="Заголовок H1" onClick={() => insertLine("# ", "Заголовок 1")}>
              <Heading1 className="h-4 w-4" />
            </ToolbarBtn>
            <ToolbarBtn title="Заголовок H2" onClick={() => insertLine("## ", "Заголовок 2")}>
              <Heading2 className="h-4 w-4" />
            </ToolbarBtn>
            <ToolbarBtn title="Заголовок H3" onClick={() => insertLine("### ", "Заголовок 3")}>
              <Heading3 className="h-4 w-4" />
            </ToolbarBtn>
            <span className="w-px bg-border mx-1 self-stretch" />
            <ToolbarBtn title="Инлайн код" onClick={() => wrap("`", "`", "код")}>
              <Code className="h-4 w-4" />
            </ToolbarBtn>
            <ToolbarBtn title="Блок кода" onClick={insertCodeBlock}>
              <span className="text-xs font-mono font-bold">{"{}"}</span>
            </ToolbarBtn>
            <span className="w-px bg-border mx-1 self-stretch" />
            <ToolbarBtn title="Список" onClick={() => insertLine("- ", "пункт")}>
              <List className="h-4 w-4" />
            </ToolbarBtn>
            <ToolbarBtn title="Цитата" onClick={() => insertLine("> ", "цитата")}>
              <Quote className="h-4 w-4" />
            </ToolbarBtn>
            <ToolbarBtn title="Разделитель" onClick={() => {
              const ta = textareaRef.current;
              if (!ta) return;
              const { selectionStart: s, value } = ta;
              const block = "\n---\n";
              setValue("content", value.slice(0, s) + block + value.slice(s), { shouldValidate: true });
            }}>
              <Minus className="h-4 w-4" />
            </ToolbarBtn>
            <ToolbarBtn title="Ссылка" onClick={insertLink}>
              <Link2 className="h-4 w-4" />
            </ToolbarBtn>
          </div>
        )}

        {/* Editor area */}
        {editorMode === "edit" && Textarea}
        {editorMode === "preview" && Preview}
        {editorMode === "split" && (
          <div className="grid grid-cols-2 gap-3">
            {Textarea}
            {Preview}
          </div>
        )}

        <p className="text-xs text-muted-foreground">
          Markdown: **жирный**, *курсив*, # заголовок, `код`, ```блок```, - список, {">"} цитата
        </p>
        {errors.content && <p className="text-sm text-destructive">{errors.content.message}</p>}
      </div>

      {/* Published */}
      <div className="flex items-center gap-3">
        <Switch id="published" checked={published}
          onCheckedChange={checked => setValue("published", checked)} />
        <Label htmlFor="published" className="cursor-pointer">Опубликовать сразу</Label>
      </div>

      <Button type="submit" disabled={busy} className="w-full">
        {busy && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
        {article ? "Сохранить изменения" : "Опубликовать статью"}
      </Button>
    </form>
  );
}
