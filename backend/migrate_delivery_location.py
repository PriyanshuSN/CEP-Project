from app import app, db

with app.app_context():
    columns = [
        ("dropoff_lat", "NUMERIC(9, 6)"),
        ("dropoff_lng", "NUMERIC(9, 6)"),
        ("dropoff_address", "VARCHAR(255)")
    ]
    for col_name, col_type in columns:
        try:
            db.session.execute(db.text(f"ALTER TABLE deliveries ADD COLUMN {col_name} {col_type};"))
            db.session.commit()
            print(f"Column {col_name} added successfully to deliveries table.")
        except Exception as e:
            if "duplicate column name" in str(e).lower():
                print(f"Column {col_name} already exists in deliveries table.")
            else:
                print(f"Migration info for {col_name}:", e)
