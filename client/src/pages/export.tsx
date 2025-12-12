import { useState } from "react";
import { format, subDays, startOfWeek } from "date-fns";
import { Download, FileSpreadsheet, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

export default function Export() {
  const { toast } = useToast();
  const [dateRange, setDateRange] = useState({
    start: format(subDays(new Date(), 30), "yyyy-MM-dd"),
    end: format(new Date(), "yyyy-MM-dd"),
  });
  const [isExporting, setIsExporting] = useState<string | null>(null);

  const handleExport = async (type: "check-ins" | "tech-evaluations") => {
    setIsExporting(type);
    try {
      const params = new URLSearchParams({
        startDate: dateRange.start,
        endDate: dateRange.end,
      });
      
      const response = await fetch(`/api/export/${type}?${params}`);
      
      if (!response.ok) {
        throw new Error("Export failed");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `sps-${type}-${dateRange.start}-to-${dateRange.end}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "Export complete",
        description: `Your ${type.replace("-", " ")} CSV has been downloaded.`,
      });
    } catch (error) {
      toast({
        title: "Export failed",
        description: "There was an error exporting the data. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsExporting(null);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Export Data</h1>
        <p className="text-muted-foreground mt-1">
          Download CSV files for reporting and analytics
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            Date Range
          </CardTitle>
          <CardDescription>
            Select the date range for your export
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="start-date">Start Date</Label>
              <Input
                id="start-date"
                type="date"
                value={dateRange.start}
                onChange={(e) =>
                  setDateRange((prev) => ({ ...prev, start: e.target.value }))
                }
                data-testid="input-start-date"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="end-date">End Date</Label>
              <Input
                id="end-date"
                type="date"
                value={dateRange.end}
                onChange={(e) =>
                  setDateRange((prev) => ({ ...prev, end: e.target.value }))
                }
                data-testid="input-end-date"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <FileSpreadsheet className="w-5 h-5 text-primary" />
              Weekly Check-ins
            </CardTitle>
            <CardDescription>
              Export all weekly status updates including accomplishments, goals, and blockers
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={() => handleExport("check-ins")}
              disabled={isExporting !== null}
              className="w-full"
              data-testid="button-export-checkins"
            >
              {isExporting === "check-ins" ? (
                "Exporting..."
              ) : (
                <>
                  <Download className="w-4 h-4 mr-2" />
                  Export Check-ins CSV
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <FileSpreadsheet className="w-5 h-5 text-primary" />
              Tech Evaluations
            </CardTitle>
            <CardDescription>
              Export all technology evaluations including ratings, categories, and descriptions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={() => handleExport("tech-evaluations")}
              disabled={isExporting !== null}
              className="w-full"
              data-testid="button-export-evaluations"
            >
              {isExporting === "tech-evaluations" ? (
                "Exporting..."
              ) : (
                <>
                  <Download className="w-4 h-4 mr-2" />
                  Export Evaluations CSV
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-muted/30">
        <CardContent className="p-6">
          <h3 className="font-medium mb-2">Export Information</h3>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>CSV files can be opened in Excel, Google Sheets, or any spreadsheet application</li>
            <li>Exports include all submissions within the selected date range</li>
            <li>Data is filtered by submission date, not the "week of" field</li>
            <li>For analytics dashboards, integrate exported data with your BI tools</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
