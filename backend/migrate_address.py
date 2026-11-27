from app import app, db

with app.app_context():
    try:
        db.session.execute(db.text("ALTER TABLE users ADD COLUMN address VARCHAR(255);"))
        db.session.commit()
        print("Column address added successfully to users table.")
    except Exception as e:
        if "duplicate column name" in str(e).lower():
            print("Column address already exists in users table.")
        else:
            print("Migration info:", e)
