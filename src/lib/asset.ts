/** Prefix a /public path with the optional base path (for sub-folder static hosting). */
export const asset = (path: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
