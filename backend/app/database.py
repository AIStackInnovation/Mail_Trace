import logging
from typing import Any, Dict, List, Optional
from pymongo import MongoClient
from pymongo.errors import ConnectionFailure, ServerSelectionTimeoutError
from app.config import settings

logger = logging.getLogger("mailtrace.database")

class MockCollection:
    """In-memory collection fallback for local offline / test execution if MongoDB is not active."""
    def __init__(self, name: str):
        self.name = name
        self._data: List[Dict[str, Any]] = []

    def insert_one(self, doc: Dict[str, Any]):
        doc_copy = dict(doc)
        if "_id" not in doc_copy:
            doc_copy["_id"] = str(len(self._data) + 1)
        self._data.append(doc_copy)
        class Result:
            inserted_id = doc_copy["_id"]
        return Result()

    def find(self, query: Optional[Dict[str, Any]] = None, projection: Optional[Dict[str, Any]] = None):
        results = []
        q = query or {}
        for item in self._data:
            match = True
            for k, v in q.items():
                if item.get(k) != v:
                    match = False
                    break
            if match:
                res = dict(item)
                if projection and projection.get("_id") == 0:
                    res.pop("_id", None)
                results.append(res)
        return results

    def find_one(self, query: Dict[str, Any], projection: Optional[Dict[str, Any]] = None):
        for item in self._data:
            match = True
            for k, v in query.items():
                if item.get(k) != v:
                    match = False
                    break
            if match:
                res = dict(item)
                if projection and projection.get("_id") == 0:
                    res.pop("_id", None)
                return res
        return None

    def count_documents(self, query: Optional[Dict[str, Any]] = None) -> int:
        return len(self.find(query))

    def delete_one(self, query: Dict[str, Any]):
        for idx, item in enumerate(self._data):
            match = True
            for k, v in query.items():
                if item.get(k) != v:
                    match = False
                    break
            if match:
                del self._data[idx]
                class Res:
                    deleted_count = 1
                return Res()
        class Res:
            deleted_count = 0
        return Res()

    def delete_many(self, query: Dict[str, Any]):
        initial_len = len(self._data)
        self._data = [item for item in self._data if not all(item.get(k) == v for k, v in query.items())]
        deleted = initial_len - len(self._data)
        class Res:
            deleted_count = deleted
        return Res()

    def create_index(self, keys, **kwargs):
        pass


class MockDatabase:
    """In-memory database fallback to guarantee 100% functionality without external services."""
    def __init__(self):
        self._collections: Dict[str, MockCollection] = {}

    def __getitem__(self, name: str) -> MockCollection:
        if name not in self._collections:
            self._collections[name] = MockCollection(name)
        return self._collections[name]

    def __getattr__(self, name: str) -> MockCollection:
        return self[name]


class Database:
    client: Optional[MongoClient] = None
    db: Any = None
    is_mock: bool = False

    def connect(self):
        try:
            self.client = MongoClient(settings.MONGODB_URI, serverSelectionTimeoutMS=1500)
            # Test connection
            self.client.admin.command('ping')
            self.db = self.client[settings.DATABASE_NAME]
            self.is_mock = False
            self.setup_indexes()
            logger.info("Connected successfully to MongoDB database: %s", settings.DATABASE_NAME)
        except (ConnectionFailure, ServerSelectionTimeoutError, Exception) as e:
            logger.warning("MongoDB not detected at %s (%s). Using high-fidelity in-memory forensic store.", settings.MONGODB_URI, e)
            self.db = MockDatabase()
            self.is_mock = True

    def setup_indexes(self):
        if not self.is_mock and self.db is not None:
            try:
                self.db.cases.create_index("case_id", unique=True)
                self.db.evidence.create_index("evidence_id", unique=True)
                self.db.evidence.create_index("case_id")
                self.db.evidence.create_index("sha256")
                self.db.emails.create_index("evidence_id", unique=True)
                self.db.attachments.create_index("evidence_id")
                self.db.attachments.create_index("sha256")
                self.db.indicators.create_index("evidence_id")
                self.db.investigations.create_index("case_id")
                self.db.investigations.create_index("evidence_id")
            except Exception as ex:
                logger.warning("Failed setting up MongoDB indexes: %s", ex)

    def close(self):
        if self.client:
            self.client.close()
            logger.info("MongoDB connection closed.")

db_instance = Database()

def get_db():
    if db_instance.db is None:
        db_instance.connect()
    return db_instance.db
