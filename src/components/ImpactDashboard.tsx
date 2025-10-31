import { Card } from "@/components/ui/card";
import { TrendingUp, Leaf, Package, Users } from "lucide-react";
import { useEffect, useState } from "react";

interface Stat {
  icon: typeof TrendingUp;
  label: string;
  value: number;
  unit: string;
  color: string;
  prefix?: string;
}

const stats: Stat[] = [
  {
    icon: Package,
    label: "Surplus Saved",
    value: 12500,
    unit: "kg",
    color: "text-primary",
  },
  {
    icon: Users,
    label: "People Helped",
    value: 8420,
    unit: "lives",
    color: "text-accent",
  },
  {
    icon: Leaf,
    label: "CO₂ Reduced",
    value: 3200,
    unit: "kg",
    color: "text-primary",
  },
  {
    icon: TrendingUp,
    label: "Waste Diverted",
    value: 94,
    unit: "%",
    prefix: "",
    color: "text-accent",
  },
];

const CountUp = ({ end, duration = 2000 }: { end: number; duration?: number }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTime: number;
    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / duration, 1);
      setCount(Math.floor(progress * end));
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    requestAnimationFrame(animate);
  }, [end, duration]);

  return <span>{count.toLocaleString()}</span>;
};

const ImpactDashboard = () => {
  return (
    <section className="py-24 px-4 bg-gradient-hero">
      <div className="container mx-auto">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-4xl md:text-5xl font-bold">
            Real-Time <span className="bg-gradient-primary bg-clip-text text-transparent">Impact</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Every donation creates measurable change in our community
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <Card 
              key={index}
              className="p-6 hover:shadow-medium transition-all duration-300 hover:-translate-y-1 border-border/50"
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`p-3 rounded-xl bg-gradient-primary ${stat.color}`}>
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
              </div>
              <div className="space-y-1">
                <div className="text-3xl font-bold">
                  {stat.prefix}
                  <CountUp end={stat.value} />
                  <span className="text-lg ml-1 text-muted-foreground">{stat.unit}</span>
                </div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            </Card>
          ))}
        </div>

        {/* Live Activity Feed */}
        <Card className="mt-12 p-8 border-border/50">
          <h3 className="text-2xl font-semibold mb-6">Live Activity</h3>
          <div className="space-y-4">
            {[
              { action: "Fresh produce donated", location: "Mumbai Central", time: "2 mins ago" },
              { action: "50 meals delivered", location: "Dharavi Community", time: "5 mins ago" },
              { action: "Clothing drive completed", location: "Andheri Shelter", time: "12 mins ago" },
              { action: "New volunteer joined", location: "Bandra Network", time: "18 mins ago" },
            ].map((activity, index) => (
              <div 
                key={index}
                className="flex items-center justify-between p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                  <div>
                    <p className="font-medium">{activity.action}</p>
                    <p className="text-sm text-muted-foreground">{activity.location}</p>
                  </div>
                </div>
                <span className="text-sm text-muted-foreground">{activity.time}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </section>
  );
};

export default ImpactDashboard;