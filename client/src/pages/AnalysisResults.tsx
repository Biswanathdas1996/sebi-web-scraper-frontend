import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { sebiApi } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { 
  ArrowLeft, 
  FileText, 
  Calendar, 
  Building2, 
  AlertTriangle, 
  CheckCircle2, 
  Clock,
  Search,
  Filter,
  Download,
  RefreshCw,
  BarChart3,
  Users,
  Gavel,
  Target
} from "lucide-react";

interface AnalysisDocument {
  department: string;
  intermediary: string[];
  summary: string;
  key_clauses: Array<{
    clause_title: string;
    clause_content: string;
    regulatory_impact: string;
    compliance_level: string;
    effective_date: string;
    penalty_consequences: string;
  }>;
  key_metrics: Array<{
    metric_type: string;
    metric_value: string;
    metric_description: string;
    applicable_entities: string;
    calculation_method: string;
    reporting_frequency: string;
    threshold_significance: string;
  }>;
  actionable_items: Array<{
    action_title: string;
    action_description: string;
    responsible_parties: string;
    implementation_timeline: string;
    compliance_requirements: string;
    documentation_needed: string;
    monitoring_mechanism: string;
    non_compliance_consequences: string;
  }>;
  filename: string;
  content_length: number;
  original_metadata: {
    circular_number: string;
    circular_date: string;
    url: string;
    source_url: string;
    link_text: string;
  };
}

interface AnalysisResponse {
  metadata: {
    total_files: number;
    scrape_timestamp: string;
    analysis_timestamp: string;
  };
  documents: AnalysisDocument[];
}

