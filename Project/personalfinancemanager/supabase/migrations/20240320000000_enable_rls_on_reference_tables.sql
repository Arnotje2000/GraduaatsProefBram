-- Enable RLS on reference tables
ALTER TABLE public.providers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.colors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.currencies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.icons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.types ENABLE ROW LEVEL SECURITY;

-- Create policies for providers table
CREATE POLICY "Allow authenticated users to read providers"
ON public.providers
FOR SELECT
TO authenticated
USING (true);

-- Create policies for colors table
CREATE POLICY "Allow authenticated users to read colors"
ON public.colors
FOR SELECT
TO authenticated
USING (true);

-- Create policies for currencies table
CREATE POLICY "Allow authenticated users to read currencies"
ON public.currencies
FOR SELECT
TO authenticated
USING (true);

-- Create policies for icons table
CREATE POLICY "Allow authenticated users to read icons"
ON public.icons
FOR SELECT
TO authenticated
USING (true);

-- Create policies for types table
CREATE POLICY "Allow authenticated users to read types"
ON public.types
FOR SELECT
TO authenticated
USING (true); 