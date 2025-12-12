import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { Cpu, ExternalLink, Loader2, Plus } from "lucide-react";
import { useState } from "react";
import { StarRating, StarRatingDisplay } from "@/components/star-rating";
import { EmptyState } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { insertTechEvaluationSchema, type InsertTechEvaluation, type TechEvaluation, TEAMS, TECH_CATEGORIES } from "@shared/schema";

const categoryColors: Record<string, string> = {
  "AI/ML": "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
  "Automation": "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  "Workflow": "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  "Analytics": "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  "Integration": "bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-300",
  "Security": "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  "Infrastructure": "bg-slate-100 text-slate-800 dark:bg-slate-900/30 dark:text-slate-300",
  "Other": "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300",
};

function TechEvalCard({ evaluation }: { evaluation: TechEvaluation }) {
  return (
    <Card className="flex flex-col" data-testid={`card-tech-${evaluation.id}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base font-medium leading-snug">
            {evaluation.toolName}
          </CardTitle>
          {evaluation.url && (
            <a
              href={evaluation.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-primary transition-colors flex-shrink-0"
              data-testid={`link-tech-${evaluation.id}`}
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Badge
            variant="secondary"
            className={`text-xs ${categoryColors[evaluation.category] || categoryColors["Other"]}`}
          >
            {evaluation.category}
          </Badge>
          <StarRatingDisplay value={evaluation.rating} />
        </div>
      </CardHeader>
      <CardContent className="flex-1 pb-3">
        <p className="text-sm text-muted-foreground line-clamp-3">
          {evaluation.description}
        </p>
      </CardContent>
      <CardFooter className="pt-0 text-xs text-muted-foreground">
        <span>
          {evaluation.employeeName} • {evaluation.team} • {format(new Date(evaluation.submittedAt), "MMM d")}
        </span>
      </CardFooter>
    </Card>
  );
}

function AddTechEvalDialog({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();

  const form = useForm<InsertTechEvaluation>({
    resolver: zodResolver(insertTechEvaluationSchema),
    defaultValues: {
      employeeName: "",
      team: undefined,
      toolName: "",
      description: "",
      url: "",
      category: undefined,
      rating: 3,
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: InsertTechEvaluation) => {
      const response = await apiRequest("POST", "/api/tech-evaluations", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Evaluation submitted!",
        description: "Your tech evaluation has been recorded.",
      });
      form.reset();
      setOpen(false);
      queryClient.invalidateQueries({ queryKey: ["/api/tech-evaluations"] });
    },
    onError: (error) => {
      toast({
        title: "Submission failed",
        description: error.message || "Please try again later.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertTechEvaluation) => {
    mutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Tech Evaluation</DialogTitle>
          <DialogDescription>
            Evaluate a new AI tool, automation platform, or emerging technology
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="employeeName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Your Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Full name" {...field} data-testid="input-eval-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="team"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Team</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-eval-team">
                          <SelectValue placeholder="Select team" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {TEAMS.map((team) => (
                          <SelectItem key={team} value={team}>
                            {team}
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
              control={form.control}
              name="toolName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tool / Technology Name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., ChatGPT, Zapier, n8n"
                      className="font-mono"
                      {...field}
                      data-testid="input-tool-name"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-category">
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {TECH_CATEGORIES.map((cat) => (
                          <SelectItem key={cat} value={cat}>
                            {cat}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="rating"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Rating</FormLabel>
                    <FormControl>
                      <div className="pt-1">
                        <StarRating
                          value={field.value}
                          onChange={field.onChange}
                          size="lg"
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="url"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>URL (Optional)</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="https://..."
                      className="font-mono text-sm"
                      {...field}
                      data-testid="input-url"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description & Notes</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Describe the tool, its use cases, pros/cons, and your evaluation notes..."
                      className="min-h-24 resize-y"
                      {...field}
                      data-testid="textarea-description"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button
              type="submit"
              disabled={mutation.isPending}
              className="w-full"
              data-testid="button-submit-eval"
            >
              {mutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Submitting...
                </>
              ) : (
                "Submit Evaluation"
              )}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export default function TechEvaluations() {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const { data: evaluations, isLoading } = useQuery<TechEvaluation[]>({
    queryKey: ["/api/tech-evaluations"],
  });

  const filteredEvaluations = evaluations?.filter(
    (e) => selectedCategory === "all" || e.category === selectedCategory
  ) || [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Tech Evaluations</h1>
          <p className="text-muted-foreground mt-1">
            Browse and submit evaluations of emerging technologies
          </p>
        </div>
        <AddTechEvalDialog>
          <Button data-testid="button-add-evaluation">
            <Plus className="w-4 h-4 mr-2" />
            Add Evaluation
          </Button>
        </AddTechEvalDialog>
      </div>

      <div className="flex items-center gap-4">
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="w-48" data-testid="select-category-filter">
            <SelectValue placeholder="Filter by category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {TECH_CATEGORIES.map((cat) => (
              <SelectItem key={cat} value={cat}>
                {cat}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <span className="text-sm text-muted-foreground">
          {filteredEvaluations.length} evaluation{filteredEvaluations.length !== 1 ? "s" : ""}
        </span>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-32" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredEvaluations.length === 0 ? (
        <EmptyState
          icon={Cpu}
          title="No tech evaluations yet"
          description="Be the first to evaluate an emerging technology, AI tool, or automation platform."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredEvaluations.map((evaluation) => (
            <TechEvalCard key={evaluation.id} evaluation={evaluation} />
          ))}
        </div>
      )}
    </div>
  );
}
