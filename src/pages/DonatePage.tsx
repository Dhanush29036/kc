import DonationForm from "@/components/DonationForm";

const DonatePage = () => {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold mb-2">
          Create <span className="bg-gradient-warm bg-clip-text text-transparent">Donation</span>
        </h1>
        <p className="text-muted-foreground text-lg">
          AI-powered assistance makes donating effortless
        </p>
      </div>

      <DonationForm />
    </div>
  );
};

export default DonatePage;
