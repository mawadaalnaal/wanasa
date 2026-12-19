/**
 * تخزين آمن لبيانات العرض (اسم اللاعب، علم القيادة، المستوى).
 * يرجع لذاكرة مؤقتة إذا كان المتصفح مانع sessionStorage (معاينة مدمجة مثلاً)،
 * فما تنكسر الواجهة ولا يتوقف التنقّل. بيانات غير حساسة — لا توكنات هنا.
 */
const mem = new Map<string, string>()

export const getItem = (k: string): string | null => {
  try {
    const v = sessionStorage.getItem(k)
    if (v !== null) return v
  } catch { /* ممنوع */ }
  return mem.get(k) ?? null
}

export const setItem = (k: string, v: string): void => {
  mem.set(k, v)
  try { sessionStorage.setItem(k, v) } catch { /* نكتفي بالذاكرة */ }
}

export const removeItem = (k: string): void => {
  mem.delete(k)
  try { sessionStorage.removeItem(k) } catch { /* تجاهل */ }
}
