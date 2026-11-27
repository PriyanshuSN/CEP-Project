from app import app, db

with app.app_context():
    try:
        db.session.execute(db.text("ALTER TABLE contact_messages ADD COLUMN is_read BOOLEAN DEFAULT 0;"))
        db.session.commit()
        print("Column is_read added successfully to SQLite.")
    except Exception as e:
        if "duplicate column name" in str(e).lower():
            print("Column is_read already exists.")
        else:
            print("Migration info:", e)
