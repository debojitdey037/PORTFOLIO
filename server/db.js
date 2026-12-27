import fs from "fs";
import { MongoClient } from "mongodb";

const MONGODB_URI = process.env.MONGODB_URI;
let db = null;
let connectPromise = null;

export async function connectDb() {
  if (!MONGODB_URI) return null;
  if (db) return db;
  if (connectPromise) return connectPromise;

  connectPromise = (async () => {
    try {
      const client = new MongoClient(MONGODB_URI, {
        serverSelectionTimeoutMS: 5000,
      });
      await client.connect();
      db = client.db("portfolio");
      console.log("Connected to MongoDB Atlas");
      return db;
    } catch (err) {
      console.error("MongoDB connection error, falling back to JSON files:", err.message);
      connectPromise = null;
      return null;
    }
  })();

  return connectPromise;
}

function readJsonFallback(filePath, initialData) {
  try {
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, JSON.stringify(initialData, null, 2));
      return initialData;
    }
    return JSON.parse(fs.readFileSync(filePath, "utf-8"));
  } catch {
    return initialData;
  }
}

function writeJsonFallback(filePath, data) {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
  } catch {}
}

export async function getCollectionDocs(collectionName, fallbackFile, initialData) {
  const database = await connectDb();
  if (!database) {
    return readJsonFallback(fallbackFile, initialData);
  }
  try {
    const col = database.collection(collectionName);
    const docs = await col.find({}, { projection: { _id: 0 } }).toArray();
    if (docs.length === 0) {
      const seed = readJsonFallback(fallbackFile, initialData);
      if (Array.isArray(seed) && seed.length > 0) {
        const ops = seed.map((d) => ({
          updateOne: {
            filter: { id: d.id },
            update: { $setOnInsert: { ...d } },
            upsert: true,
          },
        }));
        await col.bulkWrite(ops, { ordered: false });
      }
      return seed;
    }
    const seen = new Set();
    return docs.filter((d) => {
      if (!d.id || seen.has(d.id)) return false;
      seen.add(d.id);
      return true;
    });
  } catch (err) {
    console.error(`MongoDB read error (${collectionName}):`, err.message);
    return readJsonFallback(fallbackFile, initialData);
  }
}

export async function saveCollectionDocs(collectionName, fallbackFile, docs) {
  writeJsonFallback(fallbackFile, docs);
  const database = await connectDb();
  if (!database || !Array.isArray(docs)) return;
  try {
    const col = database.collection(collectionName);
    if (docs.length === 0) {
      await col.deleteMany({});
      return;
    }
    const ids = docs.map((d) => d.id).filter(Boolean);
    const ops = docs.map((d) => ({
      updateOne: {
        filter: { id: d.id },
        update: { $set: { ...d } },
        upsert: true,
      },
    }));
    await col.bulkWrite(ops, { ordered: false });
    if (ids.length > 0) {
      await col.deleteMany({ id: { $nin: ids } });
    }
  } catch (err) {
    console.error(`MongoDB write error (${collectionName}):`, err.message);
  }
}

export async function getSingletonDoc(collectionName, docKey, fallbackFile, initialData) {
  const database = await connectDb();
  if (!database) {
    return { ...initialData, ...readJsonFallback(fallbackFile, initialData) };
  }
  try {
    const col = database.collection(collectionName);
    const doc = await col.findOne({ _docKey: docKey }, { projection: { _id: 0, _docKey: 0 } });
    if (!doc) {
      const seed = { ...initialData, ...readJsonFallback(fallbackFile, initialData) };
      await col.updateOne(
        { _docKey: docKey },
        { $set: { _docKey: docKey, ...seed } },
        { upsert: true }
      );
      return seed;
    }
    return { ...initialData, ...doc };
  } catch (err) {
    console.error(`MongoDB read error (${collectionName}/${docKey}):`, err.message);
    return { ...initialData, ...readJsonFallback(fallbackFile, initialData) };
  }
}

export async function saveSingletonDoc(collectionName, docKey, fallbackFile, data) {
  writeJsonFallback(fallbackFile, data);
  const database = await connectDb();
  if (!database) return;
  try {
    const col = database.collection(collectionName);
    await col.updateOne(
      { _docKey: docKey },
      { $set: { _docKey: docKey, ...data } },
      { upsert: true }
    );
  } catch (err) {
    console.error(`MongoDB write error (${collectionName}/${docKey}):`, err.message);
  }
}