export default function AnalysisResults() {
  const [selectedDocument, setSelectedDocument] = useState<AnalysisDocument | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("all");

  const { data: analysisData, isLoading, refetch } = useQuery({
    queryKey: ["/api/analysis-results"],
    queryFn: async () => {
      const response = await fetch('http://localhost:8000/api/analysis-results', {
        method: 'GET',
        mode: 'cors',
        credentials: 'omit',
        headers: { 
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        }
      });
      if (!response.ok) {
        throw new Error('Failed to fetch analysis results');
      }
      const data = await response.json();
      console.log('Analysis API Response:', data);
      return data;
    },
    retry: false,
  });

  // Debug: Log the response structure
  console.log('Raw analysisData:', analysisData);
  
  const documents = analysisData?.data?.documents || [];
  const metadata = analysisData?.data?.metadata || {
    total_files: analysisData?.data?.documents?.length || 0,
    scrape_timestamp: '',
    analysis_timestamp: ''
  };
  
  console.log('Extracted documents:', documents);
  console.log('Documents length:', documents.length);
  console.log('Extracted metadata:', metadata);

  // Get unique departments for filter
  const departments = Array.from(new Set(documents.map((doc: AnalysisDocument) => doc.department))) as string[];

  // Filter documents
  const filteredDocuments = documents.filter((doc: AnalysisDocument) => {
    const matchesSearch = doc.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          doc.filename.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          doc.original_metadata.link_text.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDepartment = departmentFilter === "all" || doc.department === departmentFilter;
    return matchesSearch && matchesDepartment;
  });

  const getComplianceBadgeColor = (level: string) => {
    switch (level.toLowerCase()) {
      case 'mandatory': return 'bg-red-100 text-red-800';
      case 'recommended': return 'bg-yellow-100 text-yellow-800';
      case 'optional': return 'bg-blue-100 text-blue-800';
      default: return 'bg-slate-100 text-slate-800';
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <header className="bg-white border-b border-slate-200 px-6 py-4">
          <div className="max-w-7xl mx-auto flex items-center space-x-4">
            <Link href="/">
              <Button variant="outline" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Dashboard
              </Button>
            </Link>
          </div>
        </header>
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <RefreshCw className="w-12 h-12 animate-spin mx-auto mb-4 text-blue-600" />
            <p className="text-xl text-slate-600">Loading analysis results...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!analysisData) {
    return (
      <div className="min-h-screen bg-slate-50">
        <header className="bg-white border-b border-slate-200 px-6 py-4">
          <div className="max-w-7xl mx-auto flex items-center space-x-4">
            <Link href="/">
              <Button variant="outline" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Dashboard
              </Button>
            </Link>
          </div>
        </header>
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <BarChart3 className="w-16 h-16 mx-auto mb-4 text-slate-400" />
            <p className="text-xl text-slate-600">No analysis results available</p>
            <Button onClick={() => refetch()} className="mt-4">
              <RefreshCw className="w-4 h-4 mr-2" />
              Retry Loading
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href="/">
              <Button variant="outline" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Dashboard
              </Button>
            </Link>
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <BarChart3 className="w-4 h-4 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-slate-800">SEBI Document Analysis Results</h1>
                <p className="text-sm text-slate-500">
                  {documents.length} documents analyzed • Analysis Results
                </p>
              </div>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-6">
        {/* Metadata Overview */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Calendar className="w-5 h-5" />
              <span>Analysis Overview</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{metadata?.total_files}</div>
                <div className="text-sm text-blue-700">Total Documents</div>
              </div>
              <div className="bg-emerald-50 p-4 rounded-lg">
                <div className="text-2xl font-bold text-emerald-600">{departments.length}</div>
                <div className="text-sm text-emerald-700">Departments</div>
              </div>
              <div className="bg-purple-50 p-4 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">
                  {documents.reduce((sum: number, doc: AnalysisDocument) => sum + doc.actionable_items.length, 0)}
                </div>
                <div className="text-sm text-purple-700">Action Items</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Filters and Search */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <Input
                    placeholder="Search documents, summaries, or filenames..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                <SelectTrigger className="w-full md:w-80">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Filter by Department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Departments</SelectItem>
                  {departments.map((dept: string) => (
                    <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Debug Information */}
        <Card className="mb-6 bg-yellow-50 border-yellow-200">
          <CardContent className="pt-6">
            <h3 className="font-semibold mb-2 text-yellow-800">Debug Information</h3>
            <div className="text-sm text-yellow-700 space-y-1">
              <div><strong>Raw Response Keys:</strong> {analysisData ? Object.keys(analysisData).join(', ') : 'No data'}</div>
              <div><strong>Documents Array Length:</strong> {documents.length}</div>
              <div><strong>Filtered Documents Length:</strong> {filteredDocuments.length}</div>
              <div><strong>Search Query:</strong> "{searchQuery}"</div>
              <div><strong>Department Filter:</strong> {departmentFilter}</div>
              <div><strong>Available Departments:</strong> {departments.join(', ')}</div>
              {documents.length > 0 && (
                <div><strong>First Document Keys:</strong> {Object.keys(documents[0]).join(', ')}</div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Document List */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredDocuments.map((document: AnalysisDocument, index: number) => (
            <Card key={index} className="cursor-pointer hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-base mb-2">{document.original_metadata.link_text}</CardTitle>
                    <div className="flex flex-wrap gap-2 mb-3">
                      <Badge variant="secondary" className="text-xs">
                        <Building2 className="w-3 h-3 mr-1" />
                        {document.department}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        <Calendar className="w-3 h-3 mr-1" />
                        {document.original_metadata.circular_date}
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-600 mb-4 line-clamp-3">
                  {document.summary}
                </p>
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>{document.key_clauses.length} Key Clauses</span>
                    <span>{document.actionable_items.length} Action Items</span>
                    <span>{document.key_metrics.length} Metrics</span>
                  </div>
                  
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full"
                    onClick={() => setSelectedDocument(document)}
                  >
                    <FileText className="w-4 h-4 mr-2" />
                    View Full Analysis
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredDocuments.length === 0 && (
          <Card>
            <CardContent className="text-center py-12">
              <Search className="w-12 h-12 mx-auto mb-4 text-slate-400" />
              <p className="text-slate-600">No documents match your search criteria</p>
              <Button 
                variant="outline" 
                onClick={() => {
                  setSearchQuery("");
                  setDepartmentFilter("all");
                }}
                className="mt-4"
              >
                Clear Filters
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Document Detail Modal */}
      {selectedDocument && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-start justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full my-8">
            <div className="p-6 border-b border-slate-200 sticky top-0 bg-white rounded-t-lg">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-xl font-semibold mb-2">{selectedDocument.original_metadata.link_text}</h2>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="secondary">{selectedDocument.department}</Badge>
                    <Badge variant="outline">{selectedDocument.original_metadata.circular_date}</Badge>
                    <Badge variant="outline">{selectedDocument.original_metadata.circular_number}</Badge>
                  </div>
                </div>
                <Button variant="outline" onClick={() => setSelectedDocument(null)}>
                  Close
                </Button>
              </div>
            </div>
            
            <div className="p-6">
              <Tabs defaultValue="summary" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="summary">Summary</TabsTrigger>
                  <TabsTrigger value="clauses">Key Clauses</TabsTrigger>
                  <TabsTrigger value="actions">Actions</TabsTrigger>
                  <TabsTrigger value="metrics">Metrics</TabsTrigger>
                </TabsList>
                
                <TabsContent value="summary" className="mt-4 space-y-4">
                  <div>
                    <h3 className="font-semibold mb-2">Document Summary</h3>
                    <p className="text-slate-700">{selectedDocument.summary}</p>
                  </div>
                  
                  <div>
                    <h3 className="font-semibold mb-2">Intermediaries</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedDocument.intermediary.map((inter, idx) => (
                        <Badge key={idx} variant="outline">
                          <Users className="w-3 h-3 mr-1" />
                          {inter}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="font-semibold mb-2">Document Details</h3>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div><strong>Filename:</strong> {selectedDocument.filename}</div>
                      <div><strong>Content Length:</strong> {selectedDocument.content_length.toLocaleString()} chars</div>
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="clauses" className="mt-4">
                  <div className="space-y-4">
                    {selectedDocument.key_clauses.map((clause, idx) => (
                      <Card key={idx}>
                        <CardHeader>
                          <div className="flex items-start justify-between">
                            <CardTitle className="text-base">{clause.clause_title}</CardTitle>
                            <div className="flex gap-2">
                              <Badge className={getComplianceBadgeColor(clause.compliance_level)}>
                                {clause.compliance_level}
                              </Badge>
                              <Badge variant="outline">
                                <Calendar className="w-3 h-3 mr-1" />
                                {clause.effective_date}
                              </Badge>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-3">
                            <div>
                              <h4 className="font-medium text-sm mb-1">Clause Content</h4>
                              <p className="text-sm text-slate-700">{clause.clause_content}</p>
                            </div>
                            <div>
                              <h4 className="font-medium text-sm mb-1">Regulatory Impact</h4>
                              <p className="text-sm text-slate-700">{clause.regulatory_impact}</p>
                            </div>
                            {clause.penalty_consequences !== "Not Specified" && (
                              <div>
                                <h4 className="font-medium text-sm mb-1 text-red-700">
                                  <AlertTriangle className="w-3 h-3 inline mr-1" />
                                  Penalty Consequences
                                </h4>
                                <p className="text-sm text-red-700">{clause.penalty_consequences}</p>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </TabsContent>
                
                <TabsContent value="actions" className="mt-4">
                  <div className="space-y-4">
                    {selectedDocument.actionable_items.map((action, idx) => (
                      <Card key={idx}>
                        <CardHeader>
                          <CardTitle className="text-base flex items-center">
                            <Target className="w-4 h-4 mr-2 text-blue-600" />
                            {action.action_title}
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-3">
                            <p className="text-sm text-slate-700">{action.action_description}</p>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                              <div>
                                <strong>Responsible Parties:</strong><br />
                                {action.responsible_parties}
                              </div>
                              <div>
                                <strong>Timeline:</strong><br />
                                <Badge variant="outline">
                                  <Clock className="w-3 h-3 mr-1" />
                                  {action.implementation_timeline}
                                </Badge>
                              </div>
                              <div>
                                <strong>Compliance Requirements:</strong><br />
                                {action.compliance_requirements}
                              </div>
                              <div>
                                <strong>Documentation Needed:</strong><br />
                                {action.documentation_needed}
                              </div>
                            </div>
                            
                            <div>
                              <strong className="text-sm">Monitoring Mechanism:</strong>
                              <p className="text-sm text-slate-700 mt-1">{action.monitoring_mechanism}</p>
                            </div>
                            
                            {action.non_compliance_consequences !== "Not Specified" && (
                              <div>
                                <strong className="text-sm text-red-700">
                                  <Gavel className="w-3 h-3 inline mr-1" />
                                  Non-Compliance Consequences:
                                </strong>
                                <p className="text-sm text-red-700 mt-1">{action.non_compliance_consequences}</p>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </TabsContent>
                
                <TabsContent value="metrics" className="mt-4">
                  <div className="space-y-4">
                    {selectedDocument.key_metrics.length === 0 ? (
                      <div className="text-center py-8 text-slate-500">
                        <BarChart3 className="w-12 h-12 mx-auto mb-2" />
                        <p>No metrics available for this document</p>
                      </div>
                    ) : (
                      selectedDocument.key_metrics.map((metric, idx) => (
                        <Card key={idx}>
                          <CardHeader>
                            <CardTitle className="text-base flex items-center">
                              <BarChart3 className="w-4 h-4 mr-2 text-emerald-600" />
                              {metric.metric_type} - {metric.metric_value}
                            </CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="space-y-2 text-sm">
                              <div><strong>Description:</strong> {metric.metric_description}</div>
                              <div><strong>Applicable Entities:</strong> {metric.applicable_entities}</div>
                              <div><strong>Calculation Method:</strong> {metric.calculation_method}</div>
                              <div><strong>Reporting Frequency:</strong> {metric.reporting_frequency}</div>
                              <div><strong>Threshold Significance:</strong> {metric.threshold_significance}</div>
                            </div>
                          </CardContent>
                        </Card>
                      ))
                    )}
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}