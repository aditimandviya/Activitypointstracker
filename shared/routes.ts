import { z } from 'zod';

export const errorSchemas = {
  validation: z.object({ message: z.string(), field: z.string().optional() }),
  notFound: z.object({ message: z.string() }),
  internal: z.object({ message: z.string() }),
};

export const api = {
  documents: {
    list: {
      method: 'GET' as const,
      path: '/api/documents' as const,
      responses: {
        200: z.array(z.any()), // Array of DocumentWithPages
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/documents' as const,
      // Input is FormData (file + label + title)
      responses: {
        201: z.any(), // Document
        400: errorSchemas.validation,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/documents/:id' as const,
      responses: {
        200: z.any(), // DocumentWithPages
        404: errorSchemas.notFound,
      },
    }
  },
  extractedPages: {
    list: {
      method: 'GET' as const,
      path: '/api/extracted-pages' as const,
      responses: {
        200: z.array(z.any()), // Array of ExtractedPage
      }
    },
    create: {
      method: 'POST' as const,
      path: '/api/extracted-pages' as const,
      input: z.object({
        documentId: z.number(),
        pageNumbers: z.array(z.number()), // e.g. [1, 2] for extracting pages 1 and 2
        points: z.number(),
        title: z.string()
      }),
      responses: {
        201: z.any(), // ExtractedPage
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      }
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/extracted-pages/:id' as const,
      input: z.object({ points: z.number() }),
      responses: {
        200: z.any(), // ExtractedPage
        404: errorSchemas.notFound,
      }
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/extracted-pages/:id' as const,
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
