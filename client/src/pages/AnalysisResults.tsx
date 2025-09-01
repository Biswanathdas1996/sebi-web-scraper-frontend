import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { sebiApi } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { TeamAssignmentPanel } from "@/components/TeamAssignmentPanel";
import { useCreateDocument } from "@/hooks/useTeamAssignments";
import { useToast } from "@/hooks/use-toast";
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
  Target,
  Sparkles,
  Shield,
  Settings,
  DollarSign,
  CheckCircle,
  Send,
  Eye,
  X,
  MessageCircle,
  Brain,
  Loader2,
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

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface SebiCircularResponse {
  circular_number: string;
  circular_date: string;
  title: string;
  content: string;
  url: string;
}

export default function AnalysisResults() {
  const [selectedDocument, setSelectedDocument] =
    useState<AnalysisDocument | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [currentDocumentId, setCurrentDocumentId] = useState<string | null>(
    null
  );

  // Chat state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [sebiContext, setSebiContext] = useState<SebiCircularResponse | null>(
    null
  );
  const [showNotificationModal, setShowNotificationModal] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const createDocument = useCreateDocument();
  const { toast } = useToast();

  const {
    data: analysisData,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["/api/analysis-results"],
    queryFn: async () => {
      const response = await fetch(
        "https://etlab-projects.pwc.in/sebi-web-scraper-backend/api/analysis-results",
        {
          method: "GET",
          mode: "cors",
          credentials: "omit",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
        }
      );
      if (!response.ok) {
        throw new Error("Failed to fetch analysis results");
      }
      const data = await response.json();
      console.log("Analysis API Response:", data);
      return data;
    },
    retry: false,
  });

  // Debug: Log the response structure
  console.log("Raw analysisData:", analysisData);

  const documents = analysisData?.data?.documents || [];
  const metadata = analysisData?.data?.metadata || {
    total_files: analysisData?.data?.documents?.length || 0,
    scrape_timestamp: "",
    analysis_timestamp: "",
  };

  console.log("Extracted documents:", documents);
  console.log("Documents length:", documents.length);
  console.log("Extracted metadata:", metadata);

  // Reset document ID when selecting a new document
  useEffect(() => {
    if (selectedDocument) {
      setCurrentDocumentId(null);
    }
  }, [selectedDocument]);

  // Create documents in the database when a document is selected for team assignment
  useEffect(() => {
    if (selectedDocument && !currentDocumentId) {
      const documentData = {
        title: selectedDocument.original_metadata.link_text,
        summary: selectedDocument.summary,
        department: selectedDocument.department,
        filename: selectedDocument.filename || `document_${Date.now()}.pdf`,
        metadata: {
          circular_number: selectedDocument.original_metadata.circular_number,
          circular_date: selectedDocument.original_metadata.circular_date,
          url: selectedDocument.original_metadata.url,
          source_url: selectedDocument.original_metadata.source_url,
          content_length: selectedDocument.content_length,
        },
      };

      createDocument.mutate(documentData, {
        onSuccess: (data) => {
          setCurrentDocumentId(data.id);
        },
        onError: (error) => {
          console.error("Failed to create document:", error);
        },
      });
    }
  }, [selectedDocument, currentDocumentId]);

  // Get unique departments for filter
  const departments = Array.from(
    new Set(documents.map((doc: AnalysisDocument) => doc.department))
  ) as string[];

  // Filter documents
  const filteredDocuments = documents.filter((doc: AnalysisDocument) => {
    const matchesSearch =
      doc.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.filename.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.original_metadata.link_text
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
    const matchesDepartment =
      departmentFilter === "all" || doc.department === departmentFilter;
    return matchesSearch && matchesDepartment;
  });

  const getComplianceBadgeColor = (level: string) => {
    switch (level.toLowerCase()) {
      case "mandatory":
        return "bg-red-100 text-red-800";
      case "recommended":
        return "bg-yellow-100 text-yellow-800";
      case "optional":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-slate-100 text-slate-800";
    }
  };

  // Chat functionality
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  const fetchSebiQA = async (query: string, sebiRef: string) => {
    try {
      const response = await fetch(
        "https://etlab-projects.pwc.in/sebi-web-scraper-backend/api/sebi-circular-qa",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            sebi_circular_ref: sebiRef,
            query: query,
          }),
        }
      );

      if (response.ok) {
        const data = await response.json();
        return data;
      }

      throw new Error("Failed to get Q&A response");
    } catch (error) {
      console.error("Error fetching SEBI Q&A:", error);
      throw error;
    }
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: chatInput,
      timestamp: new Date(),
    };

    const currentQuery = chatInput;
    setChatMessages((prev) => [...prev, userMessage]);
    setChatInput("");
    setIsChatLoading(true);

    try {
      // Extract SEBI circular reference from query, or use currently opened document, or fallback to default
      const sebiRefMatch = currentQuery.match(/SEBI\/[A-Z\/0-9]+/i);
      const sebiRef = sebiRefMatch
        ? sebiRefMatch[0]
        : selectedDocument?.original_metadata?.circular_number ||
          "SEBI/HO/MIRSD/MIRSD-PoD/P/CIR/2025/118";

      console.log(
        "Using SEBI Reference:",
        sebiRef,
        "from document:",
        selectedDocument?.original_metadata?.circular_number
      );

      // First, fetch context for UI indication
      try {
        const contextResponse = await fetch(
          `https://etlab-projects.pwc.in/sebi-web-scraper-backend/api/sebi-circular?sebi_circular_ref=${sebiRef}`,
          {
            method: "GET",
            headers: { "Content-Type": "application/json" },
          }
        );

        if (contextResponse.ok) {
          const contextData = await contextResponse.json();
          setSebiContext(contextData);
          console.log("Context loaded:", contextData);
        }
      } catch (contextError) {
        console.log("Context fetch failed, continuing with Q&A:", contextError);
      }

      // Use Q&A API for detailed response
      console.log(
        "Calling Q&A API with query:",
        currentQuery,
        "and reference:",
        sebiRef
      );
      const qaResponse = await fetchSebiQA(currentQuery, sebiRef);
      console.log("Q&A Response:", qaResponse);

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content:
          qaResponse.answer ||
          qaResponse.response ||
          qaResponse.data?.answer ||
          "Unable to generate response",
        timestamp: new Date(),
      };

      setChatMessages((prev) => [...prev, assistantMessage]);

      toast({
        title: "AI Response Generated",
        description: `Generated detailed response using ${sebiRef}${
          selectedDocument ? " (from current document)" : ""
        }`,
      });
    } catch (error) {
      console.error("Error generating response:", error);
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content:
          "I apologize, but I encountered an error while processing your request. Please ensure the SEBI circular reference is correct and try again.",
        timestamp: new Date(),
      };
      setChatMessages((prev) => [...prev, errorMessage]);

      toast({
        title: "Error",
        description:
          "Failed to process your message. Please check the SEBI reference and try again.",
        variant: "destructive",
      });
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Generate notification email content based on the selected document
  const generateNotificationEmail = () => {
    if (!selectedDocument) return { subject: "", body: "" };

    const subject = `URGENT: New SEBI Circular ${selectedDocument.original_metadata.circular_number} - Action Required`;

    // Extract key clauses
    const keyClauses = selectedDocument.key_clauses
      .map(
        (clause, idx) =>
          `${idx + 1}. ${clause.clause_title}\n   ${clause.clause_content}`
      )
      .join("\n\n");

    // Extract action items
    const actionItems = selectedDocument.actionable_items
      .map(
        (action, idx) =>
          `${idx + 1}. ${action.action_title}\n   Description: ${
            action.action_description
          }\n   Timeline: ${action.implementation_timeline}\n   Responsible: ${
            action.responsible_parties
          }`
      )
      .join("\n\n");

    const body = `Dear Team,

We have received a new SEBI circular that requires immediate attention and compliance action:

Circular Reference: ${selectedDocument.original_metadata.circular_number}
Circular Title: ${selectedDocument.original_metadata.link_text}
Date: ${selectedDocument.original_metadata.circular_date}
Department: ${selectedDocument.department}

DOCUMENT SUMMARY:
${selectedDocument.summary}

KEY REGULATORY CLAUSES:
${keyClauses}

REQUIRED ACTIONS:
${actionItems}

COMPLIANCE REQUIREMENTS:
Please review this circular thoroughly and ensure all required actions are implemented within the specified timelines. Any non-compliance may result in regulatory penalties.

For immediate queries, contact the compliance department.

Best regards,
Compliance Team`;

    return { subject, body };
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
            <p className="text-xl text-slate-600">
              Loading analysis results...
            </p>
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
            <p className="text-xl text-slate-600">
              No analysis results available
            </p>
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
    <div className="min-h-screen">
      {/* Modern Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-purple-50 via-white to-pink-50 dark:from-slate-900 dark:via-slate-800 dark:to-purple-950 mb-8">
        <div className="absolute inset-0">
          <div className="absolute top-10 left-10 w-64 h-64 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-pulse" />
          <div className="absolute top-20 right-20 w-64 h-64 bg-pink-400 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-pulse animation-delay-2000" />
        </div>

        <div className="relative max-w-7xl mx-auto px-6 py-12">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-2 flex items-center">
                <div className="p-2 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl mr-3">
                  <BarChart3 className="w-8 h-8 text-white" />
                </div>
                Document Analysis Intelligence
              </h1>
              <p className="text-slate-600 dark:text-slate-400 flex items-center">
                <Sparkles className="w-4 h-4 mr-2 text-purple-500 animate-pulse" />
                {documents.length} documents analyzed • AI-powered insights
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              className="bg-white/80 backdrop-blur hover:bg-white transition-all"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
          </div>
        </div>
      </div>

      {/* Modern Analytics Container */}
      <div className="relative max-w-7xl mx-auto px-6 py-12">
        {/* Floating Background Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-10 -left-4 w-96 h-96 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full opacity-5 blur-3xl animate-float" />
          <div className="absolute top-40 -right-8 w-80 h-80 bg-gradient-to-br from-blue-400 to-cyan-400 rounded-full opacity-5 blur-3xl animate-float-delayed" />
          <div className="absolute bottom-20 left-1/3 w-64 h-64 bg-gradient-to-br from-emerald-400 to-teal-400 rounded-full opacity-5 blur-3xl animate-blob" />
        </div>

        {/* Intelligence Analytics Dashboard */}
        <div className="relative mb-12 p-8 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 dark:border-slate-700/50 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 via-blue-500/10 to-pink-500/10" />
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-blue-500/20 to-transparent rounded-full blur-3xl" />

          <div className="relative">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-3xl font-bold text-slate-800 dark:text-white mb-2 flex items-center">
                  <div className="w-2 h-10 bg-gradient-to-b from-purple-500 to-pink-500 rounded-full mr-4" />
                  Intelligence Analytics
                </h3>
                <p className="text-slate-600 dark:text-slate-400 flex items-center">
                  <Sparkles className="w-4 h-4 mr-2 text-purple-500 animate-pulse" />
                  AI-powered document analysis results
                </p>
              </div>
              <div className="flex items-center space-x-2 px-4 py-2 bg-slate-50/80 dark:bg-slate-800/80 backdrop-blur rounded-xl">
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                  Live Analysis
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-2xl blur opacity-0 group-hover:opacity-100 transition-all duration-300" />
                <div className="relative p-6 bg-white/60 dark:bg-slate-800/60 backdrop-blur-xl rounded-2xl shadow-lg border border-white/30 dark:border-slate-700/50">
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-2 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl">
                      <FileText className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex space-x-1">
                      <div className="w-1 h-1 bg-blue-500 rounded-full animate-pulse" />
                      <div className="w-1 h-1 bg-cyan-500 rounded-full animate-pulse animation-delay-2000" />
                    </div>
                  </div>
                  <div className="text-3xl font-bold text-transparent bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text mb-1">
                    {metadata?.total_files}
                  </div>
                  <div className="text-sm font-medium text-slate-600 dark:text-slate-400">
                    Total Documents
                  </div>
                </div>
              </div>

              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/20 to-teal-500/20 rounded-2xl blur opacity-0 group-hover:opacity-100 transition-all duration-300" />
                <div className="relative p-6 bg-white/60 dark:bg-slate-800/60 backdrop-blur-xl rounded-2xl shadow-lg border border-white/30 dark:border-slate-700/50">
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-2 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-xl">
                      <Building2 className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex space-x-1">
                      <div className="w-1 h-1 bg-emerald-500 rounded-full animate-pulse" />
                      <div className="w-1 h-1 bg-teal-500 rounded-full animate-pulse animation-delay-2000" />
                    </div>
                  </div>
                  <div className="text-3xl font-bold text-transparent bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text mb-1">
                    {departments.length}
                  </div>
                  <div className="text-sm font-medium text-slate-600 dark:text-slate-400">
                    Departments
                  </div>
                </div>
              </div>

              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-2xl blur opacity-0 group-hover:opacity-100 transition-all duration-300" />
                <div className="relative p-6 bg-white/60 dark:bg-slate-800/60 backdrop-blur-xl rounded-2xl shadow-lg border border-white/30 dark:border-slate-700/50">
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-2 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl">
                      <Target className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex space-x-1">
                      <div className="w-1 h-1 bg-purple-500 rounded-full animate-pulse" />
                      <div className="w-1 h-1 bg-pink-500 rounded-full animate-pulse animation-delay-2000" />
                    </div>
                  </div>
                  <div className="text-3xl font-bold text-transparent bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text mb-1">
                    {documents.reduce(
                      (sum: number, doc: AnalysisDocument) =>
                        sum + doc.actionable_items.length,
                      0
                    )}
                  </div>
                  <div className="text-sm font-medium text-slate-600 dark:text-slate-400">
                    Action Items
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Smart Search & Filter Control */}
        <div className="relative mb-12 p-8 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl rounded-3xl shadow-xl border border-white/20 dark:border-slate-700/50">
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-blue-500/10 to-transparent rounded-full" />

          <div className="relative">
            <div className="mb-6">
              <h4 className="text-2xl font-bold text-slate-800 dark:text-white mb-2 flex items-center">
                <div className="w-2 h-8 bg-gradient-to-b from-blue-500 to-purple-500 rounded-full mr-4" />
                Smart Search & Filters
              </h4>
              <p className="text-slate-600 dark:text-slate-400">
                Advanced document discovery and filtering
              </p>
            </div>

            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex-1">
                <div className="relative group">
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-all duration-300" />
                  <div className="relative">
                    <Search className="w-5 h-5 absolute left-4 top-4 text-slate-400 group-hover:text-blue-500 transition-colors" />
                    <Input
                      placeholder="Search documents, summaries, or filenames..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-12 h-12 bg-white/80 dark:bg-slate-800/80 backdrop-blur border-white/30 dark:border-slate-700/50 rounded-2xl"
                    />
                  </div>
                </div>
              </div>
              <div className="md:w-80">
                <Select
                  value={departmentFilter}
                  onValueChange={setDepartmentFilter}
                >
                  <SelectTrigger className="h-12 bg-white/80 dark:bg-slate-800/80 backdrop-blur border-white/30 dark:border-slate-700/50 rounded-2xl">
                    <div className="flex items-center">
                      <Filter className="w-4 h-4 mr-2" />
                      <SelectValue placeholder="Filter by Department" />
                    </div>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Departments</SelectItem>
                    {departments
                      .filter((dept: string) => dept && dept.trim() !== "") // Filter out empty departments
                      .map((dept: string, index: number) => (
                        <SelectItem
                          key={`dept-${index}-${dept}`}
                          value={dept || `dept-${index}`}
                        >
                          {dept || "Unknown Department"}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </div>

        {/* Document Intelligence Grid */}
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <h4 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center">
              <div className="w-2 h-8 bg-gradient-to-b from-emerald-500 to-teal-500 rounded-full mr-4" />
              Document Intelligence Grid
            </h4>
            <div className="flex items-center space-x-2 px-4 py-2 bg-white/60 dark:bg-slate-800/60 backdrop-blur rounded-xl">
              <BarChart3 className="w-4 h-4 text-emerald-500" />
              <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                {filteredDocuments.length} Results
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
            {filteredDocuments.map(
              (document: AnalysisDocument, index: number) => (
                <div key={index} className="relative group">
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-purple-500/10 rounded-3xl blur opacity-0 group-hover:opacity-100 transition-all duration-500" />
                  <div className="relative p-6 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl rounded-3xl shadow-xl border border-white/20 dark:border-slate-700/50 cursor-pointer transform transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-purple-500/10 to-transparent rounded-full" />

                    <div className="relative">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <h5 className="text-lg font-semibold text-slate-800 dark:text-white mb-3 line-clamp-2">
                            {document.original_metadata.link_text}
                          </h5>
                          <div className="flex flex-wrap gap-2 mb-4">
                            <div className="px-3 py-1 bg-gradient-to-r from-blue-500 to-cyan-500 text-white text-xs font-medium rounded-full flex items-center">
                              <Building2 className="w-3 h-3 mr-1" />
                              {document.department}
                            </div>
                            <div className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-xs font-medium rounded-full flex items-center">
                              <Calendar className="w-3 h-3 mr-1" />
                              {document.original_metadata.circular_date}
                            </div>
                          </div>
                        </div>
                      </div>

                      <p className="text-sm text-slate-600 dark:text-slate-400 mb-6 line-clamp-3">
                        {document.summary}
                      </p>

                      <div className="space-y-4">
                        <div className="grid grid-cols-3 gap-4">
                          <div className="text-center p-3 bg-slate-50/80 dark:bg-slate-800/80 backdrop-blur rounded-xl">
                            <div className="text-lg font-bold text-blue-600 dark:text-blue-400">
                              {document.key_clauses.length}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">
                              Clauses
                            </div>
                          </div>
                          <div className="text-center p-3 bg-slate-50/80 dark:bg-slate-800/80 backdrop-blur rounded-xl">
                            <div className="text-lg font-bold text-purple-600 dark:text-purple-400">
                              {document.actionable_items.length}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">
                              Actions
                            </div>
                          </div>
                          <div className="text-center p-3 bg-slate-50/80 dark:bg-slate-800/80 backdrop-blur rounded-xl">
                            <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                              {document.key_metrics.length}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">
                              Metrics
                            </div>
                          </div>
                        </div>

                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full bg-white/80 dark:bg-slate-800/80 backdrop-blur border-white/30 dark:border-slate-700/50 hover:bg-gradient-to-r hover:from-blue-500 hover:to-purple-500 hover:text-white transition-all duration-300"
                          onClick={() => {
                            setSelectedDocument(document);
                            setChatMessages([]); // Clear chat when switching documents
                            setSebiContext(null); // Clear context
                          }}
                        >
                          <FileText className="w-4 h-4 mr-2" />
                          View Full Analysis
                          <Sparkles className="w-4 h-4 ml-2" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              )
            )}
          </div>

          {filteredDocuments.length === 0 && (
            <div className="relative p-12 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl rounded-3xl shadow-xl border border-white/20 dark:border-slate-700/50">
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-slate-500/10 to-transparent rounded-full" />
              <div className="relative text-center">
                <div className="p-4 bg-slate-100/80 dark:bg-slate-800/80 backdrop-blur rounded-2xl inline-block mb-4">
                  <Search className="w-12 h-12 text-slate-400" />
                </div>
                <h5 className="text-xl font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  No Documents Found
                </h5>
                <p className="text-slate-600 dark:text-slate-400 mb-6">
                  No documents match your current search criteria
                </p>
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearchQuery("");
                    setDepartmentFilter("all");
                  }}
                  className="bg-white/80 dark:bg-slate-800/80 backdrop-blur border-white/30 dark:border-slate-700/50 hover:bg-gradient-to-r hover:from-blue-500 hover:to-purple-500 hover:text-white transition-all duration-300"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Clear All Filters
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Document Detail Modal */}
      {selectedDocument && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-[9999] flex items-start justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full my-8">
            <div className="p-6 border-b border-slate-200 sticky top-0 bg-white rounded-t-lg">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-xl font-semibold mb-2">
                    {selectedDocument.original_metadata.link_text}
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="secondary">
                      {selectedDocument.department}
                    </Badge>
                    <Badge variant="outline">
                      {selectedDocument.original_metadata.circular_date}
                    </Badge>
                    <Badge variant="outline">
                      {selectedDocument.original_metadata.circular_number}
                    </Badge>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
                    onClick={() => setShowNotificationModal(true)}
                  >
                    <Send className="w-4 h-4 mr-2" />
                    Notify
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSelectedDocument(null);
                      setChatMessages([]); // Clear chat when closing document
                      setSebiContext(null); // Clear context
                    }}
                  >
                    Close
                  </Button>
                </div>
              </div>
            </div>

            <div className="p-6">
              <Tabs defaultValue="summary" className="w-full">
                <TabsList className="grid w-full grid-cols-6">
                  <TabsTrigger value="summary">Summary</TabsTrigger>
                  <TabsTrigger value="clauses">Key Clauses</TabsTrigger>
                  <TabsTrigger value="actions">Actions</TabsTrigger>
                  <TabsTrigger value="teams">Teams</TabsTrigger>
                  <TabsTrigger value="metrics">Metrics</TabsTrigger>
                  <TabsTrigger value="ai-chat">
                    <MessageCircle className="w-4 h-4 mr-1" />
                    AI Chat
                  </TabsTrigger>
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
                      <div>
                        <strong>Filename:</strong> {selectedDocument.filename}
                      </div>
                      <div>
                        <strong>Content Length:</strong>{" "}
                        {selectedDocument.content_length.toLocaleString()} chars
                      </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="clauses" className="mt-4">
                  <div className="space-y-4">
                    {selectedDocument.key_clauses.map((clause, idx) => (
                      <Card key={idx}>
                        <CardHeader>
                          <div className="flex items-start justify-between">
                            <CardTitle className="text-base">
                              {clause.clause_title}
                            </CardTitle>
                            <div className="flex gap-2">
                              <Badge
                                className={getComplianceBadgeColor(
                                  clause.compliance_level
                                )}
                              >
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
                              <h4 className="font-medium text-sm mb-1">
                                Clause Content
                              </h4>
                              <p className="text-sm text-slate-700">
                                {clause.clause_content}
                              </p>
                            </div>
                            <div>
                              <h4 className="font-medium text-sm mb-1">
                                Regulatory Impact
                              </h4>
                              <p className="text-sm text-slate-700">
                                {clause.regulatory_impact}
                              </p>
                            </div>
                            {clause.penalty_consequences !==
                              "Not Specified" && (
                              <div>
                                <h4 className="font-medium text-sm mb-1 text-red-700">
                                  <AlertTriangle className="w-3 h-3 inline mr-1" />
                                  Penalty Consequences
                                </h4>
                                <p className="text-sm text-red-700">
                                  {clause.penalty_consequences}
                                </p>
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
                          <div className="flex items-start justify-between">
                            <CardTitle className="text-base flex items-center">
                              <Target className="w-4 h-4 mr-2 text-blue-600" />
                              {action.action_title}
                            </CardTitle>
                            {(action as any).assigned_team && (
                              <Badge
                                variant="secondary"
                                className="bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 border-blue-200 dark:from-blue-900/20 dark:to-indigo-900/20 dark:text-blue-300 dark:border-blue-700"
                              >
                                <Users className="w-3 h-3 mr-1" />
                                {(action as any).assigned_team.name}
                              </Badge>
                            )}
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-3">
                            <p className="text-sm text-slate-700">
                              {action.action_description}
                            </p>

                            {(action as any).assigned_team && (
                              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-3 rounded-lg border border-blue-200 dark:border-blue-700">
                                <div className="flex items-center gap-2 mb-2">
                                  <Users className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                  <strong className="text-sm text-blue-800 dark:text-blue-200">
                                    Assigned Team
                                  </strong>
                                </div>
                                <div className="text-sm text-blue-700 dark:text-blue-300">
                                  <div>
                                    <strong>
                                      {(action as any).assigned_team.name}
                                    </strong>
                                  </div>
                                  <div className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                                    {(action as any).assigned_team.description}
                                  </div>
                                </div>
                              </div>
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                              <div>
                                <strong>Responsible Parties:</strong>
                                <br />
                                {action.responsible_parties}
                              </div>
                              <div>
                                <strong>Timeline:</strong>
                                <br />
                                <Badge variant="outline">
                                  <Clock className="w-3 h-3 mr-1" />
                                  {action.implementation_timeline}
                                </Badge>
                              </div>
                              <div>
                                <strong>Compliance Requirements:</strong>
                                <br />
                                {action.compliance_requirements}
                              </div>
                              <div>
                                <strong>Documentation Needed:</strong>
                                <br />
                                {action.documentation_needed}
                              </div>
                            </div>

                            <div>
                              <strong className="text-sm">
                                Monitoring Mechanism:
                              </strong>
                              <p className="text-sm text-slate-700 mt-1">
                                {action.monitoring_mechanism}
                              </p>
                            </div>

                            {action.non_compliance_consequences !==
                              "Not Specified" && (
                              <div>
                                <strong className="text-sm text-red-700">
                                  <Gavel className="w-3 h-3 inline mr-1" />
                                  Non-Compliance Consequences:
                                </strong>
                                <p className="text-sm text-red-700 mt-1">
                                  {action.non_compliance_consequences}
                                </p>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </TabsContent>

                <TabsContent value="teams" className="mt-4">
                  {currentDocumentId ? (
                    <TeamAssignmentPanel
                      documentId={currentDocumentId}
                      documentData={selectedDocument}
                    />
                  ) : (
                    <div className="flex items-center justify-center p-8">
                      <div className="text-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                        <p className="text-slate-600">
                          Initializing team assignment...
                        </p>
                      </div>
                    </div>
                  )}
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
                              <div>
                                <strong>Description:</strong>{" "}
                                {metric.metric_description}
                              </div>
                              <div>
                                <strong>Applicable Entities:</strong>{" "}
                                {metric.applicable_entities}
                              </div>
                              <div>
                                <strong>Calculation Method:</strong>{" "}
                                {metric.calculation_method}
                              </div>
                              <div>
                                <strong>Reporting Frequency:</strong>{" "}
                                {metric.reporting_frequency}
                              </div>
                              <div>
                                <strong>Threshold Significance:</strong>{" "}
                                {metric.threshold_significance}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="ai-chat" className="mt-4">
                  <div className="h-[600px] flex flex-col">
                    <div className="flex-1 overflow-y-auto bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-900 rounded-lg border">
                      <ScrollArea className="h-full p-3">
                        {chatMessages.length === 0 ? (
                          <div className="text-center py-8">
                            <div className="bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-blue-900/20 dark:to-indigo-900/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                              <Brain className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                            </div>
                            <h3 className="text-lg font-semibold mb-3 text-slate-800 dark:text-slate-200">
                              SEBI Regulatory Assistant
                            </h3>
                            <div className="max-w-md mx-auto space-y-2">
                              <p className="text-sm text-slate-600 dark:text-slate-300">
                                Get comprehensive analysis of SEBI circulars,
                                compliance requirements, and regulatory insights
                              </p>
                              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3 border border-blue-200 dark:border-blue-800/50">
                                <p className="text-xs text-blue-700 dark:text-blue-300 font-medium">
                                  Active Context:{" "}
                                  {selectedDocument?.original_metadata
                                    ?.circular_number ||
                                    "SEBI/HO/MIRSD/MIRSD-PoD/P/CIR/2025/118"}
                                </p>
                                <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                                  {selectedDocument
                                    ? "Analyzing the currently opened document"
                                    : "Provide a SEBI reference to analyze specific circulars"}
                                </p>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {chatMessages.map((message) => (
                              <div
                                key={message.id}
                                className={`flex ${
                                  message.role === "user"
                                    ? "justify-end"
                                    : "justify-start"
                                }`}
                              >
                                <div
                                  className={`max-w-2xl px-4 py-3 rounded-xl ${
                                    message.role === "user"
                                      ? "bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg"
                                      : "bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-lg border border-slate-200 dark:border-slate-700"
                                  }`}
                                >
                                  <div
                                    className={`text-sm leading-relaxed ${
                                      message.role === "assistant"
                                        ? "prose prose-sm dark:prose-invert max-w-none"
                                        : ""
                                    }`}
                                  >
                                    {message.role === "assistant" ? (
                                      <div
                                        dangerouslySetInnerHTML={{
                                          __html: message.content
                                            .replace(
                                              /## (.*)/g,
                                              '<h3 class="text-base font-semibold text-slate-900 dark:text-slate-100 mb-2 mt-4 first:mt-0">$1</h3>'
                                            )
                                            .replace(
                                              /\*\*(.*?)\*\*/g,
                                              '<strong class="font-semibold text-slate-900 dark:text-slate-100">$1</strong>'
                                            )
                                            .replace(
                                              /\*(.*?)\*/g,
                                              '<em class="italic">$1</em>'
                                            )
                                            .replace(
                                              /- (.*)/g,
                                              '<li class="ml-4 mb-1">$1</li>'
                                            )
                                            .replace(
                                              /(\n|^)([0-9]+\. .*)/g,
                                              '$1<div class="ml-4 mb-2">$2</div>'
                                            )
                                            .replace(/\n/g, "<br>"),
                                        }}
                                      />
                                    ) : (
                                      <span>{message.content}</span>
                                    )}
                                  </div>
                                  <div
                                    className={`text-xs mt-2 flex items-center ${
                                      message.role === "user"
                                        ? "text-blue-100"
                                        : "text-slate-500 dark:text-slate-400"
                                    }`}
                                  >
                                    <span>
                                      {message.timestamp.toLocaleTimeString()}
                                    </span>
                                    {message.role === "assistant" && (
                                      <>
                                        <span className="mx-2">•</span>
                                        <span>AI Assistant</span>
                                      </>
                                    )}
                                  </div>
                                </div>
                              </div>
                            ))}
                            {isChatLoading && (
                              <div className="flex justify-start">
                                <div className="max-w-2xl bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 rounded-xl px-4 py-3 shadow-lg border border-slate-200 dark:border-slate-700">
                                  <div className="flex items-center space-x-3">
                                    <div className="flex space-x-1">
                                      <div
                                        className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"
                                        style={{ animationDelay: "0ms" }}
                                      ></div>
                                      <div
                                        className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"
                                        style={{ animationDelay: "150ms" }}
                                      ></div>
                                      <div
                                        className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"
                                        style={{ animationDelay: "300ms" }}
                                      ></div>
                                    </div>
                                    <div className="flex-1">
                                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                                        Analyzing SEBI circular...
                                      </span>
                                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                        Processing regulatory context and
                                        generating comprehensive response
                                      </div>
                                    </div>
                                    <div className="relative">
                                      <div className="w-5 h-5 border-2 border-slate-300 dark:border-slate-600 rounded-full"></div>
                                      <div className="absolute top-0 left-0 w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}
                            <div ref={chatEndRef} />
                          </div>
                        )}
                      </ScrollArea>
                    </div>

                    <div className="mt-4 p-3 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700">
                      <div className="flex space-x-3">
                        <Textarea
                          value={chatInput}
                          onChange={(e) => setChatInput(e.target.value)}
                          onKeyPress={handleKeyPress}
                          placeholder="Ask about compliance requirements, action items, implementation timelines, or regulatory analysis..."
                          className="flex-1 resize-none text-sm bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-600 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-lg"
                          rows={2}
                          disabled={isChatLoading}
                        />
                        <Button
                          onClick={handleSendMessage}
                          disabled={!chatInput.trim() || isChatLoading}
                          className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg px-4 self-end"
                        >
                          {isChatLoading ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Send className="w-4 h-4" />
                          )}
                        </Button>
                      </div>
                    </div>

                    {sebiContext && (
                      <div className="mt-3 p-3 bg-gradient-to-r from-emerald-50 to-green-50 dark:from-emerald-900/20 dark:to-green-900/20 rounded-lg border border-emerald-200 dark:border-emerald-800/50 shadow-sm">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <div className="bg-emerald-100 dark:bg-emerald-900/30 p-1 rounded-full">
                              <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                            </div>
                            <div>
                              <span className="text-sm font-medium text-emerald-800 dark:text-emerald-200">
                                Context Active
                              </span>
                              <p className="text-xs text-emerald-700 dark:text-emerald-300">
                                {sebiContext.circular_number}
                              </p>
                            </div>
                          </div>
                          <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium px-2 py-1 bg-emerald-100 dark:bg-emerald-900/30 rounded-full">
                            Ready
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      )}

      {/* Notification Modal */}
      {showNotificationModal && selectedDocument && (
        <Dialog
          open={showNotificationModal}
          onOpenChange={setShowNotificationModal}
        >
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center space-x-2">
                <Send className="w-5 h-5 text-blue-600" />
                <span>Send Circular Notification</span>
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-6 py-4">
              {/* Document Reference */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800/50">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-blue-800 dark:text-blue-200 mb-1">
                      {selectedDocument.original_metadata.link_text}
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="secondary">
                        {selectedDocument.original_metadata.circular_number}
                      </Badge>
                      <Badge variant="outline">
                        {selectedDocument.original_metadata.circular_date}
                      </Badge>
                      <Badge variant="outline">
                        {selectedDocument.department}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>

              {/* Email Preview */}
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 block">
                    Email Subject
                  </label>
                  <Input
                    value={generateNotificationEmail().subject}
                    readOnly
                    className="bg-slate-50 dark:bg-slate-800"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 block">
                    Email Body
                  </label>
                  <Textarea
                    value={generateNotificationEmail().body}
                    readOnly
                    className="min-h-[400px] bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-700">
                <Button
                  variant="outline"
                  onClick={() => setShowNotificationModal(false)}
                >
                  Cancel
                </Button>
                <div className="flex items-center space-x-3">
                  <Button
                    variant="secondary"
                    onClick={() => {
                      const emailData = generateNotificationEmail();
                      navigator.clipboard.writeText(
                        `Subject: ${emailData.subject}\n\n${emailData.body}`
                      );
                      toast({
                        title: "Email Copied",
                        description:
                          "Email content has been copied to clipboard",
                      });
                    }}
                  >
                    <FileText className="w-4 h-4 mr-2" />
                    Copy to Clipboard
                  </Button>
                  <Button
                    className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
                    onClick={() => {
                      // Mock send functionality - in real app this would integrate with email service
                      toast({
                        title: "Notification Sent",
                        description:
                          "Circular notification has been sent to all team members",
                      });
                      setShowNotificationModal(false);
                    }}
                  >
                    <Send className="w-4 h-4 mr-2" />
                    Send Notification
                  </Button>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
