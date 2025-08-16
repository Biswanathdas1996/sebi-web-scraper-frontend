import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { sebiApi } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { RefreshCw, FolderOutput, BarChart3, Eye, Download } from "lucide-react";
import type { DocumentDetail } from "@/types/sebi";

interface AnalysisResultsProps {
  onViewDocument: (document: DocumentDetail) => void;
}

export default function AnalysisResults({ onViewDocument }: AnalysisResultsProps) {
  const [selectedDocType, setSelectedDocType] = useState("all");

  const { data: analysisData, isLoading, refetch } = useQuery({
    queryKey: ["/api/analysis-results"],
    queryFn: () => sebiApi.getAnalysisResults(),
    retry: false,
  });

  const filteredDocuments = analysisData?.data?.documents?.filter(doc => 
    selectedDocType === "all" || doc.document_type === selectedDocType
  ) || [];

  const handleViewDocument = (doc: any) => {
    const documentDetail: DocumentDetail = {
      filename: doc.filename || "Unknown",
      fileSize: doc.metadata?.file_size ? `${(doc.metadata.file_size / 1024 / 1024).toFixed(1)} MB` : "Unknown",
      pageCount: doc.page_count || 0,
      language: doc.language || "Unknown",
      documentType: doc.document_type || "Unknown",
      category: doc.classification?.category || "Unknown",
      confidence: doc.classification?.confidence_score ? `${(doc.classification.confidence_score * 100).toFixed(0)}%` : "Unknown",
      processingTime: doc.processing_time || "Unknown",
      contentSummary: doc.content_summary || "No summary available",
      keyTopics: doc.key_topics || [],
    };
    onViewDocument(documentDetail);
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Document Analysis Results</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="text-center">
              <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-3 text-blue-600" />
              <p className="text-slate-500">Loading analysis data...</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!analysisData?.data) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Document Analysis Results</CardTitle>
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh Data
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <BarChart3 className="w-8 h-8 text-slate-400" />
            </div>
            <p className="text-slate-500">No analysis results available</p>
            <p className="text-sm text-slate-400">Complete a workflow with document processing to see results here</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Document Analysis Results</CardTitle>
          <div className="flex items-center space-x-2">
            <Select value={selectedDocType} onValueChange={setSelectedDocType}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="All Document Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Document Types</SelectItem>
                {analysisData?.data?.analysis_statistics?.document_types ? 
                  Object.keys(analysisData.data.analysis_statistics.document_types).map(type => (
                    <SelectItem key={type} value={type}>{type}</SelectItem>
                  )) : null
                }
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm">
              <FolderOutput className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Analysis Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-purple-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-purple-600">{analysisData?.data?.total_documents || 0}</div>
            <div className="text-sm text-purple-700">Total Documents</div>
          </div>
          <div className="bg-emerald-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-emerald-600">{analysisData?.data?.successfully_analyzed || 0}</div>
            <div className="text-sm text-emerald-700">Successfully Analyzed</div>
          </div>
          <div className="bg-red-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-red-600">{analysisData?.data?.failed_analysis || 0}</div>
            <div className="text-sm text-red-700">Failed Analyses</div>
          </div>
        </div>

        {/* Document Type Distribution */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-md font-medium text-slate-800 mb-3">Document Types</h4>
            <div className="space-y-2">
              {analysisData?.data?.analysis_statistics?.document_types ? 
                Object.entries(analysisData.data.analysis_statistics.document_types).map(([type, count]) => (
                  <div key={type} className="flex items-center justify-between p-3 bg-slate-50 rounded">
                    <span className="text-sm">{type}</span>
                    <span className="text-sm font-medium text-blue-600">{count}</span>
                  </div>
                )) : (
                  <div className="text-center py-4 text-slate-500">No document type data available</div>
                )
              }
            </div>
          </div>

          <div>
            <h4 className="text-md font-medium text-slate-800 mb-3">Top Categories</h4>
            <div className="space-y-2">
              {analysisData?.data?.analysis_statistics?.categories ? 
                Object.entries(analysisData.data.analysis_statistics.categories).map(([category, count]) => (
                  <div key={category} className="flex items-center justify-between p-3 bg-slate-50 rounded">
                    <span className="text-sm">{category.replace(/_/g, " ").replace(/\b\w/g, l => l.toUpperCase())}</span>
                    <span className="text-sm font-medium text-emerald-600">{count}</span>
                  </div>
                )) : (
                  <div className="text-center py-4 text-slate-500">No category data available</div>
                )
              }
            </div>
          </div>
        </div>

        {/* Recent Documents Table */}
        <div className="space-y-4">
          <h4 className="text-md font-medium text-slate-800">Recently Analyzed Documents</h4>
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Document</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDocuments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-slate-500">
                      No documents match the selected filter
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredDocuments.slice(0, 10).map((doc, index) => (
                    <TableRow key={index}>
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          <BarChart3 className="w-4 h-4 text-blue-500" />
                          <div>
                            <div className="font-medium">{doc.filename}</div>
                            <div className="text-sm text-slate-500 max-w-md truncate">
                              {doc.content_summary}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className="bg-blue-100 text-blue-800">
                          {doc.document_type}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className="bg-slate-100 text-slate-800">
                          {doc.classification?.category?.replace(/_/g, " ") || "Unknown"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          className={doc.analysis_status === "success" 
                            ? "bg-emerald-100 text-emerald-800" 
                            : "bg-red-100 text-red-800"}
                        >
                          {doc.analysis_status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end space-x-2">
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => handleViewDocument(doc)}
                          >
                            <Eye className="w-3 h-3" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Download className="w-3 h-3" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
