-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create user roles enum
CREATE TYPE user_role AS ENUM ('donor', 'ngo', 'volunteer', 'admin');

-- Create donation status enum
CREATE TYPE donation_status AS ENUM ('pending', 'matched', 'in_transit', 'delivered', 'cancelled');

-- Create item category enum
CREATE TYPE item_category AS ENUM ('food', 'clothes', 'books', 'electronics', 'other');

-- Create food grade enum
CREATE TYPE food_grade AS ENUM ('A', 'B', 'C', 'not_applicable');

-- Profiles table - extends auth.users
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role user_role NOT NULL DEFAULT 'donor',
  full_name TEXT NOT NULL,
  phone TEXT,
  address TEXT,
  city TEXT,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  avatar_url TEXT,
  verified BOOLEAN DEFAULT false,
  rating DECIMAL(3, 2) DEFAULT 0.0,
  total_contributions INTEGER DEFAULT 0,
  badges JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- NGOs/Organizations table
CREATE TABLE public.organizations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  registration_number TEXT UNIQUE,
  organization_type TEXT, -- shelter, school, elderly_home, etc.
  capacity INTEGER,
  current_needs JSONB DEFAULT '[]'::jsonb,
  priority_score INTEGER DEFAULT 0,
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  verified BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Donations table
CREATE TABLE public.donations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  donor_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  item_category item_category NOT NULL,
  item_description TEXT NOT NULL,
  quantity DECIMAL(10, 2) NOT NULL,
  unit TEXT NOT NULL, -- kg, pieces, servings, etc.
  food_grade food_grade DEFAULT 'not_applicable',
  estimated_shelf_life_hours INTEGER,
  perishability_score INTEGER, -- 1-10, 10 being most urgent
  photo_url TEXT,
  pickup_address TEXT NOT NULL,
  pickup_city TEXT NOT NULL,
  pickup_latitude DECIMAL(10, 8),
  pickup_longitude DECIMAL(11, 8),
  status donation_status DEFAULT 'pending',
  ai_metadata JSONB, -- stores AI-generated insights
  matched_organization_id UUID REFERENCES public.organizations(id),
  assigned_volunteer_id UUID REFERENCES public.profiles(id),
  pickup_time TIMESTAMPTZ,
  delivery_time TIMESTAMPTZ,
  verification_code TEXT, -- OTP for delivery confirmation
  delivery_photo_url TEXT,
  blockchain_hash TEXT, -- simulated blockchain tracking
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Volunteer tasks table
CREATE TABLE public.volunteer_tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  volunteer_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  donation_id UUID REFERENCES public.donations(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'pending', -- pending, accepted, in_progress, completed, cancelled
  distance_km DECIMAL(10, 2),
  estimated_time_minutes INTEGER,
  route_optimization_data JSONB,
  accepted_at TIMESTAMPTZ,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  rating DECIMAL(3, 2),
  feedback TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Impact tracking table
CREATE TABLE public.impact_metrics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id),
  donation_id UUID REFERENCES public.donations(id),
  metric_type TEXT NOT NULL, -- surplus_saved, carbon_reduced, waste_diverted, etc.
  value DECIMAL(10, 2) NOT NULL,
  unit TEXT NOT NULL,
  recorded_at TIMESTAMPTZ DEFAULT now()
);

-- Activity feed table for real-time updates
CREATE TABLE public.activity_feed (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  activity_type TEXT NOT NULL,
  description TEXT NOT NULL,
  location TEXT,
  user_id UUID REFERENCES public.profiles(id),
  donation_id UUID REFERENCES public.donations(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.donations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.volunteer_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.impact_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_feed ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Users can view all profiles"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- RLS Policies for organizations
CREATE POLICY "Anyone can view verified organizations"
  ON public.organizations FOR SELECT
  TO authenticated
  USING (verified = true OR user_id = auth.uid());

CREATE POLICY "NGO users can manage their organizations"
  ON public.organizations FOR ALL
  TO authenticated
  USING (user_id = auth.uid());

-- RLS Policies for donations
CREATE POLICY "Users can view all donations"
  ON public.donations FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Donors can create donations"
  ON public.donations FOR INSERT
  TO authenticated
  WITH CHECK (donor_id = auth.uid());

CREATE POLICY "Donors can update their own donations"
  ON public.donations FOR UPDATE
  TO authenticated
  USING (donor_id = auth.uid());

-- RLS Policies for volunteer tasks
CREATE POLICY "Volunteers can view their tasks"
  ON public.volunteer_tasks FOR SELECT
  TO authenticated
  USING (volunteer_id = auth.uid() OR 
         donation_id IN (SELECT id FROM public.donations WHERE donor_id = auth.uid()));

CREATE POLICY "Volunteers can update their tasks"
  ON public.volunteer_tasks FOR UPDATE
  TO authenticated
  USING (volunteer_id = auth.uid());

-- RLS Policies for impact metrics
CREATE POLICY "Anyone can view impact metrics"
  ON public.impact_metrics FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "System can insert impact metrics"
  ON public.impact_metrics FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- RLS Policies for activity feed
CREATE POLICY "Anyone can view activity feed"
  ON public.activity_feed FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "System can insert activity feed items"
  ON public.activity_feed FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_organizations_updated_at
  BEFORE UPDATE ON public.organizations
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_donations_updated_at
  BEFORE UPDATE ON public.donations
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Function to create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'New User'),
    COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'donor')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();