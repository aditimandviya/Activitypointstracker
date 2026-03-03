import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

export const documents = pgTable("documents", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  label: text("label").notNull(),
  filename: text("filename").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const extractedPages = pgTable("extracted_pages", {
  id: serial("id").primaryKey(),
  documentId: integer("document_id").notNull(),
  title: text("title").notNull(),
  points: integer("points").notNull().default(0),
  filename: text("filename").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const documentsRelations = relations(documents, ({ many }) => ({
  extractedPages: many(extractedPages),
}));

export const extractedPagesRelations = relations(extractedPages, ({ one }) => ({
  document: one(documents, {
    fields: [extractedPages.documentId],
    references: [documents.id],
  }),
}));

export const insertDocumentSchema = createInsertSchema(documents).omit({ id: true, createdAt: true });
export const insertExtractedPageSchema = createInsertSchema(extractedPages).omit({ id: true, createdAt: true });

export type Document = typeof documents.$inferSelect;
export type InsertDocument = z.infer<typeof insertDocumentSchema>;

export type ExtractedPage = typeof extractedPages.$inferSelect;
export type InsertExtractedPage = z.infer<typeof insertExtractedPageSchema>;

export type DocumentWithPages = Document & { extractedPages: ExtractedPage[] };
