import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { 
  Mail, 
  Users, 
  Send, 
  Calendar,
  Clock, 
  CheckCircle2, 
  XCircle,
  AlertCircle,
  FileText,
  Plus,
  Eye,
  Edit,
  Trash2,
  MessageSquare,
  Bell,
  Building2,
  UserPlus,
  Filter,
  Download,
  RefreshCw
} from "lucide-react";

// Notification form schemas
const notificationFormSchema = z.object({
  circularReference: z.string().min(1, "Circular reference is required"),
  circularTitle: z.string().min(1, "Circular title is required"),
  notificationType: z.enum(["email", "sms"]),
  templateId: z.string().optional(),
  customSubject: z.string().optional(),
  customBody: z.string().optional(),
  recipients: z.array(z.string()).min(1, "At least one recipient is required"),
  scheduledAt: z.string().optional(),
});

const recipientFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().optional(),
  type: z.enum(["team", "client", "external"]),
  organization: z.string().optional(),
  designation: z.string().optional(),
});

const templateFormSchema = z.object({
  name: z.string().min(1, "Template name is required"),
  type: z.enum(["email", "sms"]),
  subject: z.string().optional(),
  body: z.string().min(1, "Template body is required"),
});

type NotificationFormData = z.infer<typeof notificationFormSchema>;
type RecipientFormData = z.infer<typeof recipientFormSchema>;
type TemplateFormData = z.infer<typeof templateFormSchema>;

