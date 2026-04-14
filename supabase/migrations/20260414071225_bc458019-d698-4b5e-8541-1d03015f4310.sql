
-- Enable realtime for reviews only (messages already enabled)
ALTER PUBLICATION supabase_realtime ADD TABLE public.reviews;

-- Create auto-ban function
CREATE OR REPLACE FUNCTION public.check_auto_ban()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  report_count integer;
  bad_review_count integer;
  target_user_id uuid;
  current_status text;
BEGIN
  IF TG_TABLE_NAME = 'reports' THEN
    target_user_id := NEW.reported_user_id;
  ELSIF TG_TABLE_NAME = 'reviews' THEN
    SELECT p.seller_id INTO target_user_id
    FROM products p WHERE p.id = NEW.product_id;
    IF target_user_id IS NULL THEN RETURN NEW; END IF;
  ELSE
    RETURN NEW;
  END IF;

  SELECT status INTO current_status
  FROM user_risk_scores WHERE user_id = target_user_id;
  IF current_status = 'banned' THEN RETURN NEW; END IF;

  SELECT count(*) INTO report_count
  FROM reports WHERE reported_user_id = target_user_id;

  SELECT count(*) INTO bad_review_count
  FROM reviews r JOIN products p ON p.id = r.product_id
  WHERE p.seller_id = target_user_id AND r.rating <= 2;

  IF report_count >= 5 OR bad_review_count >= 10 THEN
    UPDATE user_risk_scores
    SET score = 100, status = 'banned', last_evaluated_at = now()
    WHERE user_id = target_user_id;

    INSERT INTO notifications (user_id, type, title, body)
    VALUES (target_user_id, 'system', 'Account Banned',
      'Your account has been banned due to multiple reports or negative reviews. Contact support for assistance.');

    UPDATE products SET status = 'rejected' WHERE seller_id = target_user_id;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER check_ban_on_report
AFTER INSERT ON public.reports
FOR EACH ROW EXECUTE FUNCTION public.check_auto_ban();

CREATE TRIGGER check_ban_on_review
AFTER INSERT ON public.reviews
FOR EACH ROW EXECUTE FUNCTION public.check_auto_ban();
