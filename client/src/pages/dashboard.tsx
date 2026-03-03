import React, { useState } from "react";
import { useExtractedPages, useUpdateExtractedPage, useDeleteExtractedPage } from "@/hooks/use-extracted-pages";
import { useDocuments } from "@/hooks/use-documents";
import { PointsCircle } from "@/components/points-circle";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { FileText, ExternalLink, Edit2, Check, Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";

const CHART_COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
];

export default function Dashboard() {
  const { data: pages = [], isLoading: pagesLoading } = useExtractedPages();
  const { data: documents = [], isLoading: docsLoading } = useDocuments();
  const updatePage = useUpdateExtractedPage();
  const deletePage = useDeleteExtractedPage();

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editPoints, setEditPoints] = useState<string>("");

  const goal = 100;
  const totalPoints = pages.reduce((sum: number, page: any) => sum + (page.points || 0), 0);
  const pointsRemaining = Math.max(goal - totalPoints, 0);

  // Prepare Pie Chart Data
  const labelCounts = documents.reduce((acc: any, doc: any) => {
    acc[doc.label] = (acc[doc.label] || 0) + 1;
    return acc;
  }, {});
  
  const pieData = Object.keys(labelCounts).map((label, index) => ({
    name: label,
    value: labelCounts[label],
    color: CHART_COLORS[index % CHART_COLORS.length],
  }));

  const handleEditSave = (id: number) => {
    const pts = parseInt(editPoints);
    if (!isNaN(pts)) {
      updatePage.mutate({ id, points: pts }, {
        onSuccess: () => setEditingId(null)
      });
    }
  };

  if (pagesLoading || docsLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Points Section */}
        <Card className="flex-1 shadow-lg border-primary/10 overflow-hidden relative group">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-accent/5 opacity-50 pointer-events-none" />
          <CardHeader className="relative z-10 pb-0">
            <CardTitle className="text-2xl font-display">Activity Points</CardTitle>
            <CardDescription>Track your progress towards the goal</CardDescription>
          </CardHeader>
          <CardContent className="relative z-10 flex flex-col items-center py-8">
            <PointsCircle points={totalPoints} goal={goal} />
            
            <div className="w-full max-w-md mt-10 space-y-3">
              <div className="flex justify-between text-sm font-medium">
                <span className="text-muted-foreground">Progress to 100</span>
                <span className={totalPoints >= goal ? "text-emerald-500 font-bold" : "text-primary"}>
                  {totalPoints >= goal ? "Completed!" : `${pointsRemaining} points left`}
                </span>
              </div>
              <Progress 
                value={Math.min((totalPoints / goal) * 100, 100)} 
                className={`h-3 bg-secondary ${totalPoints >= goal ? '[&>div]:bg-emerald-500' : '[&>div]:bg-gradient-to-r [&>div]:from-primary [&>div]:to-accent'}`} 
              />
            </div>
          </CardContent>
        </Card>

        {/* Stats Section */}
        <Card className="flex-1 shadow-lg border-border/50">
          <CardHeader>
            <CardTitle className="text-2xl font-display">Document Labels</CardTitle>
            <CardDescription>Distribution of your uploaded documents</CardDescription>
          </CardHeader>
          <CardContent className="h-[350px] flex items-center justify-center">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <RechartsTooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col items-center text-muted-foreground text-center">
                <FileText className="w-12 h-12 mb-4 opacity-20" />
                <p>No documents uploaded yet.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Extracted Pages List */}
      <Card className="shadow-lg border-border/50 overflow-hidden">
        <CardHeader className="bg-muted/30 border-b">
          <CardTitle className="text-xl font-display">Extracted Pages & Points</CardTitle>
          <CardDescription>Manage points for your extracted document pages</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-muted/10">
              <TableRow>
                <TableHead className="w-[300px] pl-6">Title</TableHead>
                <TableHead>Points</TableHead>
                <TableHead>Date Added</TableHead>
                <TableHead className="text-right pr-6">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pages.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="h-32 text-center text-muted-foreground">
                    No extracted pages yet. Go to Official Documents to extract some pages!
                  </TableCell>
                </TableRow>
              ) : (
                pages.map((page: any) => (
                  <TableRow key={page.id} className="hover:bg-muted/5 transition-colors group">
                    <TableCell className="font-medium pl-6">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                          <FileText className="w-4 h-4" />
                        </div>
                        {page.title}
                      </div>
                    </TableCell>
                    <TableCell>
                      {editingId === page.id ? (
                        <div className="flex items-center gap-2 max-w-[120px]">
                          <Input 
                            type="number" 
                            value={editPoints} 
                            onChange={(e) => setEditPoints(e.target.value)}
                            className="h-8"
                            autoFocus
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleEditSave(page.id);
                              if (e.key === 'Escape') setEditingId(null);
                            }}
                          />
                          <Button size="icon" variant="ghost" className="h-8 w-8 text-emerald-600" onClick={() => handleEditSave(page.id)}>
                            <Check className="w-4 h-4" />
                          </Button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 group/edit">
                          <span className="font-bold text-lg">{page.points}</span>
                          <Button 
                            size="icon" 
                            variant="ghost" 
                            className="h-6 w-6 opacity-0 group-hover/edit:opacity-100 transition-opacity" 
                            onClick={() => { setEditingId(page.id); setEditPoints(String(page.points)); }}
                          >
                            <Edit2 className="w-3 h-3 text-muted-foreground hover:text-primary" />
                          </Button>
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Date(page.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right pr-6">
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="outline" size="sm" className="h-8 rounded-lg" asChild>
                          <a href={`/uploads/${page.filename}`} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="w-3.5 h-3.5 mr-2" /> View PDF
                          </a>
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 text-destructive hover:bg-destructive/10"
                          onClick={() => {
                            if(confirm("Are you sure you want to delete this page? Points will be subtracted.")) {
                              deletePage.mutate(page.id);
                            }
                          }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
