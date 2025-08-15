import { useQuery } from "@tanstack/react-query";
import { sebiApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RefreshCw } from "lucide-react";

export default function ApiHealth() {
  const { data: healthData, isLoading, refetch } = useQuery({
    queryKey: ["/"],
    queryFn: () => sebiApi.getHealth(),
    refetchInterval: false, // Disabled auto-refresh to prevent errors when API unavailable
    retry: false,
  });

  const isConnected = !isLoading && healthData;

  return (
    <div className="flex items-center space-x-4">
      <Badge className={isConnected ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"}>
        <div className={`w-2 h-2 rounded-full mr-2 ${isConnected ? "bg-emerald-500 animate-pulse" : "bg-red-500"}`} />
        {isConnected ? "API Connected" : "API Disconnected"}
      </Badge>
      <Button 
        variant="ghost" 
        size="sm"
        onClick={() => refetch()}
        disabled={isLoading}
      >
        <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
      </Button>
    </div>
  );
}
