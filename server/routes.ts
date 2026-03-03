import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import multer from "multer";
import { PDFDocument } from "pdf-lib";
import path from "path";
import fs from "fs/promises";
import express from "express";

const upload = multer({ dest: "uploads/" });

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Serve the uploads directory
  app.use("/uploads", express.static("uploads"));

  app.get(api.documents.list.path, async (req, res) => {
    const docs = await storage.getDocuments();
    res.json(docs);
  });

  app.get(api.documents.get.path, async (req, res) => {
    const doc = await storage.getDocument(Number(req.params.id));
    if (!doc) {
      return res.status(404).json({ message: 'Document not found' });
    }
    res.json(doc);
  });

  app.post(api.documents.create.path, upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded", field: "file" });
      }
      
      const title = req.body.title || req.file.originalname;
      const label = req.body.label || "Uncategorized";
      
      // Ensure it has .pdf extension for viewing if necessary, but multer gives a raw filename
      const newFilename = `${req.file.filename}.pdf`;
      await fs.rename(req.file.path, path.join("uploads", newFilename));

      const doc = await storage.createDocument({
        title,
        label,
        filename: newFilename,
      });
      
      res.status(201).json(doc);
    } catch (err) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get(api.extractedPages.list.path, async (req, res) => {
    const pages = await storage.getExtractedPages();
    res.json(pages);
  });

  app.post(api.extractedPages.create.path, async (req, res) => {
    try {
      const input = api.extractedPages.create.input.parse(req.body);
      const doc = await storage.getDocument(input.documentId);
      
      if (!doc) {
        return res.status(404).json({ message: "Document not found" });
      }

      const existingPdfBytes = await fs.readFile(path.join("uploads", doc.filename));
      const pdfDoc = await PDFDocument.load(existingPdfBytes);
      
      const newPdfDoc = await PDFDocument.create();
      
      // Filter out invalid page numbers (0-indexed in pdf-lib, user input is 1-indexed)
      const pageIndices = input.pageNumbers
        .map(p => p - 1)
        .filter(p => p >= 0 && p < pdfDoc.getPageCount());

      if (pageIndices.length === 0) {
        return res.status(400).json({ message: "No valid page numbers provided", field: "pageNumbers" });
      }

      const copiedPages = await newPdfDoc.copyPages(pdfDoc, pageIndices);
      copiedPages.forEach(page => newPdfDoc.addPage(page));
      
      const newPdfBytes = await newPdfDoc.save();
      const extractedFilename = `extracted-${Date.now()}-${doc.id}.pdf`;
      await fs.writeFile(path.join("uploads", extractedFilename), newPdfBytes);

      const extractedPage = await storage.createExtractedPage({
        documentId: doc.id,
        title: input.title,
        points: input.points,
        filename: extractedFilename,
      });

      res.status(201).json(extractedPage);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      console.error(err);
      res.status(500).json({ message: "Failed to extract pages" });
    }
  });

  app.patch(api.extractedPages.update.path, async (req, res) => {
    try {
      const input = api.extractedPages.update.input.parse(req.body);
      const updated = await storage.updateExtractedPagePoints(Number(req.params.id), input.points);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Failed to update points" });
    }
  });
  
  app.delete(api.extractedPages.delete.path, async (req, res) => {
    try {
      await storage.deleteExtractedPage(Number(req.params.id));
      res.status(204).send();
    } catch (err) {
      res.status(500).json({ message: "Failed to delete" });
    }
  });

  return httpServer;
}
