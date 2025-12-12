import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { format, startOfWeek, addDays } from "date-fns";
import { ClipboardCheck, Loader2, Plus, Trash2, Lightbulb } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { insertWeeklyCheckInSchema, TEAMS, TECH_CATEGORIES } from "@shared/schema";
import { StarRating } from "@/components/star-rating";
import { Separator } from "@/components/ui/separator";

function getWeekOptions() {
  const options = [];
  const today = new Date();
  for (let i = 0; i < 8; i++) {
    const weekStart = startOfWeek(addDays(today, -i * 7), { weekStartsOn: 1 });
    options.push({
      value: format(weekStart, "yyyy-MM-dd"),
      label: `Week of ${format(weekStart, "MMM d, yyyy")}`,
    });
  }
  return options;
}

const toolEvaluationSchema = z.object({
  toolName: z.string().min(1, "Tool name is required"),
  category: z.string().min(1, "Category is required"),
  description: z.string().min(1, "Description is required"),
  url: z.string().optional(),
  rating: z.number().min(1).max(5),
});

const formSchema = insertWeeklyCheckInSchema.extend({
  toolEvaluations: z.array(toolEvaluationSchema).optional(),
});

type FormData = z.infer<typeof formSchema>;

export default function SubmitUpdate() {
  const { toast } = useToast();
  const weekOptions = getWeekOptions();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      employeeName: "",
      team: undefined,
      weekOf: weekOptions[0].value,
      accomplishments: "",
      upcomingGoals: "",
      blockers: "",
      toolEvaluations: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "toolEvaluations",
  });

  const checkInMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const { toolEvaluations, ...checkInData } = data;
      
      const checkInResponse = await apiRequest("POST", "/api/check-ins", checkInData);
      const checkIn = await checkInResponse.json();

      if (toolEvaluations && toolEvaluations.length > 0) {
        for (const tool of toolEvaluations) {
          await apiRequest("POST", "/api/tech-evaluations", {
            ...tool,
            employeeName: data.employeeName,
            team: data.team,
          });
        }
      }

      return checkIn;
    },
    onSuccess: () => {
      toast({
        title: "Check-in submitted!",
        description: "Your weekly status update has been recorded.",
      });
      form.reset({
        employeeName: "",
        team: undefined,
        weekOf: weekOptions[0].value,
        accomplishments: "",
        upcomingGoals: "",
        blockers: "",
        toolEvaluations: [],
      });
      queryClient.invalidateQueries({ queryKey: ["/api/check-ins"] });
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

  const onSubmit = (data: FormData) => {
    checkInMutation.mutate(data);
  };

  const addToolEvaluation = () => {
    append({
      toolName: "",
      category: "",
      description: "",
      url: "",
      rating: 3,
    });
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold">Submit Weekly Update</h1>
        <p className="text-muted-foreground mt-1">
          Share your accomplishments, goals, blockers, and any tools you evaluated
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ClipboardCheck className="w-5 h-5 text-primary" />
            Weekly Check-in Form
          </CardTitle>
          <CardDescription>
            Complete this form to submit your weekly status update. All fields except blockers and tool evaluations are required.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="employeeName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Your Name</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter your full name"
                          {...field}
                          data-testid="input-employee-name"
                        />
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
                      <FormLabel>Team / Department</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-team">
                            <SelectValue placeholder="Select your team" />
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
                name="weekOf"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Week Of</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-week">
                          <SelectValue placeholder="Select week" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {weekOptions.map((week) => (
                          <SelectItem key={week.value} value={week.value}>
                            {week.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Select the week this update covers
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="accomplishments"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Accomplishments</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="What did you accomplish this week? List your key achievements, completed tasks, and milestones..."
                        className="min-h-32 resize-y"
                        {...field}
                        data-testid="textarea-accomplishments"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="upcomingGoals"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Upcoming Goals</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="What are your goals for next week? What tasks and projects will you focus on?"
                        className="min-h-32 resize-y"
                        {...field}
                        data-testid="textarea-goals"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="blockers"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Blockers (Optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Are there any blockers or challenges preventing progress? Leave blank if none."
                        className="min-h-24 resize-y"
                        {...field}
                        data-testid="textarea-blockers"
                      />
                    </FormControl>
                    <FormDescription>
                      Describe any obstacles that need attention from leadership
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Separator className="my-6" />

              <div className="space-y-4">
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <div className="flex items-center gap-2">
                    <Lightbulb className="w-5 h-5 text-primary" />
                    <h3 className="font-medium">New Tools or Technologies Evaluated</h3>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addToolEvaluation}
                    data-testid="button-add-tool"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Add Tool
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground">
                  Share any AI tools, automation platforms, or emerging technologies you explored this week (optional)
                </p>

                {fields.length === 0 ? (
                  <div className="text-center py-8 border border-dashed rounded-md bg-muted/20">
                    <Lightbulb className="w-8 h-8 mx-auto text-muted-foreground/50 mb-2" />
                    <p className="text-sm text-muted-foreground">
                      No tools evaluated this week? Click "Add Tool" above if you have any to share.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {fields.map((field, index) => (
                      <Card key={field.id} className="relative">
                        <CardContent className="pt-6">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="absolute top-2 right-2"
                            onClick={() => remove(index)}
                            data-testid={`button-remove-tool-${index}`}
                          >
                            <Trash2 className="w-4 h-4 text-muted-foreground" />
                          </Button>

                          <div className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <FormField
                                control={form.control}
                                name={`toolEvaluations.${index}.toolName`}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Tool Name</FormLabel>
                                    <FormControl>
                                      <Input
                                        placeholder="e.g., ChatGPT, Cursor AI"
                                        {...field}
                                        data-testid={`input-tool-name-${index}`}
                                      />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />

                              <FormField
                                control={form.control}
                                name={`toolEvaluations.${index}.category`}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Category</FormLabel>
                                    <Select onValueChange={field.onChange} value={field.value}>
                                      <FormControl>
                                        <SelectTrigger data-testid={`select-category-${index}`}>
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
                            </div>

                            <FormField
                              control={form.control}
                              name={`toolEvaluations.${index}.description`}
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Short Description</FormLabel>
                                  <FormControl>
                                    <Textarea
                                      placeholder="Brief description of the tool and your experience..."
                                      className="min-h-20 resize-y"
                                      {...field}
                                      data-testid={`textarea-description-${index}`}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <FormField
                                control={form.control}
                                name={`toolEvaluations.${index}.url`}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Link (Optional)</FormLabel>
                                    <FormControl>
                                      <Input
                                        placeholder="https://..."
                                        {...field}
                                        data-testid={`input-url-${index}`}
                                      />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />

                              <FormField
                                control={form.control}
                                name={`toolEvaluations.${index}.rating`}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Your Rating</FormLabel>
                                    <FormControl>
                                      <StarRating
                                        value={field.value}
                                        onChange={field.onChange}
                                        data-testid={`rating-tool-${index}`}
                                      />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>

              <Button
                type="submit"
                disabled={checkInMutation.isPending}
                className="w-full sm:w-auto"
                data-testid="button-submit-checkin"
              >
                {checkInMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  "Submit Check-in"
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
