import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Zap, Radio } from "lucide-react";

const CrisisMode = () => {
  const [crisisActive, setCrisisActive] = useState(false);

  return (
    <section className="py-16 px-4 bg-gradient-to-br from-red-500/10 via-background to-orange-500/10">
      <div className="container mx-auto max-w-4xl">
        <Card className={`p-8 border-2 ${crisisActive ? 'border-red-500 shadow-lg shadow-red-500/20' : 'border-border'} transition-all`}>
          <div className="flex items-start gap-4 mb-6">
            <div className="p-3 rounded-xl bg-red-500/10">
              <AlertTriangle className="w-8 h-8 text-red-500" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h2 className="text-2xl font-bold">Crisis Response Mode</h2>
                {crisisActive && (
                  <Badge className="bg-red-500 animate-pulse">
                    <Radio className="w-3 h-3 mr-1" />
                    ACTIVE
                  </Badge>
                )}
              </div>
              <p className="text-muted-foreground">
                Rapid deployment system for emergency situations like floods, heatwaves, and natural disasters
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4 mb-6">
            <div className="p-4 rounded-lg bg-muted/50">
              <Zap className="w-5 h-5 text-orange-500 mb-2" />
              <h4 className="font-semibold mb-1">Priority Routing</h4>
              <p className="text-sm text-muted-foreground">Immediate dispatch to affected areas</p>
            </div>
            <div className="p-4 rounded-lg bg-muted/50">
              <AlertTriangle className="w-5 h-5 text-red-500 mb-2" />
              <h4 className="font-semibold mb-1">Emergency Alerts</h4>
              <p className="text-sm text-muted-foreground">Notify all volunteers instantly</p>
            </div>
            <div className="p-4 rounded-lg bg-muted/50">
              <Radio className="w-5 h-5 text-yellow-500 mb-2" />
              <h4 className="font-semibold mb-1">Live Tracking</h4>
              <p className="text-sm text-muted-foreground">Real-time coordination dashboard</p>
            </div>
          </div>

          <Button 
            onClick={() => setCrisisActive(!crisisActive)}
            variant={crisisActive ? "destructive" : "default"}
            size="lg"
            className="w-full"
          >
            {crisisActive ? "Deactivate Crisis Mode" : "Activate Crisis Mode"}
          </Button>
        </Card>
      </div>
    </section>
  );
};

export default CrisisMode;
