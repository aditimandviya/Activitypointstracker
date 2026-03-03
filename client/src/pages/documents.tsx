import React, { useState } from "react";
import { useDocuments, useCreateDocument } from "@/hooks/use-documents";
import { useCreateExtractedPage } from "@/hooks/use-extracted-pages";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { FileText, Plus, UploadCloud, Layers, ExternalLink } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const uploadSchema = z.object({
  title: z.string().min(1, "Title is required"),
  label: z.string().min(1, "Label is required"),
  file: z.instanceof(FileList).refine((files) => files.length > 0, "PDF file is required")
});

const extractSchema = z.object({
  title: z.string().min(1, "Title is required"),
  points: z.coerce.number().min(0, "Points must be positive"),
  pageNumbers: z.string().min(1, "Page numbers are required").regex(/^[\d,\s]+$/, "Must be comma separated numbers (e.g., 1, 3, 5)"),
});

export default function Documents() {
  const { data: documents = [], isLoading } = useDocuments();
  const createDocument = useCreateDocument();
  const createExtractedPage = useCreateExtractedPage();

  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [extractDocId, setExtractDocId] = useState<number | null>(null);

  const uploadForm = useForm<z.infer<typeof uploadSchema>>({
    resolver: zodResolver(uploadSchema)
  });

  const extractForm = useForm<z.infer<typeof extractSchema>>({
    resolver: zodResolver(extractSchema),
    defaultValues: { points: 0 }
  });

  const onUploadSubmit = (data: z.infer<typeof uploadSchema>) => {
    const formData = new FormData();
    formData.append("title", data.title);
    formData.append("label", data.label);
    if (data.file[0]) {
      formData.append("file", data.file[0]);
    }
    
    createDocument.mutate(formData, {
      onSuccess: () => {
        setIsUploadOpen(false);
        uploadForm.reset();
      }
    });
  };

  const onExtractSubmit = (data: z.infer<typeof extractSchema>) => {
    if (!extractDocId) return;
    
    const pageArray = data.pageNumbers.split(',').map(n => parseInt(n.trim())).filter(n => !isNaN(n));
    
    createExtractedPage.mutate({
      documentId: extractDocId,
      title: data.title,
      points: data.points,
      pageNumbers: pageArray
    }, {
      onSuccess: () => {
        setExtractDocId(null);
        extractForm.reset();
      }
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Official Documents</h1>
          <p className="text-muted-foreground mt-1">Upload and manage your source PDF files.</p>
        </div>

        <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-full shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all">
              <UploadCloud className="w-4 h-4 mr-2" /> Upload PDF
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md rounded-2xl">
            <DialogHeader>
              <DialogTitle className="font-display text-xl">Upload New Document</DialogTitle>
              <DialogDescription>
                Upload an official PDF to extract pages and assign points later.
              </DialogDescription>
            </DialogHeader>
            
            <form onSubmit={uploadForm.handleSubmit(onUploadSubmit)} className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="title">Document Title</Label>
                <Input id="title" placeholder="e.g. Q3 Progress Report" {...uploadForm.register("title")} className="rounded-xl" />
                {uploadForm.formState.errors.title && (
                  <p className="text-sm text-destructive">{uploadForm.formState.errors.title.message}</p>
                )}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="label">Category / Label</Label>
                <Input id="label" placeholder="e.g. Work, Personal, Education" {...uploadForm.register("label")} className="rounded-xl" />
                {uploadForm.formState.errors.label && (
                  <p className="text-sm text-destructive">{uploadForm.formState.errors.label.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="file">PDF File</Label>
                <Input id="file" type="file" accept=".pdf" {...uploadForm.register("file")} className="rounded-xl file:text-primary file:font-semibold" />
                {uploadForm.formState.errors.file && (
                  <p className="text-sm text-destructive">{uploadForm.formState.errors.file.message}</p>
                )}
              </div>
              
              <DialogFooter className="pt-4">
                <Button type="button" variant="outline" onClick={() => setIsUploadOpen(false)} className="rounded-xl">Cancel</Button>
                <Button type="submit" disabled={createDocument.isPending} className="rounded-xl">
                  {createDocument.isPending ? "Uploading..." : "Upload Document"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {documents.length === 0 ? (
          <div className="col-span-full py-16 flex flex-col items-center justify-center border-2 border-dashed border-border rounded-3xl bg-card/50">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
              <FileText className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-bold text-foreground">No Documents Found</h3>
            <p className="text-muted-foreground mt-1 max-w-sm text-center">Upload your first PDF document to start extracting pages and earning points.</p>
            <Button className="mt-6 rounded-full" onClick={() => setIsUploadOpen(true)}>
              <Plus className="w-4 h-4 mr-2" /> Upload Document
            </Button>
          </div>
        ) : (
          documents.map((doc: any) => (
            <Card key={doc.id} className="hover-lift overflow-hidden border-border/50 group">
              <CardHeader className="bg-gradient-to-br from-card to-muted/30 pb-4 border-b">
                <div className="flex justify-between items-start">
                  <div className="p-2 rounded-xl bg-primary/10 text-primary mb-3">
                    <FileText className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-secondary text-secondary-foreground">
                    {doc.label}
                  </span>
                </div>
                <CardTitle className="line-clamp-1">{doc.title}</CardTitle>
                <CardDescription className="text-xs">
                  Uploaded on {new Date(doc.createdAt).toLocaleDateString()}
                </CardDescription>
              </CardHeader>
              
              <CardContent className="py-4">
                <div className="flex items-center text-sm text-muted-foreground">
                  <Layers className="w-4 h-4 mr-2" />
                  {doc.extractedPages?.length || 0} Pages Extracted
                </div>
              </CardContent>
              
              <CardFooter className="pt-0 pb-4 px-4 flex gap-2">
                <Button 
                  variant="default" 
                  className="flex-1 rounded-xl shadow-md shadow-primary/20"
                  onClick={() => setExtractDocId(doc.id)}
                >
                  Extract Pages
                </Button>
                <Button variant="outline" size="icon" className="rounded-xl shrink-0" asChild>
                  <a href={`/uploads/${doc.filename}`} target="_blank" rel="noopener noreferrer" title="View Original PDF">
                    <ExternalLink className="w-4 h-4 text-muted-foreground" />
                  </a>
                </Button>
              </CardFooter>
            </Card>
          ))
        )}
      </div>

      {/* Extract Dialog */}
      <Dialog open={!!extractDocId} onOpenChange={(open) => !open && setExtractDocId(null)}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">Extract PDF Pages</DialogTitle>
            <DialogDescription>
              Select specific pages to extract into a new document and assign points.
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={extractForm.handleSubmit(onExtractSubmit)} className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="extract-title">Extracted Document Title</Label>
              <Input id="extract-title" placeholder="e.g. Page 5 Verification" {...extractForm.register("title")} className="rounded-xl" />
              {extractForm.formState.errors.title && (
                <p className="text-sm text-destructive">{extractForm.formState.errors.title.message}</p>
              )}
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="pageNumbers">Pages to Extract (Comma separated)</Label>
              <Input id="pageNumbers" placeholder="e.g. 1, 3, 4" {...extractForm.register("pageNumbers")} className="rounded-xl font-mono text-sm" />
              {extractForm.formState.errors.pageNumbers && (
                <p className="text-sm text-destructive">{extractForm.formState.errors.pageNumbers.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="points">Points to Assign</Label>
              <Input id="points" type="number" min="0" {...extractForm.register("points")} className="rounded-xl" />
              {extractForm.formState.errors.points && (
                <p className="text-sm text-destructive">{extractForm.formState.errors.points.message}</p>
              )}
            </div>
            
            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => setExtractDocId(null)} className="rounded-xl">Cancel</Button>
              <Button type="submit" disabled={createExtractedPage.isPending} className="rounded-xl bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 border-0">
                {createExtractedPage.isPending ? "Extracting..." : "Extract & Save"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
