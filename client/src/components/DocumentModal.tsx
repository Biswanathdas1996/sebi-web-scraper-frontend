import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Download, FolderOutput } from "lucide-react";
import type { DocumentDetail } from "@/types/sebi";

interface DocumentModalProps {
  document: DocumentDetail | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function DocumentModal({ document, isOpen, onClose }: DocumentModalProps) {
  if (!document) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Document Details</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-slate-800 mb-3">Document Information</h4>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-slate-500">Filename:</dt>
                  <dd className="font-medium">{document.filename}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">File Size:</dt>
                  <dd>{document.fileSize}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">Pages:</dt>
                  <dd>{document.pageCount}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">Language:</dt>
                  <dd>{document.language}</dd>
                </div>
              </dl>
            </div>
            
            <div>
              <h4 className="font-medium text-slate-800 mb-3">Analysis Results</h4>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-slate-500">Document Type:</dt>
                  <dd className="font-medium">{document.documentType}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">Category:</dt>
                  <dd>{document.category}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">Confidence:</dt>
                  <dd>{document.confidence}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">Processing Time:</dt>
                  <dd>{document.processingTime}</dd>
                </div>
              </dl>
            </div>
          </div>

          <div>
            <h4 className="font-medium text-slate-800 mb-3">Content Summary</h4>
            <p className="text-sm text-slate-600">{document.contentSummary}</p>
          </div>

          <div>
            <h4 className="font-medium text-slate-800 mb-3">Key Topics</h4>
            <div className="flex flex-wrap gap-2">
              {document.keyTopics.map((topic, index) => (
                <Badge key={index} variant="secondary" className="bg-blue-100 text-blue-800">
                  {topic}
                </Badge>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-end space-x-3 pt-4 border-t border-slate-200">
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Download PDF
          </Button>
          <Button>
            <FolderOutput className="w-4 h-4 mr-2" />
            Export Analysis
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
