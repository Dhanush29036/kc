import { Button } from "@/components/ui/button";
import { ArrowRight, Heart } from "lucide-react";
import heroImage from "@/assets/hero-community.jpg";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";

const Hero = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
      {/* Background with gradient overlay */}
      <div className="absolute inset-0 bg-gradient-hero">
        <img 
          src={heroImage} 
          alt="Community members sharing donations" 
          className="w-full h-full object-cover opacity-20"
        />
      </div>

      {/* Content */}
      <div className="container relative z-10 mx-auto px-4 py-20">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 backdrop-blur-sm">
            <Heart className="w-4 h-4 text-primary fill-primary" />
            <span className="text-sm font-medium text-foreground">AI-Powered Community Impact</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold tracking-tight">
            Turn Surplus into
            <span className="block bg-gradient-primary bg-clip-text text-transparent">
              Shared Abundance
            </span>
          </h1>

          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto">
            Connect surplus goods with people in need through intelligent matching, 
            transparent tracking, and a community-powered delivery network.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
            {user ? (
              <Button variant="hero" size="lg" className="gap-2" onClick={() => {
                const donateSection = document.getElementById('donate');
                donateSection?.scrollIntoView({ behavior: 'smooth' });
              }}>
                Start Donating <ArrowRight className="w-5 h-5" />
              </Button>
            ) : (
              <>
                <Button variant="hero" size="lg" className="gap-2" onClick={() => navigate('/auth')}>
                  Get Started <ArrowRight className="w-5 h-5" />
                </Button>
                <Button variant="glass" size="lg" onClick={() => navigate('/auth')}>
                  Join as Volunteer
                </Button>
              </>
            )}
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-6 pt-12 max-w-2xl mx-auto">
            <div className="space-y-1">
              <div className="text-3xl md:text-4xl font-bold text-primary">15K+</div>
              <div className="text-sm text-muted-foreground">Meals Donated</div>
            </div>
            <div className="space-y-1">
              <div className="text-3xl md:text-4xl font-bold text-primary">500+</div>
              <div className="text-sm text-muted-foreground">Active Volunteers</div>
            </div>
            <div className="space-y-1">
              <div className="text-3xl md:text-4xl font-bold text-primary">98%</div>
              <div className="text-sm text-muted-foreground">Match Success</div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom gradient fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent" />
    </section>
  );
};

export default Hero;