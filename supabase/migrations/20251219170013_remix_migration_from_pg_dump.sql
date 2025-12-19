CREATE EXTENSION IF NOT EXISTS "pg_graphql" WITH SCHEMA "graphql";
CREATE EXTENSION IF NOT EXISTS "pg_stat_statements" WITH SCHEMA "extensions";
CREATE EXTENSION IF NOT EXISTS "pgcrypto" WITH SCHEMA "extensions";
CREATE EXTENSION IF NOT EXISTS "plpgsql" WITH SCHEMA "pg_catalog";
CREATE EXTENSION IF NOT EXISTS "supabase_vault" WITH SCHEMA "vault";
CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA "extensions";
BEGIN;

--
-- PostgreSQL database dump
--


-- Dumped from database version 17.6
-- Dumped by pg_dump version 18.1

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: public; Type: SCHEMA; Schema: -; Owner: -
--



--
-- Name: handle_new_user(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.handle_new_user() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  INSERT INTO public.profiles (user_id, full_name)
  VALUES (NEW.id, NEW.raw_user_meta_data ->> 'full_name');
  RETURN NEW;
END;
$$;


--
-- Name: update_updated_at_column(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.update_updated_at_column() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO 'public'
    AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;


SET default_table_access_method = heap;

--
-- Name: price_alerts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.price_alerts (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    saved_route_id uuid NOT NULL,
    target_price integer NOT NULL,
    current_price integer NOT NULL,
    is_triggered boolean DEFAULT false,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: profiles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.profiles (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    full_name text,
    avatar_url text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: saved_routes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.saved_routes (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    origin text NOT NULL,
    destination text NOT NULL,
    route_data jsonb NOT NULL,
    is_favorite boolean DEFAULT false,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: shared_routes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.shared_routes (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    share_code text NOT NULL,
    origin text NOT NULL,
    destination text NOT NULL,
    travel_date date,
    route_data jsonb NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    expires_at timestamp with time zone DEFAULT (now() + '30 days'::interval)
);


--
-- Name: trip_history; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.trip_history (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    origin text NOT NULL,
    destination text NOT NULL,
    route_data jsonb NOT NULL,
    traveled_at timestamp with time zone DEFAULT now() NOT NULL,
    rating integer,
    notes text,
    CONSTRAINT trip_history_rating_check CHECK (((rating >= 1) AND (rating <= 5)))
);


--
-- Name: price_alerts price_alerts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.price_alerts
    ADD CONSTRAINT price_alerts_pkey PRIMARY KEY (id);


--
-- Name: profiles profiles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_pkey PRIMARY KEY (id);


--
-- Name: profiles profiles_user_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_user_id_key UNIQUE (user_id);


--
-- Name: saved_routes saved_routes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.saved_routes
    ADD CONSTRAINT saved_routes_pkey PRIMARY KEY (id);


--
-- Name: shared_routes shared_routes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shared_routes
    ADD CONSTRAINT shared_routes_pkey PRIMARY KEY (id);


--
-- Name: shared_routes shared_routes_share_code_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shared_routes
    ADD CONSTRAINT shared_routes_share_code_key UNIQUE (share_code);


--
-- Name: trip_history trip_history_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.trip_history
    ADD CONSTRAINT trip_history_pkey PRIMARY KEY (id);


--
-- Name: price_alerts update_price_alerts_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_price_alerts_updated_at BEFORE UPDATE ON public.price_alerts FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: profiles update_profiles_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: price_alerts price_alerts_saved_route_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.price_alerts
    ADD CONSTRAINT price_alerts_saved_route_id_fkey FOREIGN KEY (saved_route_id) REFERENCES public.saved_routes(id) ON DELETE CASCADE;


--
-- Name: profiles profiles_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: saved_routes saved_routes_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.saved_routes
    ADD CONSTRAINT saved_routes_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: trip_history trip_history_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.trip_history
    ADD CONSTRAINT trip_history_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: shared_routes Anyone can create shared routes; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can create shared routes" ON public.shared_routes FOR INSERT WITH CHECK (true);


--
-- Name: shared_routes Anyone can view shared routes; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Anyone can view shared routes" ON public.shared_routes FOR SELECT USING ((expires_at > now()));


--
-- Name: price_alerts Users can create their own price alerts; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can create their own price alerts" ON public.price_alerts FOR INSERT WITH CHECK ((auth.uid() = user_id));


--
-- Name: price_alerts Users can delete their own price alerts; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can delete their own price alerts" ON public.price_alerts FOR DELETE USING ((auth.uid() = user_id));


--
-- Name: saved_routes Users can delete their own saved routes; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can delete their own saved routes" ON public.saved_routes FOR DELETE USING ((auth.uid() = user_id));


--
-- Name: trip_history Users can delete their own trip history; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can delete their own trip history" ON public.trip_history FOR DELETE USING ((auth.uid() = user_id));


--
-- Name: profiles Users can insert their own profile; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can insert their own profile" ON public.profiles FOR INSERT WITH CHECK ((auth.uid() = user_id));


--
-- Name: saved_routes Users can insert their own saved routes; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can insert their own saved routes" ON public.saved_routes FOR INSERT WITH CHECK ((auth.uid() = user_id));


--
-- Name: trip_history Users can insert their own trip history; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can insert their own trip history" ON public.trip_history FOR INSERT WITH CHECK ((auth.uid() = user_id));


--
-- Name: price_alerts Users can update their own price alerts; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can update their own price alerts" ON public.price_alerts FOR UPDATE USING ((auth.uid() = user_id));


--
-- Name: profiles Users can update their own profile; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE USING ((auth.uid() = user_id));


--
-- Name: saved_routes Users can update their own saved routes; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can update their own saved routes" ON public.saved_routes FOR UPDATE USING ((auth.uid() = user_id));


--
-- Name: trip_history Users can update their own trip history; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can update their own trip history" ON public.trip_history FOR UPDATE USING ((auth.uid() = user_id));


--
-- Name: price_alerts Users can view their own price alerts; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view their own price alerts" ON public.price_alerts FOR SELECT USING ((auth.uid() = user_id));


--
-- Name: profiles Users can view their own profile; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view their own profile" ON public.profiles FOR SELECT USING ((auth.uid() = user_id));


--
-- Name: saved_routes Users can view their own saved routes; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view their own saved routes" ON public.saved_routes FOR SELECT USING ((auth.uid() = user_id));


--
-- Name: trip_history Users can view their own trip history; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view their own trip history" ON public.trip_history FOR SELECT USING ((auth.uid() = user_id));


--
-- Name: price_alerts; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.price_alerts ENABLE ROW LEVEL SECURITY;

--
-- Name: profiles; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

--
-- Name: saved_routes; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.saved_routes ENABLE ROW LEVEL SECURITY;

--
-- Name: shared_routes; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.shared_routes ENABLE ROW LEVEL SECURITY;

--
-- Name: trip_history; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.trip_history ENABLE ROW LEVEL SECURITY;

--
-- PostgreSQL database dump complete
--




COMMIT;