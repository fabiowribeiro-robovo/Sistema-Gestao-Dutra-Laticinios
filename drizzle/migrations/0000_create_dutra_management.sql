CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  name text NOT NULL,
  category text NOT NULL DEFAULT '',
  unit text NOT NULL DEFAULT 'un',
  price numeric(12,2) NOT NULL DEFAULT 0,
  cost numeric(12,2) NOT NULL DEFAULT 0,
  stock_qty numeric(12,3) NOT NULL DEFAULT 0,
  min_stock numeric(12,3) NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX products_user_idx ON public.products (user_id, name);

CREATE TABLE public.customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  name text NOT NULL,
  document text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  address text NOT NULL DEFAULT '',
  city text NOT NULL DEFAULT '',
  notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX customers_user_idx ON public.customers (user_id, name);

CREATE TABLE public.sales (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  customer_id uuid REFERENCES public.customers(id) ON DELETE SET NULL,
  product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  product_name text NOT NULL DEFAULT '',
  quantity numeric(12,3) NOT NULL CHECK (quantity > 0),
  unit_price numeric(12,2) NOT NULL CHECK (unit_price >= 0),
  total numeric(12,2) GENERATED ALWAYS AS (round(quantity * unit_price, 2)) STORED,
  sale_date date NOT NULL DEFAULT CURRENT_DATE,
  paid boolean NOT NULL DEFAULT true,
  due_date date,
  notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX sales_user_idx ON public.sales (user_id, sale_date DESC);
CREATE INDEX sales_customer_idx ON public.sales (customer_id);
CREATE INDEX sales_product_idx ON public.sales (product_id);

CREATE TABLE public.stock_movements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  sale_id uuid REFERENCES public.sales(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('entrada','saida')),
  quantity numeric(12,3) NOT NULL CHECK (quantity > 0),
  note text NOT NULL DEFAULT '',
  moved_at date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX stock_movements_user_idx ON public.stock_movements (user_id, created_at DESC);
CREATE INDEX stock_movements_product_idx ON public.stock_movements (product_id);
CREATE INDEX stock_movements_sale_idx ON public.stock_movements (sale_id);

CREATE TABLE public.employees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  name text NOT NULL,
  cpf text NOT NULL DEFAULT '',
  rg text NOT NULL DEFAULT '',
  birth_date date,
  phone text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  address text NOT NULL DEFAULT '',
  job_title text NOT NULL DEFAULT '',
  department text NOT NULL DEFAULT '',
  admission_date date,
  salary numeric(12,2) NOT NULL DEFAULT 0,
  ctps text NOT NULL DEFAULT '',
  pis text NOT NULL DEFAULT '',
  cnh text NOT NULL DEFAULT '',
  bank_info text NOT NULL DEFAULT '',
  emergency_contact text NOT NULL DEFAULT '',
  active boolean NOT NULL DEFAULT true,
  notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX employees_user_idx ON public.employees (user_id, name);

CREATE TABLE public.vehicles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  plate text NOT NULL,
  model text NOT NULL DEFAULT '',
  brand text NOT NULL DEFAULT '',
  year integer,
  vehicle_type text NOT NULL DEFAULT '',
  renavam text NOT NULL DEFAULT '',
  current_km numeric(12,1) NOT NULL DEFAULT 0,
  licensing_due date,
  insurance_due date,
  active boolean NOT NULL DEFAULT true,
  notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX vehicles_user_idx ON public.vehicles (user_id, plate);

CREATE TABLE public.trips (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  vehicle_id uuid NOT NULL REFERENCES public.vehicles(id) ON DELETE CASCADE,
  employee_id uuid REFERENCES public.employees(id) ON DELETE SET NULL,
  trip_date date NOT NULL DEFAULT CURRENT_DATE,
  origin text NOT NULL DEFAULT '',
  destination text NOT NULL DEFAULT '',
  km_start numeric(12,1),
  km_end numeric(12,1),
  fuel_cost numeric(12,2) NOT NULL DEFAULT 0,
  other_costs numeric(12,2) NOT NULL DEFAULT 0,
  notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX trips_user_idx ON public.trips (user_id, trip_date DESC);
CREATE INDEX trips_vehicle_idx ON public.trips (vehicle_id);
CREATE INDEX trips_employee_idx ON public.trips (employee_id);

CREATE TABLE public.financial_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  kind text NOT NULL CHECK (kind IN ('pagar','receber')),
  description text NOT NULL,
  category text NOT NULL DEFAULT '',
  amount numeric(12,2) NOT NULL CHECK (amount >= 0),
  due_date date NOT NULL DEFAULT CURRENT_DATE,
  paid_at date,
  customer_id uuid REFERENCES public.customers(id) ON DELETE SET NULL,
  sale_id uuid REFERENCES public.sales(id) ON DELETE CASCADE,
  notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX financial_entries_user_idx ON public.financial_entries (user_id, due_date);
CREATE INDEX financial_entries_customer_idx ON public.financial_entries (customer_id);
CREATE INDEX financial_entries_sale_idx ON public.financial_entries (sale_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.products, public.customers, public.sales, public.stock_movements, public.employees, public.vehicles, public.trips, public.financial_entries TO authenticated;
GRANT ALL ON public.products, public.customers, public.sales, public.stock_movements, public.employees, public.vehicles, public.trips, public.financial_entries TO service_role;

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stock_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trips ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.financial_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owner manages products" ON public.products FOR ALL TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Owner manages customers" ON public.customers FOR ALL TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Owner manages sales" ON public.sales FOR ALL TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Owner manages stock movements" ON public.stock_movements FOR ALL TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Owner manages employees" ON public.employees FOR ALL TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Owner manages vehicles" ON public.vehicles FOR ALL TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Owner manages trips" ON public.trips FOR ALL TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Owner manages financial entries" ON public.financial_entries FOR ALL TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));

CREATE FUNCTION public.apply_stock_movement() RETURNS trigger
LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.products
      SET stock_qty = stock_qty + CASE WHEN NEW.kind = 'entrada' THEN NEW.quantity ELSE -NEW.quantity END
      WHERE id = NEW.product_id;
    RETURN NEW;
  ELSE
    UPDATE public.products
      SET stock_qty = stock_qty - CASE WHEN OLD.kind = 'entrada' THEN OLD.quantity ELSE -OLD.quantity END
      WHERE id = OLD.product_id;
    RETURN OLD;
  END IF;
END $$;
CREATE TRIGGER stock_movements_apply AFTER INSERT OR DELETE ON public.stock_movements
  FOR EACH ROW EXECUTE FUNCTION public.apply_stock_movement();

CREATE FUNCTION public.handle_new_sale() RETURNS trigger
LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.product_id IS NOT NULL THEN
    INSERT INTO public.stock_movements (user_id, product_id, sale_id, kind, quantity, note, moved_at)
    VALUES (NEW.user_id, NEW.product_id, NEW.id, 'saida', NEW.quantity, 'Venda', NEW.sale_date);
  END IF;
  INSERT INTO public.financial_entries (user_id, kind, description, category, amount, due_date, paid_at, customer_id, sale_id)
  VALUES (NEW.user_id, 'receber', 'Venda: ' || NEW.product_name, 'Vendas', NEW.total,
          COALESCE(NEW.due_date, NEW.sale_date),
          CASE WHEN NEW.paid THEN NEW.sale_date END,
          NEW.customer_id, NEW.id);
  RETURN NEW;
END $$;
CREATE TRIGGER sales_after_insert AFTER INSERT ON public.sales
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_sale();

CREATE FUNCTION public.update_vehicle_km() RETURNS trigger
LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.km_end IS NOT NULL THEN
    UPDATE public.vehicles SET current_km = GREATEST(current_km, NEW.km_end) WHERE id = NEW.vehicle_id;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER trips_update_km AFTER INSERT OR UPDATE ON public.trips
  FOR EACH ROW EXECUTE FUNCTION public.update_vehicle_km();

REVOKE EXECUTE ON FUNCTION public.apply_stock_movement(), public.handle_new_sale(), public.update_vehicle_km() FROM public, anon;