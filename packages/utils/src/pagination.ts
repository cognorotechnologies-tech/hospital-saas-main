export interface PaginationParams {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const createPaginationResponse = <T>(
  data: T[],
  total: number,
  params: PaginationParams
): PaginatedResponse<T> => {
  return {
    data,
    total,
    page: params.page,
    limit: params.limit,
    totalPages: Math.ceil(total / params.limit),
  };
};

export const calculateSkip = (page: number, limit: number): number => {
  return (page - 1) * limit;
};

export const createSortObject = (
  sortBy?: string,
  sortOrder: "asc" | "desc" = "asc"
): Record<string, "asc" | "desc"> => {
  if (!sortBy) return { createdAt: "desc" };
  return { [sortBy]: sortOrder };
};
