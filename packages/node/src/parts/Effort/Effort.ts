export const effort = (
  reasoningEffort: string,
  description: string,
): Readonly<Record<string, string>> => ({ description, reasoningEffort })
