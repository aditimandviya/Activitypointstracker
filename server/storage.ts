import { db } from "./db";
import {
  documents,
  extractedPages,
  type InsertDocument,
  type Document,
  type DocumentWithPages,
  type InsertExtractedPage,
  type ExtractedPage
} from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  getDocuments(): Promise<DocumentWithPages[]>;
  getDocument(id: number): Promise<DocumentWithPages | undefined>;
  createDocument(doc: InsertDocument): Promise<Document>;
  getExtractedPages(): Promise<ExtractedPage[]>;
  createExtractedPage(page: InsertExtractedPage): Promise<ExtractedPage>;
  updateExtractedPagePoints(id: number, points: number): Promise<ExtractedPage>;
  deleteExtractedPage(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getDocuments(): Promise<DocumentWithPages[]> {
    const docs = await db.select().from(documents);
    const pages = await db.select().from(extractedPages);
    
    return docs.map(doc => ({
      ...doc,
      extractedPages: pages.filter(p => p.documentId === doc.id)
    }));
  }

  async getDocument(id: number): Promise<DocumentWithPages | undefined> {
    const [doc] = await db.select().from(documents).where(eq(documents.id, id));
    if (!doc) return undefined;
    
    const pages = await db.select().from(extractedPages).where(eq(extractedPages.documentId, id));
    
    return {
      ...doc,
      extractedPages: pages
    };
  }

  async createDocument(doc: InsertDocument): Promise<Document> {
    const [created] = await db.insert(documents).values(doc).returning();
    return created;
  }

  async getExtractedPages(): Promise<ExtractedPage[]> {
    return await db.select().from(extractedPages);
  }

  async createExtractedPage(page: InsertExtractedPage): Promise<ExtractedPage> {
    const [created] = await db.insert(extractedPages).values(page).returning();
    return created;
  }

  async updateExtractedPagePoints(id: number, points: number): Promise<ExtractedPage> {
    const [updated] = await db.update(extractedPages)
      .set({ points })
      .where(eq(extractedPages.id, id))
      .returning();
    return updated;
  }
  
  async deleteExtractedPage(id: number): Promise<void> {
    await db.delete(extractedPages).where(eq(extractedPages.id, id));
  }
}

export const storage = new DatabaseStorage();
