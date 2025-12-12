import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { format, startOfWeek, addDays } from "date-fns";
import { ClipboardCheck, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { insertWeeklyCheckInSchema, type InsertWeeklyCheckIn, TEAMS } from "@shared/schema";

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

export default function SubmitUpdate() {
  const { toast } = useToast();
  const weekOptions = getWeekOptions();

  const form = useForm<InsertWeeklyCheckIn>({
    resolver: zodResolver(insertWeeklyCheckInSchema),
    defaultValues: {
      employeeName: "",
      team: undefined,
      weekOf: weekOptions[0].value,
      accomplishments: "",
      upcomingGoals: "",
      blockers: "",
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: InsertWeeklyCheckIn) => {
      const response = await apiRequest("POST", "/api/check-ins", data);
      return response.json();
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
      });
      queryClient.invalidateQueries({ queryKey: ["/api/check-ins"] });
    },
    onError: (error) => {
      toast({
        title: "Submission failed",
        description: error.message || "Please try again later.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertWeeklyCheckIn) => {
    mutation.mutate(data);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold">Submit Weekly Update</h1>
        <p className="text-muted-foreground mt-1">
          Share your accomplishments, goals, and blockers for the week
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ClipboardCheck className="w-5 h-5 text-primary" />
            Weekly Check-in Form
          </CardTitle>
          <CardDescription>
            Complete this form to submit your weekly status update. All fields except blockers are required.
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

              <Button
                type="submit"
                disabled={mutation.isPending}
                className="w-full sm:w-auto"
                data-testid="button-submit-checkin"
              >
                {mutation.isPending ? (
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
