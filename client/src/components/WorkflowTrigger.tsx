import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { z } from "zod";
import { sebiApi } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Loader2, Play, Info } from "lucide-react";

const workflowFormSchema = z.object({
  pageNumbers: z.string().optional(),
  downloadFolder: z.string().optional(),
  saveResults: z.boolean().default(true),
});

type WorkflowFormData = z.infer<typeof workflowFormSchema>;

interface WorkflowTriggerProps {
  onSuccess: (taskId: string) => void;
}

export default function WorkflowTrigger({ onSuccess }: WorkflowTriggerProps) {
  const { toast } = useToast();
  
  const form = useForm<WorkflowFormData>({
    resolver: zodResolver(workflowFormSchema),
    defaultValues: {
      pageNumbers: "",
      downloadFolder: "",
      saveResults: true,
    },
  });

  const triggerWorkflowMutation = useMutation({
    mutationFn: async (data: WorkflowFormData) => {
      const pageNumbers = data.pageNumbers
        ? data.pageNumbers.split(",").map(p => parseInt(p.trim())).filter(p => !isNaN(p) && p > 0)
        : undefined;

      const payload = {
        page_numbers: pageNumbers,
        download_folder: data.downloadFolder || undefined,
        save_results: data.saveResults,
      };
      
      console.log('Sending workflow payload:', payload);
      const result = await sebiApi.triggerWorkflow(payload);
      console.log('Workflow response:', result);
      return result;
    },
    onSuccess: (result) => {
      console.log('Workflow started successfully:', result);
      toast({
        title: "Workflow Started",
        description: `Task ${result.task_id} has been initiated successfully.`,
      });
      onSuccess(result.task_id);
      form.reset();
    },
    onError: (error) => {
      console.error('Workflow error:', error);
      toast({
        title: "Workflow Failed",
        description: error.message || "Failed to start workflow. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: WorkflowFormData) => {
    triggerWorkflowMutation.mutate(data);
  };

  return (
    <Card className="mb-8">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl">Start New Workflow</CardTitle>
            <CardDescription>Configure and trigger SEBI document processing workflow</CardDescription>
          </div>
          <div className="flex items-center space-x-2 text-sm text-slate-500">
            <Info className="w-4 h-4" />
            <span>Base URL: <code className="bg-slate-100 px-2 py-1 rounded">http://localhost:5000</code></span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FormField
              control={form.control}
              name="pageNumbers"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Page Numbers</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="e.g., 1,2,3 or 1-5" 
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>Leave empty for all pages</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="downloadFolder"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Download Folder</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="my_custom_folder" 
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>Optional custom folder name</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-4">
              <FormField
                control={form.control}
                name="saveResults"
                render={({ field }) => (
                  <FormItem className="flex items-center justify-between">
                    <FormLabel>Save Results</FormLabel>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              
              <Button 
                type="submit" 
                className="w-full"
                disabled={triggerWorkflowMutation.isPending}
              >
                {triggerWorkflowMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Starting...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 mr-2" />
                    Start Workflow
                  </>
                )}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
