CREATE TABLE village_harvest (
  day TEXT NOT NULL,
  farm TEXT NOT NULL,
  amount INTEGER NOT NULL CHECK (amount BETWEEN 1 AND 10),
  PRIMARY KEY (day, farm)
) WITHOUT ROWID;
