/**
 * تخزين آمن لبيانات العرض (اسم اللاعب، علم القيادة، المستوى).
 * يُخزَّن في localStorage ليبقى بعد إغلاق التبويب/التطبيق — فما يضيع دور القائد
 * لما يطلع من الرابط ليبعته لأصحابه ويرجع.
 * يرجع لذاكرة مؤقتة إذا كان المتصفح مانع التخزين (معاينة مدمجة مثلاً)،
 * فما تنكسر الواجهة ولا يتوقف التنقّل. بيانات غير حساسة — لا توكنات هنا.
 */
const mem = new Map<string, string>()

export const getItem = (k: string): string | null => {
  try {
    const v = localStorage.getItem(k)
    if (v !== null) return v
  } catch { /* ممنوع */ }
  try {
    const v = sessionStorage.getItem(k)
    if (v !== null) return v
  } catch { /* ممنوع */ }
  return mem.get(k) ?? null
}

export const setItem = (k: string, v: string): void => {
  mem.set(k, v)
  try { localStorage.setItem(k, v) } catch { /* نكتفي بالذاكرة */ }
}

export const removeItem = (k: string): void => {
  mem.delete(k)
  try { localStorage.removeItem(k) } catch { /* تجاهل */ }
  try { sessionStorage.removeItem(k) } catch { /* تجاهل */ }
}

/**
 * تخزين لجلسة التبويب فقط (يتصفّر عند إغلاقه) — يُستخدم لمعرّف اللاعب،
 * فيبقى كل تبويب لاعباً مستقلاً عند التجربة على نفس المتصفح.
 */
export const getSession = (k: string): string | null => {
  try {
    const v = sessionStorage.getItem(k)
    if (v !== null) return v
  } catch { /* ممنوع */ }
  return mem.get('s:' + k) ?? null
}

export const setSession = (k: string, v: string): void => {
  mem.set('s:' + k, v)
  try { sessionStorage.setItem(k, v) } catch { /* نكتفي بالذاكرة */ }
}
