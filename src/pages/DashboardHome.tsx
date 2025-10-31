import { Card } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Heart, Package, TrendingUp, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

interface Profile {
  role: 'donor' | 'volunteer' | 'ngo' | 'admin';
  full_name: string;
  total_contributions: number;
  rating: number;
  verified: boolean;
  badges: any[];
}

const DashboardHome = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [stats, setStats] = useState({
    totalDonations: 0,
    activeTasks: 0,
    peopleHelped: 0,
    impactScore: 0
  });

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user) return;
      
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();
      
      if (data) {
        setProfile({
          ...data,
          badges: Array.isArray(data.badges) ? data.badges : []
        } as Profile);
      }
    };

    const fetchStats = async () => {
      if (!user) return;

      // Fetch donations count
      const { count: donationsCount } = await supabase
        .from('donations')
        .select('*', { count: 'exact', head: true })
        .eq('donor_id', user.id);

      // Fetch active tasks
      const { count: tasksCount } = await supabase
        .from('volunteer_tasks')
        .select('*', { count: 'exact', head: true })
        .eq('volunteer_id', user.id)
        .in('status', ['pending', 'accepted']);

      setStats({
        totalDonations: donationsCount || 0,
        activeTasks: tasksCount || 0,
        peopleHelped: (donationsCount || 0) * 3, // Estimated
        impactScore: ((donationsCount || 0) * 10) + ((tasksCount || 0) * 5)
      });
    };

    fetchProfile();
    fetchStats();
  }, [user]);

  const quickActions = [
    {
      title: "Create Donation",
      description: "Donate surplus food or goods",
      icon: Heart,
      action: () => navigate('/dashboard/donate'),
      color: "text-primary"
    },
    {
      title: "View Tasks",
      description: "Check available volunteer tasks",
      icon: Package,
      action: () => navigate('/volunteer-tasks'),
      color: "text-accent"
    },
    {
      title: "Find NGOs",
      description: "Locate nearby organizations",
      icon: Users,
      action: () => navigate('/dashboard/map'),
      color: "text-primary"
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div>
        <h1 className="text-4xl font-bold mb-2">
          Welcome back, {profile?.full_name || 'Friend'}!
        </h1>
        <p className="text-muted-foreground text-lg">
          Here's your impact overview and quick actions
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="p-6 hover:shadow-medium transition-all duration-300">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-gradient-primary">
              <Heart className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Donations</p>
              <p className="text-2xl font-bold">{stats.totalDonations}</p>
            </div>
          </div>
        </Card>

        <Card className="p-6 hover:shadow-medium transition-all duration-300">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-gradient-warm">
              <Package className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Active Tasks</p>
              <p className="text-2xl font-bold">{stats.activeTasks}</p>
            </div>
          </div>
        </Card>

        <Card className="p-6 hover:shadow-medium transition-all duration-300">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-gradient-trust">
              <Users className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">People Helped</p>
              <p className="text-2xl font-bold">{stats.peopleHelped}</p>
            </div>
          </div>
        </Card>

        <Card className="p-6 hover:shadow-medium transition-all duration-300">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-gradient-primary">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Impact Score</p>
              <p className="text-2xl font-bold">{stats.impactScore}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-2xl font-bold mb-6">Quick Actions</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {quickActions.map((action, index) => (
            <Card 
              key={index}
              className="p-6 hover:shadow-medium transition-all duration-300 cursor-pointer group"
              onClick={action.action}
            >
              <div className="space-y-4">
                <div className={`inline-flex p-3 rounded-xl bg-gradient-primary ${action.color}`}>
                  <action.icon className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-1 group-hover:text-primary transition-colors">
                    {action.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {action.description}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      <Card className="p-6">
        <h2 className="text-2xl font-bold mb-6">Recent Activity</h2>
        <div className="space-y-4">
          {[
            { action: "Donation created", time: "2 hours ago", status: "pending" },
            { action: "Task completed", time: "1 day ago", status: "completed" },
            { action: "New badge earned", time: "3 days ago", status: "success" },
          ].map((activity, index) => (
            <div 
              key={index}
              className="flex items-center justify-between p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-primary" />
                <div>
                  <p className="font-medium">{activity.action}</p>
                  <p className="text-sm text-muted-foreground">{activity.time}</p>
                </div>
              </div>
              <span className="text-sm px-3 py-1 rounded-full bg-primary/10 text-primary">
                {activity.status}
              </span>
            </div>
          ))}
        </div>
      </Card>

      {/* Badges Section */}
      {profile?.badges && profile.badges.length > 0 && (
        <Card className="p-6">
          <h2 className="text-2xl font-bold mb-6">Your Badges</h2>
          <div className="flex flex-wrap gap-4">
            {profile.badges.map((badge: any, index: number) => (
              <div
                key={index}
                className="flex items-center gap-3 p-4 rounded-lg bg-gradient-primary text-white shadow-soft"
              >
                <Heart className="w-5 h-5" />
                <span className="font-semibold">{badge.name}</span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};

export default DashboardHome;
