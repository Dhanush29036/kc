import { Card } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Trophy, Medal, Award, TrendingUp, Heart } from "lucide-react";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

interface LeaderboardEntry {
  id: string;
  full_name: string;
  avatar_url: string | null;
  total_contributions: number;
  rating: number;
  badges: any;
  role: string;
}

const Leaderboard = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [leaders, setLeaders] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .order("total_contributions", { ascending: false })
        .limit(50);

      if (error) throw error;
      
      // Add fake leaderboard data for testing
      const fakeLeaders: LeaderboardEntry[] = [
        {
          id: 'fake-1',
          full_name: 'Priya Sharma',
          avatar_url: null,
          total_contributions: 45,
          rating: 4.9,
          badges: ['gold', 'silver'],
          role: 'donor'
        },
        {
          id: 'fake-2',
          full_name: 'Rahul Mehta',
          avatar_url: null,
          total_contributions: 38,
          rating: 4.7,
          badges: ['silver'],
          role: 'volunteer'
        },
        {
          id: 'fake-3',
          full_name: 'Ananya Kapoor',
          avatar_url: null,
          total_contributions: 32,
          rating: 4.8,
          badges: ['bronze'],
          role: 'donor'
        },
        {
          id: 'fake-4',
          full_name: 'Vikram Singh',
          avatar_url: null,
          total_contributions: 28,
          rating: 4.6,
          badges: [],
          role: 'volunteer'
        },
        {
          id: 'fake-5',
          full_name: 'Neha Patel',
          avatar_url: null,
          total_contributions: 25,
          rating: 4.5,
          badges: [],
          role: 'donor'
        },
        {
          id: 'fake-6',
          full_name: 'Arjun Reddy',
          avatar_url: null,
          total_contributions: 22,
          rating: 4.4,
          badges: [],
          role: 'volunteer'
        },
        {
          id: 'fake-7',
          full_name: 'Kavya Iyer',
          avatar_url: null,
          total_contributions: 18,
          rating: 4.3,
          badges: [],
          role: 'donor'
        },
        {
          id: 'fake-8',
          full_name: 'Aditya Kumar',
          avatar_url: null,
          total_contributions: 15,
          rating: 4.2,
          badges: [],
          role: 'volunteer'
        }
      ];
      
      const allLeaders = [...fakeLeaders, ...(data || [])];
      setLeaders(allLeaders);
    } catch (error) {
      console.error("Error fetching leaderboard:", error);
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (index: number) => {
    if (index === 0) return <Trophy className="w-6 h-6 text-yellow-500" />;
    if (index === 1) return <Medal className="w-6 h-6 text-gray-400" />;
    if (index === 2) return <Award className="w-6 h-6 text-orange-600" />;
    return <span className="text-lg font-bold text-muted-foreground">#{index + 1}</span>;
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <SidebarProvider defaultOpen>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <SidebarInset className="flex-1">
          <header className="sticky top-0 z-10 flex h-16 shrink-0 items-center gap-2 border-b border-border/50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 h-4" />
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-primary flex items-center justify-center">
                <Heart className="w-4 h-4 text-white fill-white" />
              </div>
              <span className="font-semibold">Leaderboard</span>
            </div>
          </header>
          <main className="flex-1 p-8">
            <div className="space-y-8">
              <div className="text-center">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-4">
                  <TrendingUp className="w-4 h-4 text-primary" />
                  <span className="text-sm font-medium">Community Champions</span>
                </div>
                <h1 className="text-4xl font-bold mb-2">
                  Impact <span className="bg-gradient-primary bg-clip-text text-transparent">Leaderboard</span>
                </h1>
                <p className="text-muted-foreground text-lg">
                  Celebrating our top contributors making a difference
                </p>
              </div>

              <div className="space-y-4">
                {leaders.map((leader, index) => (
                  <Card 
                    key={leader.id}
                    className={`p-6 hover:shadow-medium transition-all duration-300 ${
                      index < 3 ? 'border-primary/50' : ''
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex items-center justify-center w-12">
                        {getRankIcon(index)}
                      </div>

                      <Avatar className="w-12 h-12">
                        <AvatarImage src={leader.avatar_url || undefined} />
                        <AvatarFallback>
                          {leader.full_name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold truncate">{leader.full_name}</h3>
                          <Badge variant="secondary" className="text-xs">
                            {leader.role}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {leader.total_contributions} contributions • {leader.rating.toFixed(1)} rating
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {Array.isArray(leader.badges) && leader.badges.length > 0 && (
                          <div className="flex -space-x-2">
                            {leader.badges.slice(0, 3).map((_, badgeIndex) => (
                              <div
                                key={badgeIndex}
                                className="w-8 h-8 rounded-full bg-gradient-primary flex items-center justify-center border-2 border-background"
                              >
                                <Trophy className="w-4 h-4 text-white" />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
};

export default Leaderboard;
