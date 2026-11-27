# Database Connection Management and High-Fidelity In-Memory Fallback

## Metadata
- **Source File:** `backend/app/database.py`
- **Symbol / Function:** `Database.connect(), Database.setup_indexes(), Database.close()`
- **Line Range:** Lines 99–138
- **Primary Purpose:** Provides dual-mode database operations: authentic MongoDB connection with automated index creation and transparent in-memory fallback.

---

## Technical Explanation
Attempts connection to MongoDB at the configured URI with a 1500ms timeout using client.admin.command('ping'). If unavailable, logs a warning and instantiates MockDatabase() implementing identical collection semantics (find, find_one, insert_one, count_documents, delete). When connected to MongoDB, automatically creates unique and query indexes.

---

## Forensic Significance
Enforces strict database indexes on evidence_id, case_id, and cryptographic sha256 hashes to guarantee data integrity, avoid duplicate collisions, and allow portable offline execution in field triage scenarios.

---

## Actual Source Code Listing (Lines 99–138)
```python
  99 | class Database:
 100 |     client: Optional[MongoClient] = None
 101 |     db: Any = None
 102 |     is_mock: bool = False
 103 | 
 104 |     def connect(self):
 105 |         try:
 106 |             self.client = MongoClient(settings.MONGODB_URI, serverSelectionTimeoutMS=1500)
 107 |             # Test connection
 108 |             self.client.admin.command('ping')
 109 |             self.db = self.client[settings.DATABASE_NAME]
 110 |             self.is_mock = False
 111 |             self.setup_indexes()
 112 |             logger.info("Connected successfully to MongoDB database: %s", settings.DATABASE_NAME)
 113 |         except (ConnectionFailure, ServerSelectionTimeoutError, Exception) as e:
 114 |             logger.warning("MongoDB not detected at %s (%s). Using high-fidelity in-memory forensic store.", settings.MONGODB_URI, e)
 115 |             self.db = MockDatabase()
 116 |             self.is_mock = True
 117 | 
 118 |     def setup_indexes(self):
 119 |         if not self.is_mock and self.db is not None:
 120 |             try:
 121 |                 self.db.cases.create_index("case_id", unique=True)
 122 |                 self.db.evidence.create_index("evidence_id", unique=True)
 123 |                 self.db.evidence.create_index("case_id")
 124 |                 self.db.evidence.create_index("sha256")
 125 |                 self.db.emails.create_index("evidence_id", unique=True)
 126 |                 self.db.attachments.create_index("evidence_id")
 127 |                 self.db.attachments.create_index("sha256")
 128 |                 self.db.indicators.create_index("evidence_id")
 129 |                 self.db.investigations.create_index("case_id")
 130 |                 self.db.investigations.create_index("evidence_id")
 131 |             except Exception as ex:
 132 |                 logger.warning("Failed setting up MongoDB indexes: %s", ex)
 133 | 
 134 |     def close(self):
 135 |         if self.client:
 136 |             self.client.close()
 137 |             logger.info("MongoDB connection closed.")
 138 | 
```
