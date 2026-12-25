export type PropertyImage = {
  url: string;
  publicId: string;
  altText?: string;
};

export type Property = {
  _id: string;
  propertyName: string;
  description: string;
  price: number;
  propertyType: string;
  address: {
    street?: string;
    city: string;
    state: string;
    country: string;
    postalCode?: string;
  };
  amenities: string[];
  images: PropertyImage[];
  contact: {
    name: string;
    email: string;
    phone?: string;
  };
};

export type User = {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  favorites: string[];
};

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

const apiOrigin = (
  import.meta.env.VITE_API_URL || "http://localhost:3000/api"
).replace(/\/+$/, "");

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${apiOrigin}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      ...(options.body && !(options.body instanceof FormData)
        ? { "Content-Type": "application/json" }
        : {}),
      ...options.headers,
    },
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const result = (await response.json()) as {
    error?: { message?: string };
  };
  if (!response.ok) {
    throw new ApiError(
      result.error?.message || "The request could not be completed.",
      response.status,
    );
  }
  return result as T;
}

export function getCurrentUser() {
  return request<{ user: User }>("/auth/me");
}

export function register(name: string, email: string, password: string) {
  return request<{ user: User }>("/auth/register", {
    method: "POST",
    body: JSON.stringify({ name, email, password }),
  });
}

export function login(email: string, password: string) {
  return request<{ user: User }>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function logout() {
  return request<void>("/auth/logout", { method: "POST" });
}

export function listProperties(filters: URLSearchParams) {
  const query = filters.toString();
  return request<{ properties: Property[] }>(
    `/properties${query ? `?${query}` : ""}`,
  );
}

export function getProperty(propertyId: string) {
  return request<{ property: Property }>(`/properties/${propertyId}`);
}

export function listFavoriteProperties() {
  return request<{ favorites: Property[] }>("/users/me/favorites");
}

export function updateFavorite(propertyId: string, favorite: boolean) {
  return request<{ favorites: Property[] }>(
    `/users/me/favorites/${propertyId}`,
    { method: favorite ? "PUT" : "DELETE" },
  );
}
