import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { FileText, Workflow, GitBranch, Database, BarChart3, ArrowLeft, Home } from "lucide-react";
import workflowDiagram from "@assets/generated_images/SEBI_workflow_diagram_professional_1028fda5.png";

export default function Documentation() {
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Navigation Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex items-center space-x-4">
          <Link href="/">
            <Button variant="outline" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <FileText className="w-4 h-4 text-white" />
            </div>
            <h1 className="text-lg font-semibold text-slate-800">Documentation</h1>
          </div>
        </div>
      </header>

      <div className="container mx-auto p-6 space-y-8">
        {/* Header */}
        <div className="text-center space-y-4 mt-8">
          <h1 className="text-4xl font-bold text-slate-800">SEBI Document Processing System</h1>
          <p className="text-lg text-slate-600 max-w-3xl mx-auto">
            Comprehensive documentation for the SEBI Document Processing API and Multi-Agent Workflow System
          </p>
        </div>

      {/* Workflow Architecture */}
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-2">
            <Workflow className="w-6 h-6 text-blue-600" />
            <CardTitle className="text-2xl">LangGraph Multi-Agent System Architecture</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <p className="text-slate-600">
            The SEBI Document Processing System uses a sophisticated multi-agent architecture powered by LangGraph 
            to orchestrate document scraping, processing, and analysis workflows.
          </p>
          
          {/* Workflow Diagram */}
          <div className="bg-slate-50 p-6 rounded-lg">
            <h3 className="text-lg font-semibold mb-4 text-center">Workflow Process Flow</h3>
            <div className="flex justify-center">
              <img 
                src={workflowDiagram} 
                alt="LangGraph SEBI Document Processing Workflow"
                className="max-w-full h-auto rounded-lg shadow-lg"
              />
            </div>
          </div>

          {/* Process Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <GitBranch className="w-5 h-5 text-blue-600" />
                <h4 className="font-semibold text-blue-800">Web Scraping Agent</h4>
              </div>
              <p className="text-sm text-blue-700">
                Extracts PDF documents from SEBI website with metadata collection
              </p>
            </div>
            
            <div className="bg-orange-50 p-4 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <FileText className="w-5 h-5 text-orange-600" />
                <h4 className="font-semibold text-orange-800">Document Processing Agent</h4>
              </div>
              <p className="text-sm text-orange-700">
                Performs OCR, text extraction, and content validation
              </p>
            </div>
            
            <div className="bg-purple-50 p-4 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <BarChart3 className="w-5 h-5 text-purple-600" />
                <h4 className="font-semibold text-purple-800">Analysis Agent</h4>
              </div>
              <p className="text-sm text-purple-700">
                AI-powered document classification and content analysis
              </p>
            </div>
            
            <div className="bg-emerald-50 p-4 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <Database className="w-5 h-5 text-emerald-600" />
                <h4 className="font-semibold text-emerald-800">Finalize & Report</h4>
              </div>
              <p className="text-sm text-emerald-700">
                Generates comprehensive reports and stores results
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* System Features */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Key System Features</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h4 className="font-semibold text-slate-800">Multi-Agent Coordination</h4>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>• Autonomous agent communication</li>
                <li>• Parallel processing capabilities</li>
                <li>• Error handling and recovery</li>
                <li>• State persistence and checkpointing</li>
              </ul>
            </div>
            
            <div className="space-y-3">
              <h4 className="font-semibold text-slate-800">Document Processing</h4>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>• OCR and text extraction</li>
                <li>• Document classification</li>
                <li>• Content summarization</li>
                <li>• Metadata enrichment</li>
              </ul>
            </div>
            
            <div className="space-y-3">
              <h4 className="font-semibold text-slate-800">Real-time Monitoring</h4>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>• Live workflow status tracking</li>
                <li>• Progress indicators</li>
                <li>• Performance metrics</li>
                <li>• Error notifications</li>
              </ul>
            </div>
            
            <div className="space-y-3">
              <h4 className="font-semibold text-slate-800">API Integration</h4>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>• RESTful API endpoints</li>
                <li>• Real-time data access</li>
                <li>• Comprehensive result formats</li>
                <li>• Export capabilities</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Technical Specifications */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Technical Specifications</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary">LangGraph Framework</Badge>
            <Badge variant="secondary">Multi-Agent Architecture</Badge>
            <Badge variant="secondary">OCR Processing</Badge>
            <Badge variant="secondary">AI Classification</Badge>
            <Badge variant="secondary">Real-time APIs</Badge>
            <Badge variant="secondary">Document Analysis</Badge>
          </div>
          
          <Separator />
          
          <div className="text-sm text-slate-600 space-y-2">
            <p><strong>Supported Formats:</strong> PDF, DOC, DOCX, TXT</p>
            <p><strong>Processing Languages:</strong> English, Hindi, Regional Languages</p>
            <p><strong>Maximum File Size:</strong> 50MB per document</p>
            <p><strong>Concurrent Processing:</strong> Up to 10 documents simultaneously</p>
            <p><strong>Analysis Confidence:</strong> 85%+ accuracy for document classification</p>
          </div>
        </CardContent>
      </Card>
      </div>
    </div>
  );
}