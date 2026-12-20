// Next Link and router.push apply the base path themselves. Native URLs need it explicitly.
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
export const profileRoute = (user: string) =>
  (basePath ? "/analyze/?user=" : "/analyze/") + encodeURIComponent(user);
export const comparePath = basePath + (basePath ? "/compare/" : "/compare");
