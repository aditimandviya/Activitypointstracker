import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useExtractedPages() {
  return useQuery({
    queryKey: [api.extractedPages.list.path],
    queryFn: async () => {
      const res = await fetch(api.extractedPages.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch extracted pages");
      return res.json();
    },
  });
}

export function useCreateExtractedPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: any) => {
      const res = await fetch(api.extractedPages.create.path, {
        method: api.extractedPages.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) {
        const error = await res.json().catch(() => ({ message: "Failed to extract pages" }));
        throw new Error(error.message || "Failed to extract pages");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.extractedPages.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.documents.list.path] });
      toast({
        title: "Success",
        description: "Pages extracted successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Extraction Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

export function useUpdateExtractedPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, points }: { id: number; points: number }) => {
      const url = buildUrl(api.extractedPages.update.path, { id });
      const res = await fetch(url, {
        method: api.extractedPages.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ points }),
        credentials: "include",
      });
      if (!res.ok) {
        const error = await res.json().catch(() => ({ message: "Failed to update points" }));
        throw new Error(error.message || "Failed to update points");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.extractedPages.list.path] });
      toast({
        title: "Points Updated",
        description: "The points have been updated successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Update Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

export function useDeleteExtractedPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.extractedPages.delete.path, { id });
      const res = await fetch(url, {
        method: api.extractedPages.delete.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete page");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.extractedPages.list.path] });
      toast({
        title: "Deleted",
        description: "The extracted page has been deleted.",
      });
    },
    onError: (error) => {
      toast({
        title: "Deletion Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}
