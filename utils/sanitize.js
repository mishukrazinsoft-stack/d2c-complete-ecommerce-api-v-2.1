const sanitizeDocument = (doc) => {
  if (!doc) return doc;
  const obj = typeof doc.toObject === "function" ? doc.toObject() : { ...doc };
  delete obj.password;
  return obj;
};

const sanitizeDocuments = (docs) => Array.isArray(docs) ? docs.map(sanitizeDocument) : docs;

module.exports = { sanitizeDocument, sanitizeDocuments };
