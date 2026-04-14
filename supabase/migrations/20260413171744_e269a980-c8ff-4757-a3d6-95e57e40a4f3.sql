
-- Fix moderation_events: add explicit deny-all policies (service role bypasses RLS)
CREATE POLICY "No public access to moderation events" ON public.moderation_events FOR SELECT USING (false);
CREATE POLICY "No public insert to moderation events" ON public.moderation_events FOR INSERT WITH CHECK (false);

-- Fix user_risk_scores: add explicit deny-all policies
CREATE POLICY "No public access to risk scores" ON public.user_risk_scores FOR SELECT USING (false);
CREATE POLICY "No public insert to risk scores" ON public.user_risk_scores FOR INSERT WITH CHECK (false);

-- Fix notifications INSERT - restrict to authenticated
DROP POLICY "System can create notifications" ON public.notifications;
CREATE POLICY "Authenticated users can create notifications" ON public.notifications FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Fix product_views INSERT - restrict to authenticated or anon with limits
DROP POLICY "Anyone can insert views" ON public.product_views;
CREATE POLICY "Authenticated users can insert views" ON public.product_views FOR INSERT WITH CHECK (auth.role() = 'authenticated');
