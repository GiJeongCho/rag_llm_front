import { useCallback, useMemo } from "react";

type Options = {
  enabled?: boolean;
  confirm?: (msg: string) => boolean;
  message?: string;
};

const defaultMessage =
  "같은 제목의 문서가 이미 존재합니다.\n이름을 변경하여 업로드하시겠습니까?";
const ensureUniqueName = (name: string, used: Set<string>) => {
  const idx = name.lastIndexOf(".");
  let base = name;
  let ext = "";
  if (idx > 0) {
    base = name.slice(0, idx);
    ext = name.slice(idx);
  }
  let i = 1;
  let candidate = base + "_(" + i + ")" + ext;
  while (used.has(candidate)) {
    i = i + 1;
    candidate = base + "_(" + i + ")" + ext;
  }
  return candidate;
};

const renameFile = (file: File, newName: string) => {
  return new File([file], newName, {
    type: file.type,
    lastModified: file.lastModified,
  });
};

export const useDuplicateUploadResolver = (
  existingTitles: string[],
  onResolved: (files: File[]) => void,
  options: Options = {}
) => {
  const {
    enabled = true,
    confirm = window.confirm,
    message = defaultMessage,
  } = options;

  const usedFromServer = useMemo(() => {
    const s = new Set<string>();
    for (let i = 0; i < existingTitles.length; i = i + 1) {
      const t = existingTitles[i];
      if (t) s.add(t);
    }
    return s;
  }, [existingTitles]);

  return useCallback(
    (files: File[]) => {
      if (!enabled) return;
      const used = new Set<string>(Array.from(usedFromServer));
      const renamed: File[] = [];
      let hasConflict = false;

      for (let i = 0; i < files.length; i = i + 1) {
        const f = files[i];
        let nextName = f.name;
        if (used.has(nextName)) {
          hasConflict = true;
          nextName = ensureUniqueName(nextName, used);
        }
        used.add(nextName);
        renamed.push(nextName !== f.name ? renameFile(f, nextName) : f);
      }
      if (hasConflict) {
        const ok = confirm(message);
        if (!ok) return;
      }
      onResolved(renamed);
    },
    [enabled, usedFromServer, confirm, message, onResolved]
  );
};
