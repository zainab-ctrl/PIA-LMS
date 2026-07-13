import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getDashboardData, type DashboardData } from "../api/dashboard.api";

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const dashboardData = await getDashboardData();
        setData(dashboardData);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const handleGenerateReport = () => {
    navigate("/reports?generated=true");
  };

  if (loading) {
    return <p className="text-sm text-slate-600">Loading dashboard...</p>;
  }

  if (!data) {
    return <p className="text-sm text-slate-600">Unable to load dashboard data.</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-600">Welcome Back to your Workspace</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {isAdmin && (
            <Button onClick={handleGenerateReport} className="rounded-lg bg-emerald-600 px-4 py-2 font-medium text-white hover:bg-emerald-700">
              Generate Report
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {data.stats.map((item) => (
          <Card key={item.label} className="bg-emerald-50/60">
            <CardHeader>
              <CardDescription>{item.label}</CardDescription>
              <CardTitle className="text-2xl font-semibold">{item.value}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-emerald-600">{item.change}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <Card className="bg-emerald-50/60">
          <CardHeader>
            <CardTitle>Upcoming Focus</CardTitle>
            <CardDescription>Priority items tailored to you</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {data.upcoming.map((item) => (
              <div key={item.title} className="rounded-lg border border-slate-200 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="font-medium">{item.title}</h3>
                    <p className="text-sm text-slate-600">{item.detail}</p>
                  </div>
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm text-emerald-700">Live</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="bg-emerald-50/60">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Jump to the most relevant screens</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.quickActions.map((item) => (
              <Button key={item.label} variant="outline" className="w-full justify-start hover:bg-emerald-200" onClick={() => navigate(item.path)}>
                {item.label}
              </Button>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card className="bg-emerald-50/60">
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Latest updates</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {data.activities.map((item) => (
            <div key={item.title} className="rounded-lg border border-slate-200 p-3">
              <p className="font-medium text-slate-800">{item.title}</p>
              <p className="text-sm text-slate-600">{item.detail}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}