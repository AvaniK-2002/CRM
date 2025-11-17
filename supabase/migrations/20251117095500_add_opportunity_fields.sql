-- Add new fields to opportunities table
ALTER TABLE opportunities 
ADD COLUMN status_remarks TEXT,
ADD COLUMN forecast TEXT,
ADD COLUMN stage TEXT,
ADD COLUMN importance INTEGER DEFAULT 1;

-- Update existing records to have default values
UPDATE opportunities 
SET 
  status_remarks = COALESCE(status_remarks, ''),
  forecast = COALESCE(forecast, 'in-pipeline'),
  stage = COALESCE(stage, status),
  importance = COALESCE(importance, 1);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_opportunities_forecast ON opportunities(forecast);
CREATE INDEX IF NOT EXISTS idx_opportunities_stage ON opportunities(stage);
CREATE INDEX IF NOT EXISTS idx_opportunities_importance ON opportunities(importance);

-- Add check constraints
ALTER TABLE opportunities 
ADD CONSTRAINT check_importance CHECK (importance >= 1 AND importance <= 3);

ALTER TABLE opportunities 
ADD CONSTRAINT check_forecast CHECK (forecast IN ('omitted', 'in-pipeline', 'bestcase', 'commit', 'closed'));

ALTER TABLE opportunities 
ADD CONSTRAINT check_stage CHECK (stage IN ('lead', 'meet_contact', 'meet_present', 'not_responding'));