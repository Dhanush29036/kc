import Map from "@/components/Map";

const MapPage = () => {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold mb-2">
          Find <span className="bg-gradient-trust bg-clip-text text-transparent">NGOs & Centers</span>
        </h1>
        <p className="text-muted-foreground text-lg">
          Discover nearby organizations and community centers
        </p>
      </div>

      <Map />
    </div>
  );
};

export default MapPage;