export default function Notifications() {
  const [activeTab, setActiveTab] = useState("send");
  const [selectedRecipients, setSelectedRecipients] = useState<string[]>([]);
  const [recipientFilter, setRecipientFilter] = useState<string>("all");
  const [notificationFilter, setNotificationFilter] = useState<string>("all");
  const { toast } = useToast();

  // Query for recipients
  const { data: recipients = [], refetch: refetchRecipients } = useQuery({
    queryKey: ['/api/notifications/recipients'],
  });

  // Query for templates
  const { data: templates = [], refetch: refetchTemplates } = useQuery({
    queryKey: ['/api/notifications/templates'],
  });

  // Static notification history data for SEBI circulars
  const staticNotifications = [
    {
      id: '1',
      circular_reference: 'SEBI/HO/MIRSD/POD-1/CIR/P/2024/163',
      circular_title: 'Extension of timeline for implementation of margin pledge/re-pledge circular',
      notification_type: 'email',
      status: 'sent',
      sent_at: '2024-08-20T14:30:00Z',
      recipients: ['Operations Team', 'Risk Management Team', 'Legal & Compliance Team'],
      subject: 'URGENT: SEBI Circular Implementation Timeline Extended - Action Required',
      created_at: '2024-08-20T14:25:00Z'
    },
    {
      id: '2',
      circular_reference: 'SEBI/HO/CFD/DCR2/CIR/P/2024/142',
      circular_title: 'Guidelines for Investment Advisers and Research Analysts',
      notification_type: 'email',
      status: 'sent',
      sent_at: '2024-08-15T09:45:00Z',
      recipients: ['Legal & Compliance Team', 'Executive Team'],
      subject: 'New SEBI Guidelines: Investment Advisers and Research Analysts Compliance Update',
      created_at: '2024-08-15T09:30:00Z'
    },
    {
      id: '3',
      circular_reference: 'SEBI/HO/MIRSD/CRD/CIR/P/2024/128',
      circular_title: 'Amendments to SEBI (Mutual Funds) Regulations, 1996',
      notification_type: 'email',
      status: 'sent',
      sent_at: '2024-08-10T16:20:00Z',
      recipients: ['Finance Team', 'Operations Team', 'Legal & Compliance Team'],
      subject: 'SEBI Mutual Funds Regulations Amendment - Compliance Review Required',
      created_at: '2024-08-10T16:15:00Z'
    },
    {
      id: '4',
      circular_reference: 'SEBI/HO/CDMRD/DMP/CIR/P/2024/156',
      circular_title: 'Framework for facilitating small value digital payments',
      notification_type: 'email',
      status: 'sent',
      sent_at: '2024-08-18T11:30:00Z',
      recipients: ['Operations Team', 'Finance Team'],
      subject: 'New Framework: Small Value Digital Payments - Implementation Guidelines',
      created_at: '2024-08-18T11:25:00Z'
    },
    {
      id: '5',
      circular_reference: 'SEBI/HO/MIRSD/POD-1/CIR/P/2024/147',
      circular_title: 'Risk management framework for clearing corporations',
      notification_type: 'email',
      status: 'sent',
      sent_at: '2024-08-12T13:45:00Z',
      recipients: ['Risk Management Team', 'Operations Team', 'Executive Team'],
      subject: 'Critical Update: Risk Management Framework for Clearing Corporations',
      created_at: '2024-08-12T13:40:00Z'
    },
    {
      id: '6',
      circular_reference: 'SEBI/HO/CFD/CMD1/CIR/P/2024/134',
      circular_title: 'Guidelines on disclosure of ESG related risks by listed entities',
      notification_type: 'email',
      status: 'pending',
      recipients: ['Legal & Compliance Team', 'Executive Team'],
      subject: 'ESG Risk Disclosure Guidelines - Action Plan Required',
      created_at: '2024-08-22T10:15:00Z'
    },
    {
      id: '7',
      circular_reference: 'SEBI/HO/DDHS/DDHS_RTAMB/P/CIR/2024/139',
      circular_title: 'Operational guidelines for Registrar and Transfer Agents',
      notification_type: 'email',
      status: 'sent',
      sent_at: '2024-08-14T15:30:00Z',
      recipients: ['Operations Team', 'Legal & Compliance Team'],
      subject: 'Updated RTA Operational Guidelines - Immediate Compliance Review',
      created_at: '2024-08-14T15:25:00Z'
    },
    {
      id: '8',
      circular_reference: 'SEBI/HO/MIRSD/POD-2/CIR/P/2024/151',
      circular_title: 'Framework for algorithmic trading by retail investors',
      notification_type: 'email',
      status: 'sent',
      sent_at: '2024-08-16T12:00:00Z',
      recipients: ['Operations Team', 'Risk Management Team', 'Legal & Compliance Team'],
      subject: 'New Algorithmic Trading Framework - Retail Investor Guidelines',
      created_at: '2024-08-16T11:55:00Z'
    }
  ];

  // Query for notifications history (now using static data as fallback)
  const { data: apiNotifications = [], refetch: refetchNotifications } = useQuery({
    queryKey: ['/api/notifications'],
  });

  // Combine static notifications with API notifications
  const notifications = apiNotifications.length > 0 ? apiNotifications : staticNotifications;

  // Query for SEBI documents
  const { data: documents = [] } = useQuery({
    queryKey: ['/api/analysis/results'],
  });

  // Create notification mutation
  const createNotificationMutation = useMutation({
    mutationFn: async (data: NotificationFormData & { documentId?: string }) => {
      const response = await fetch('/api/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to create notification');
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Notification Created",
        description: "Circular notification has been created successfully",
      });
      refetchNotifications();
      notificationForm.reset();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create notification",
        variant: "destructive",
      });
    }
  });

  // Create recipient mutation
  const createRecipientMutation = useMutation({
    mutationFn: async (data: RecipientFormData) => {
      const response = await fetch('/api/notifications/recipients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to create recipient');
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Recipient Added",
        description: "New recipient has been added successfully",
      });
      refetchRecipients();
      recipientForm.reset();
    },
  });

  // Create template mutation
  const createTemplateMutation = useMutation({
    mutationFn: async (data: TemplateFormData) => {
      const response = await fetch('/api/notifications/templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to create template');
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Template Created",
        description: "New notification template has been created",
      });
      refetchTemplates();
      templateForm.reset();
    },
  });

  // Forms
  const notificationForm = useForm<NotificationFormData>({
    resolver: zodResolver(notificationFormSchema),
    defaultValues: {
      notificationType: "email",
      recipients: [],
    },
  });

  // Function to fill form with sample data
  const fillSampleData = () => {
    notificationForm.setValue("circularReference", "SEBI/HO/MIRSD/MIRSD-PoD-1/P/CIR/2024/112");
    notificationForm.setValue("circularTitle", "Implementation of margin pledge and re-pledge mechanism for retail clients in Cash segment");
    notificationForm.setValue("notificationType", "email");
    notificationForm.setValue("customSubject", "URGENT: New SEBI Margin Requirements - Action Required");
    notificationForm.setValue("customBody", `Dear Team,

We have received a new SEBI circular regarding margin pledge and re-pledge mechanism implementation. This circular introduces important changes that require immediate attention:

Key Points:
• New margin requirements for retail clients in Cash segment
• Enhanced pledge mechanism for securities
• Updated compliance timelines and procedures
• Risk management protocol changes

Please review the attached circular and prepare implementation plan by end of this week. Schedule a compliance meeting to discuss the impact on our current operations.

For any queries, contact the compliance department immediately.

Best regards,
Compliance Team`);
    
    // Select first 2 recipients if available
    if (recipients && recipients.length > 0) {
      const sampleRecipientIds = (recipients as any[]).slice(0, 2).map((r: any) => r.id);
      setSelectedRecipients(sampleRecipientIds);
    }
  };

  const recipientForm = useForm<RecipientFormData>({
    resolver: zodResolver(recipientFormSchema),
    defaultValues: {
      type: "client",
    },
  });

  const templateForm = useForm<TemplateFormData>({
    resolver: zodResolver(templateFormSchema),
    defaultValues: {
      type: "email",
    },
  });

  // Filter recipients
  const filteredRecipients = (recipients as any[]).filter((recipient: any) => {
    if (recipientFilter === "all") return true;
    return recipient.type === recipientFilter;
  });

  // Filter notifications
  const filteredNotifications = (notifications as any[]).filter((notification: any) => {
    if (notificationFilter === "all") return true;
    return notification.status === notificationFilter;
  });

  const handleSendNotification = (data: NotificationFormData) => {
    createNotificationMutation.mutate({
      ...data,
      recipients: selectedRecipients,
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'sent': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'scheduled': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      case 'failed': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      case 'draft': return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getRecipientTypeColor = (type: string) => {
    switch (type) {
      case 'team': return 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400';
      case 'client': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      case 'external': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-3xl blur" />
        <div className="relative p-8 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl rounded-3xl shadow-xl border border-white/20 dark:border-slate-700/50">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl shadow-lg">
              <Bell className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-800 dark:text-white">
                Circular Notifications
              </h1>
              <p className="text-slate-600 dark:text-slate-300 mt-1">
                Send SEBI circular notifications to your team and clients
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 bg-white/50 dark:bg-slate-800/50 backdrop-blur">
          <TabsTrigger value="send" className="flex items-center space-x-2">
            <Send className="w-4 h-4" />
            <span>Send Notification</span>
          </TabsTrigger>
          <TabsTrigger value="recipients" className="flex items-center space-x-2">
            <Users className="w-4 h-4" />
            <span>Recipients</span>
          </TabsTrigger>
          <TabsTrigger value="templates" className="flex items-center space-x-2">
            <MessageSquare className="w-4 h-4" />
            <span>Templates</span>
          </TabsTrigger>
          <TabsTrigger value="history" className="flex items-center space-x-2">
            <Clock className="w-4 h-4" />
            <span>History</span>
          </TabsTrigger>
        </TabsList>

        {/* Send Notification Tab */}
        <TabsContent value="send">
          <Card className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl border-white/20 dark:border-slate-700/50">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Mail className="w-5 h-5" />
                <span>Create Circular Notification</span>
              </CardTitle>
              <CardDescription>
                Send notifications about SEBI circulars to your team and clients
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...notificationForm}>
                <form onSubmit={notificationForm.handleSubmit(handleSendNotification)} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={notificationForm.control}
                      name="circularReference"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Circular Reference</FormLabel>
                          <FormControl>
                            <Input placeholder="SEBI/HO/MIRSD/..." {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={notificationForm.control}
                      name="notificationType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Notification Type</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select type" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="email">Email</SelectItem>
                              <SelectItem value="sms">SMS</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={notificationForm.control}
                    name="circularTitle"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Circular Title</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter circular title..." {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={notificationForm.control}
                      name="customSubject"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email Subject (Optional)</FormLabel>
                          <FormControl>
                            <Input placeholder="Leave empty to use template..." {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={notificationForm.control}
                      name="templateId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Template (Optional)</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select template or write custom" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {(templates as any[]).map((template: any) => (
                                <SelectItem key={template.id} value={template.id}>
                                  {template.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={notificationForm.control}
                    name="customBody"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Message Body</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Enter your notification message..." 
                            rows={6}
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Recipients Selection */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <FormLabel>Select Recipients</FormLabel>
                      <div className="flex items-center space-x-2">
                        <Select value={recipientFilter} onValueChange={setRecipientFilter}>
                          <SelectTrigger className="w-40">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All Recipients</SelectItem>
                            <SelectItem value="team">Team Members</SelectItem>
                            <SelectItem value="client">Clients</SelectItem>
                            <SelectItem value="external">External</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    
                    <ScrollArea className="h-64 border rounded-lg p-4 bg-slate-50/50 dark:bg-slate-800/50">
                      <div className="space-y-2">
                        {filteredRecipients.map((recipient: any) => (
                          <div key={recipient.id} className="flex items-center space-x-3 p-3 rounded-lg hover:bg-white/50 dark:hover:bg-slate-700/50">
                            <Checkbox
                              checked={selectedRecipients.includes(recipient.id)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  setSelectedRecipients([...selectedRecipients, recipient.id]);
                                } else {
                                  setSelectedRecipients(selectedRecipients.filter(id => id !== recipient.id));
                                }
                              }}
                            />
                            <div className="flex-1">
                              <div className="flex items-center space-x-2">
                                <span className="font-medium">{recipient.name}</span>
                                <Badge className={getRecipientTypeColor(recipient.type)}>
                                  {recipient.type}
                                </Badge>
                              </div>
                              <div className="text-sm text-slate-600 dark:text-slate-400">
                                {recipient.email}
                                {recipient.organization && ` • ${recipient.organization}`}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                    
                    {selectedRecipients.length > 0 && (
                      <div className="text-sm text-slate-600 dark:text-slate-400">
                        {selectedRecipients.length} recipient(s) selected
                      </div>
                    )}
                  </div>

                  <div className="flex items-center space-x-4 pt-4">
                    <Button 
                      type="submit" 
                      disabled={createNotificationMutation.isPending || selectedRecipients.length === 0}
                      className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
                    >
                      <Send className="w-4 h-4 mr-2" />
                      {createNotificationMutation.isPending ? "Sending..." : "Send Notification"}
                    </Button>
                    <Button type="button" variant="outline" onClick={() => notificationForm.reset()}>
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Reset
                    </Button>
                    <Button type="button" variant="secondary" onClick={fillSampleData}>
                      <FileText className="w-4 h-4 mr-2" />
                      Fill Sample Data
                    </Button>
                    <Button type="button" variant="secondary" onClick={fillSampleData}>
                      <FileText className="w-4 h-4 mr-2" />
                      Fill Sample Data
                    </Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Recipients Tab */}
        <TabsContent value="recipients">
          <div className="space-y-6">
            <Card className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl border-white/20 dark:border-slate-700/50">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center space-x-2">
                      <Users className="w-5 h-5" />
                      <span>Notification Recipients</span>
                    </CardTitle>
                    <CardDescription>
                      Manage your team members and client contacts
                    </CardDescription>
                  </div>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button className="bg-gradient-to-r from-blue-500 to-purple-500">
                        <UserPlus className="w-4 h-4 mr-2" />
                        Add Recipient
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Add New Recipient</DialogTitle>
                        <DialogDescription>
                          Add a new team member or client to your notification list
                        </DialogDescription>
                      </DialogHeader>
                      <Form {...recipientForm}>
                        <form onSubmit={recipientForm.handleSubmit((data) => createRecipientMutation.mutate(data))} className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <FormField
                              control={recipientForm.control}
                              name="name"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Name</FormLabel>
                                  <FormControl>
                                    <Input placeholder="Full name" {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={recipientForm.control}
                              name="type"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Type</FormLabel>
                                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                      <SelectTrigger>
                                        <SelectValue />
                                      </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                      <SelectItem value="team">Team Member</SelectItem>
                                      <SelectItem value="client">Client</SelectItem>
                                      <SelectItem value="external">External</SelectItem>
                                    </SelectContent>
                                  </Select>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <FormField
                              control={recipientForm.control}
                              name="email"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Email</FormLabel>
                                  <FormControl>
                                    <Input type="email" placeholder="email@example.com" {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={recipientForm.control}
                              name="phone"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Phone (Optional)</FormLabel>
                                  <FormControl>
                                    <Input placeholder="+1234567890" {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <FormField
                              control={recipientForm.control}
                              name="organization"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Organization (Optional)</FormLabel>
                                  <FormControl>
                                    <Input placeholder="Company name" {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={recipientForm.control}
                              name="designation"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Designation (Optional)</FormLabel>
                                  <FormControl>
                                    <Input placeholder="Job title" {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>
                          <DialogFooter>
                            <Button type="submit" disabled={createRecipientMutation.isPending}>
                              {createRecipientMutation.isPending ? "Adding..." : "Add Recipient"}
                            </Button>
                          </DialogFooter>
                        </form>
                      </Form>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {(recipients as any[]).map((recipient: any) => (
                    <div key={recipient.id} className="flex items-center justify-between p-4 bg-slate-50/50 dark:bg-slate-800/50 rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg">
                          {recipient.type === 'team' ? (
                            <Users className="w-4 h-4 text-white" />
                          ) : recipient.type === 'client' ? (
                            <Building2 className="w-4 h-4 text-white" />
                          ) : (
                            <Mail className="w-4 h-4 text-white" />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="font-medium">{recipient.name}</span>
                            <Badge className={getRecipientTypeColor(recipient.type)}>
                              {recipient.type}
                            </Badge>
                          </div>
                          <div className="text-sm text-slate-600 dark:text-slate-400">
                            {recipient.email}
                            {recipient.organization && ` • ${recipient.organization}`}
                            {recipient.designation && ` • ${recipient.designation}`}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button variant="ghost" size="sm">
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Templates Tab */}
        <TabsContent value="templates">
          <Card className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl border-white/20 dark:border-slate-700/50">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center space-x-2">
                    <MessageSquare className="w-5 h-5" />
                    <span>Notification Templates</span>
                  </CardTitle>
                  <CardDescription>
                    Create reusable templates for common notifications
                  </CardDescription>
                </div>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button className="bg-gradient-to-r from-blue-500 to-purple-500">
                      <Plus className="w-4 h-4 mr-2" />
                      New Template
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Create Notification Template</DialogTitle>
                      <DialogDescription>
                        Create a reusable template for SEBI circular notifications
                      </DialogDescription>
                    </DialogHeader>
                    <Form {...templateForm}>
                      <form onSubmit={templateForm.handleSubmit((data) => createTemplateMutation.mutate(data))} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={templateForm.control}
                            name="name"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Template Name</FormLabel>
                                <FormControl>
                                  <Input placeholder="e.g., Circular Update Alert" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={templateForm.control}
                            name="type"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Type</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                  <FormControl>
                                    <SelectTrigger>
                                      <SelectValue />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    <SelectItem value="email">Email Template</SelectItem>
                                    <SelectItem value="sms">SMS Template</SelectItem>
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        <FormField
                          control={templateForm.control}
                          name="subject"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Subject (Email only)</FormLabel>
                              <FormControl>
                                <Input placeholder="New SEBI Circular: {{circularReference}}" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={templateForm.control}
                          name="body"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Template Body</FormLabel>
                              <FormControl>
                                <Textarea 
                                  rows={8}
                                  placeholder="Dear {{recipientName}},&#10;&#10;We would like to inform you about a new SEBI circular:&#10;&#10;Circular Reference: {{circularReference}}&#10;Title: {{circularTitle}}&#10;&#10;{{customMessage}}&#10;&#10;Please review this circular and take necessary action as required.&#10;&#10;Best regards,&#10;Compliance Team"
                                  {...field} 
                                />
                              </FormControl>
                              <div className="text-xs text-slate-500 mt-1">
                                Use {{circularReference}}, {{circularTitle}}, {{recipientName}} as placeholders
                              </div>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <DialogFooter>
                          <Button type="submit" disabled={createTemplateMutation.isPending}>
                            {createTemplateMutation.isPending ? "Creating..." : "Create Template"}
                          </Button>
                        </DialogFooter>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {(templates as any[]).map((template: any) => (
                  <div key={template.id} className="p-4 bg-slate-50/50 dark:bg-slate-800/50 rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <Badge variant="outline">{template.type}</Badge>
                        <span className="font-medium">{template.name}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button variant="ghost" size="sm">
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    {template.subject && (
                      <div className="text-sm text-slate-600 dark:text-slate-400 mb-2">
                        <strong>Subject:</strong> {template.subject}
                      </div>
                    )}
                    <div className="text-sm text-slate-600 dark:text-slate-400 line-clamp-3">
                      {template.body}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* History Tab */}
        <TabsContent value="history">
          <Card className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl border-white/20 dark:border-slate-700/50">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center space-x-2">
                    <Clock className="w-5 h-5" />
                    <span>Notification History</span>
                  </CardTitle>
                  <CardDescription>
                    Track all sent notifications and their delivery status
                  </CardDescription>
                </div>
                <div className="flex items-center space-x-2">
                  <Select value={notificationFilter} onValueChange={setNotificationFilter}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="sent">Sent</SelectItem>
                      <SelectItem value="scheduled">Scheduled</SelectItem>
                      <SelectItem value="failed">Failed</SelectItem>
                      <SelectItem value="draft">Draft</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button variant="outline" onClick={() => refetchNotifications()}>
                    <RefreshCw className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredNotifications.map((notification: any) => (
                  <div key={notification.id} className="p-4 bg-slate-50/50 dark:bg-slate-800/50 rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <Badge className={getStatusColor(notification.status)}>
                          {notification.status}
                        </Badge>
                        <span className="font-medium">{notification.circularTitle}</span>
                      </div>
                      <div className="flex items-center space-x-4 text-sm text-slate-600 dark:text-slate-400">
                        <div className="flex items-center space-x-1">
                          <Users className="w-4 h-4" />
                          <span>{notification.totalRecipients}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <CheckCircle2 className="w-4 h-4 text-green-500" />
                          <span>{notification.successfulDeliveries}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <XCircle className="w-4 h-4 text-red-500" />
                          <span>{notification.failedDeliveries}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-sm text-slate-600 dark:text-slate-400">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <strong>Circular:</strong> {notification.circularReference}
                        </div>
                        <div>
                          <strong>Sent:</strong> {notification.sentAt ? new Date(notification.sentAt).toLocaleString() : 'Not sent'}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                
                {filteredNotifications.length === 0 && (
                  <div className="text-center py-12 text-slate-500 dark:text-slate-400">
                    <AlertCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No notifications found</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}