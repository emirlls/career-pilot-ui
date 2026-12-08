/** The company's name, or the start of its id while the name is loading or unknown. */
export const companyLabel = (tenantId: string, name?: string | null) =>
  name || `#${tenantId.slice(0, 8).toUpperCase()}`;
