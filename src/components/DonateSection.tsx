import DonationForm from "@/components/DonationForm";

const DonateSection = () => {
  return (
    <section id="donate" className="py-24 px-4">
      <div className="container mx-auto max-w-4xl">
        <div className="text-center space-y-4 mb-12">
          <h2 className="text-4xl md:text-5xl font-bold">
            Start <span className="bg-gradient-warm bg-clip-text text-transparent">Donating</span>
          </h2>
          <p className="text-xl text-muted-foreground">
            AI-powered assistance makes donating effortless
          </p>
        </div>

        <DonationForm />
      </div>
    </section>
  );
};

export default DonateSection;