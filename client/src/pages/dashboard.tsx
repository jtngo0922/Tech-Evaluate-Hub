import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { ClipboardList, Cpu, Users, Star, ChevronDown, ChevronUp } from "lucide-react";
import { useState, Fragment } from "react";
import { MetricCard } from "@/components/metric-card";
import { EmptyState } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { WeeklyCheckIn, TechEvaluation } from "@shared/schema";
import { TEAMS } from "@shared/schema";

export default function Dashboard() {
  const [selectedTeam, setSelectedTeam] = useState<string>("all");
  const [expandedRow, setExpandedRow] = useState<number | null>(null);

  const { data: checkIns, isLoading: checkInsLoading } = useQuery<WeeklyCheckIn[]>({
    queryKey: ["/api/check-ins"],
  });

  const { data: techEvals, isLoading: techEvalsLoading } = useQuery<TechEvaluation[]>({
    queryKey: ["/api/tech-evaluations"],
  });

  const filteredCheckIns = checkIns?.filter(
    (c) => selectedTeam === "all" || c.team === selectedTeam
  ) || [];

  const uniqueTeams = new Set(checkIns?.map((c) => c.team) || []);
  const averageRating = techEvals?.length
    ? (techEvals.reduce((sum, t) => sum + t.rating, 0) / techEvals.length).toFixed(1)
    : "0.0";

  const thisWeekCheckIns = checkIns?.filter((c) => {
    const weekOf = new Date(c.weekOf);
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    return weekOf >= startOfWeek;
  }).length || 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Overview of weekly check-ins and tech evaluations across teams
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {checkInsLoading || techEvalsLoading ? (
          <>
            {[1, 2, 3, 4].map((i) => (
              <Card key={i}>
                <CardContent className="p-6">
                  <Skeleton className="h-16" />
                </CardContent>
              </Card>
            ))}
          </>
        ) : (
          <>
            <MetricCard
              title="This Week's Check-ins"
              value={thisWeekCheckIns}
              icon={ClipboardList}
              description="Submissions this week"
            />
            <MetricCard
              title="Total Tech Evaluations"
              value={techEvals?.length || 0}
              icon={Cpu}
              description="Tools evaluated"
            />
            <MetricCard
              title="Active Teams"
              value={uniqueTeams.size}
              icon={Users}
              description="Teams reporting"
            />
            <MetricCard
              title="Avg Tech Rating"
              value={averageRating}
              icon={Star}
              description="Out of 5.0 stars"
            />
          </>
        )}
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-4">
          <CardTitle className="text-lg font-medium">Recent Check-ins</CardTitle>
          <Select value={selectedTeam} onValueChange={setSelectedTeam}>
            <SelectTrigger className="w-48" data-testid="select-team-filter">
              <SelectValue placeholder="Filter by team" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Teams</SelectItem>
              {TEAMS.map((team) => (
                <SelectItem key={team} value={team}>
                  {team}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent>
          {checkInsLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16" />
              ))}
            </div>
          ) : filteredCheckIns.length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              title="No check-ins yet"
              description="When team members submit their weekly updates, they'll appear here."
            />
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[180px]">Employee</TableHead>
                    <TableHead className="w-[140px]">Team</TableHead>
                    <TableHead className="w-[120px]">Week Of</TableHead>
                    <TableHead>Accomplishments</TableHead>
                    <TableHead className="w-[80px]">Details</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCheckIns.slice(0, 10).map((checkIn) => (
                    <Fragment key={checkIn.id}>
                      <TableRow data-testid={`row-checkin-${checkIn.id}`}>
                        <TableCell className="font-medium">{checkIn.employeeName}</TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="text-xs">
                            {checkIn.team}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {format(new Date(checkIn.weekOf), "MMM d, yyyy")}
                        </TableCell>
                        <TableCell className="max-w-md truncate">
                          {checkIn.accomplishments}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                              setExpandedRow(expandedRow === checkIn.id ? null : checkIn.id)
                            }
                            data-testid={`button-expand-${checkIn.id}`}
                          >
                            {expandedRow === checkIn.id ? (
                              <ChevronUp className="w-4 h-4" />
                            ) : (
                              <ChevronDown className="w-4 h-4" />
                            )}
                          </Button>
                        </TableCell>
                      </TableRow>
                      {expandedRow === checkIn.id && (
                        <TableRow>
                          <TableCell colSpan={5} className="bg-muted/30">
                            <div className="p-4 space-y-4">
                              <div>
                                <h4 className="text-sm font-medium mb-1">Accomplishments</h4>
                                <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                                  {checkIn.accomplishments}
                                </p>
                              </div>
                              <div>
                                <h4 className="text-sm font-medium mb-1">Upcoming Goals</h4>
                                <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                                  {checkIn.upcomingGoals}
                                </p>
                              </div>
                              {checkIn.blockers && (
                                <div>
                                  <h4 className="text-sm font-medium mb-1">Blockers</h4>
                                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                                    {checkIn.blockers}
                                  </p>
                                </div>
                              )}
                              <div className="text-xs text-muted-foreground">
                                Submitted: {format(new Date(checkIn.submittedAt), "PPpp")}
                              </div>
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </Fragment>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
