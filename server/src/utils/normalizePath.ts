export function normalizePath(path: string) {
  return path.toLowerCase().replace(/\/+$/, "") || "/";
}
