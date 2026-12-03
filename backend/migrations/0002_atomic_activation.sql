-- Enables administrative initialization as ONE multi-row INSERT, including over REST.
CREATE TRIGGER activate_complete_draw AFTER INSERT ON assignments
WHEN (SELECT count(*) FROM assignments WHERE draw_id=NEW.draw_id)=(SELECT count(*) FROM participants WHERE is_active=1)
BEGIN
 UPDATE draws SET status='active',initialized_at=CURRENT_TIMESTAMP WHERE id=NEW.draw_id AND status='draft';
END;
