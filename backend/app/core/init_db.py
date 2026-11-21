from app.core.database import Base, engine
from app.models import Interview


def init_db():
    Base.metadata.create_all(bind=engine)
    print("Database tables created successfully!")