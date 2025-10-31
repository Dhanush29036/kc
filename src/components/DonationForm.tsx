import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Camera, MapPin, Sparkles, Clock, Award } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

const DonationForm = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    itemCategory: "produce" as "produce" | "prepared_meals" | "dairy" | "baked_goods" | "canned_goods" | "other",
    itemDescription: "",
    quantity: "",
    unit: "kg",
    pickupAddress: "",
    pickupCity: "",
    photoUrl: "",
    storageTimeHours: null as number | null,
    freshnessScore: null as number | null,
    foodGrade: "" as string,
  });
  const [aiAnalyzing, setAiAnalyzing] = useState(false);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setAiAnalyzing(true);
    try {
      const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
      
      if (!GEMINI_API_KEY) {
        throw new Error("VITE_GEMINI_API_KEY not found in .env file");
      }

      // Convert file to base64
      const reader = new FileReader();
      reader.onloadend = async () => {
        try {
          const base64Image = reader.result as string;
          const match = /^data:(.+);base64,(.*)$/.exec(base64Image);
          const mimeType = match?.[1] ?? 'image/png';
          const base64Data = match?.[2] ?? base64Image;

          // Call Gemini API directly
          const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${GEMINI_API_KEY}`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                contents: [
                  {
                    role: "user",
                    parts: [
                      { 
                        text: `Analyze this food donation image. ${formData.itemDescription ? 'Item: ' + formData.itemDescription : ''}

Provide analysis in this EXACT JSON format (no markdown, just raw JSON):
{
  "category": "produce" | "prepared_meals" | "dairy" | "baked_goods" | "canned_goods" | "other",
  "quantity": estimated quantity as number,
  "freshness": freshness score 1-10,
  "storage_time_hours": estimated hours the food can be safely stored,
  "food_grade": "A" | "B" | "C" (A=excellent, B=good, C=acceptable),
  "perishability": urgency score 1-10 (10=most urgent),
  "description": brief description of the food item
}`
                      },
                      { inline_data: { mime_type: mimeType, data: base64Data } }
                    ]
                  }
                ]
              }),
            }
          );

          if (!response.ok) {
            throw new Error(`API request failed: ${response.statusText}`);
          }

          const data = await response.json();
          const text = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
          
          // Extract JSON from response (handle markdown code blocks)
          const jsonMatch = text.match(/\{[\s\S]*\}/);
          const analysisText = jsonMatch ? jsonMatch[0] : text;
          const analysis = JSON.parse(analysisText);

          // Update form with AI analysis
          setFormData({
            ...formData,
            itemCategory: analysis.category || formData.itemCategory,
            quantity: analysis.quantity?.toString() || formData.quantity,
            itemDescription: formData.itemDescription || analysis.description || "",
            photoUrl: base64Image,
            storageTimeHours: analysis.storage_time_hours || null,
            freshnessScore: analysis.freshness || null,
            foodGrade: analysis.food_grade || "",
          });

          const hours = analysis.storage_time_hours || 0;
          const timeDisplay = hours >= 24 
            ? `${Math.round(hours / 24)} days` 
            : `${hours} hours`;

          toast({
            title: "AI Analysis Complete! ✨",
            description: `${analysis.description || 'Food item detected'} - Grade ${analysis.food_grade}, can be stored for ${timeDisplay}`,
          });
          setAiAnalyzing(false);
        } catch (innerError: any) {
          toast({
            title: "Analysis Failed",
            description: innerError.message,
            variant: "destructive",
          });
          setAiAnalyzing(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (error: any) {
      toast({
        title: "Analysis Failed",
        description: error.message,
        variant: "destructive",
      });
      setAiAnalyzing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast({
        title: "Login Required",
        description: "Please log in to create a donation.",
        variant: "destructive",
      });
      navigate("/auth");
      return;
    }

    setLoading(true);

    try {
      const { data: donation, error } = await supabase.from("donations").insert([{
        donor_id: user.id,
        item_category: formData.itemCategory as any,
        item_description: formData.itemDescription,
        quantity: parseFloat(formData.quantity),
        unit: formData.unit,
        pickup_address: formData.pickupAddress,
        pickup_city: formData.pickupCity,
        photo_url: formData.photoUrl || null,
        estimated_shelf_life_hours: formData.storageTimeHours,
        food_grade: formData.foodGrade ? formData.foodGrade as any : "not_applicable",
        ai_metadata: formData.storageTimeHours ? {
          freshness_score: formData.freshnessScore,
          analysis_timestamp: new Date().toISOString()
        } : null,
        status: "pending" as any,
      }]).select().single();

      if (error) throw error;

      // Trigger AI matching
      supabase.functions.invoke('match-donation', {
        body: { donationId: donation.id }
      });

      toast({
        title: "Donation Created! ",
        description: "Our AI is finding the perfect match for your donation...",
      });

      // Reset form
      setFormData({
        itemCategory: "produce",
        itemDescription: "",
        quantity: "",
        unit: "kg",
        pickupAddress: "",
        pickupCity: "",
        photoUrl: "",
        storageTimeHours: null,
        freshnessScore: null,
        foodGrade: "",
      });
    } catch (error: any) {
      toast({
        title: "Submission Failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <Card className="p-8 border-border/50 shadow-medium text-center">
        <h3 className="text-2xl font-semibold mb-4">Ready to Donate?</h3>
        <p className="text-muted-foreground mb-6">
          Sign up or log in to start making an impact in your community
        </p>
        <Button variant="hero" size="lg" onClick={() => navigate("/auth")}>
          Get Started
        </Button>
      </Card>
    );
  }

  return (
    <Card className="p-8 border-border/50 shadow-medium">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* AI Photo Upload */}
        <div className="space-y-2">
          <Label htmlFor="photo">Upload Photo (AI Analysis)</Label>
          <div className="flex items-center gap-4 p-4 rounded-lg border-2 border-dashed border-border hover:border-primary transition-colors">
            <Camera className="w-8 h-8 text-muted-foreground" />
            <div className="flex-1">
              <Input
                id="photo"
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                disabled={aiAnalyzing}
                className="cursor-pointer"
              />
              <p className="text-xs text-muted-foreground mt-1">
                {aiAnalyzing ? "AI analyzing image..." : "Upload to auto-detect item, quantity, and freshness"}
              </p>
            </div>
            {aiAnalyzing && <Sparkles className="w-5 h-5 animate-spin text-primary" />}
          </div>
        </div>

        {/* AI Analysis Results Display */}
        {formData.storageTimeHours !== null && (
          <Card className="p-4 bg-primary/5 border-primary/20">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-5 h-5 text-primary" />
              <h4 className="font-semibold text-sm">AI Analysis Results</h4>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <Clock className="w-6 h-6 mx-auto mb-1 text-primary" />
                <p className="text-xs text-muted-foreground">Storage Time</p>
                <p className="font-semibold text-sm">
                  {formData.storageTimeHours >= 24 
                    ? `${Math.round(formData.storageTimeHours / 24)} days` 
                    : `${formData.storageTimeHours} hours`}
                </p>
              </div>
              <div className="text-center">
                <Award className="w-6 h-6 mx-auto mb-1 text-primary" />
                <p className="text-xs text-muted-foreground">Food Grade</p>
                <p className="font-semibold text-sm">{formData.foodGrade || "N/A"}</p>
              </div>
              <div className="text-center">
                <Sparkles className="w-6 h-6 mx-auto mb-1 text-primary" />
                <p className="text-xs text-muted-foreground">Freshness</p>
                <p className="font-semibold text-sm">{formData.freshnessScore}/10</p>
              </div>
            </div>
          </Card>
        )}

        {/* Item Category */}
        <div className="space-y-2">
          <Label htmlFor="itemCategory">Item Category</Label>
          <Select
            value={formData.itemCategory}
            onValueChange={(value: any) =>
              setFormData({ ...formData, itemCategory: value })
            }
          >
            <SelectTrigger id="itemCategory">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="produce">Fresh Produce</SelectItem>
              <SelectItem value="prepared_meals">Prepared Meals</SelectItem>
              <SelectItem value="dairy">Dairy Products</SelectItem>
              <SelectItem value="baked_goods">Baked Goods</SelectItem>
              <SelectItem value="canned_goods">Canned Goods</SelectItem>
              <SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Item Description */}
        <div className="space-y-2">
          <Label htmlFor="itemDescription">Item Description</Label>
          <Textarea
            id="itemDescription"
            placeholder="e.g., Fresh vegetables, Winter jackets, College textbooks..."
            value={formData.itemDescription}
            onChange={(e) =>
              setFormData({ ...formData, itemDescription: e.target.value })
            }
            required
            rows={3}
          />
        </div>

        {/* Quantity */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="quantity">Quantity</Label>
            <Input
              id="quantity"
              type="number"
              step="0.01"
              placeholder="e.g., 10"
              value={formData.quantity}
              onChange={(e) =>
                setFormData({ ...formData, quantity: e.target.value })
              }
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="unit">Unit</Label>
            <Select
              value={formData.unit}
              onValueChange={(value) =>
                setFormData({ ...formData, unit: value })
              }
            >
              <SelectTrigger id="unit">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="kg">Kilograms (kg)</SelectItem>
                <SelectItem value="pieces">Pieces</SelectItem>
                <SelectItem value="servings">Servings</SelectItem>
                <SelectItem value="boxes">Boxes</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Pickup Location */}
        <div className="space-y-2">
          <Label htmlFor="pickupAddress">Pickup Address</Label>
          <div className="relative">
            <MapPin className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
            <Input
              id="pickupAddress"
              className="pl-10"
              placeholder="Enter your address"
              value={formData.pickupAddress}
              onChange={(e) =>
                setFormData({ ...formData, pickupAddress: e.target.value })
              }
              required
            />
          </div>
        </div>

        {/* City */}
        <div className="space-y-2">
          <Label htmlFor="pickupCity">City</Label>
          <Input
            id="pickupCity"
            placeholder="e.g., Mumbai, Delhi"
            value={formData.pickupCity}
            onChange={(e) =>
              setFormData({ ...formData, pickupCity: e.target.value })
            }
            required
          />
        </div>

        <Button
          type="submit"
          variant="hero"
          size="lg"
          className="w-full"
          disabled={loading}
        >
          {loading ? "Submitting..." : "Submit Donation"}
        </Button>
      </form>
    </Card>
  );
};

export default DonationForm;