export function notFound(req, res) {
  res.status(404).json({ message: "Route not found" });
}
export function errorHandler(error, req, res, next) {
  console.error(error);
  if (error.code === 11000) return res.status(409).json({ message: "An account with this email already exists" });
  if (error.name === "ValidationError") return res.status(400).json({ message: "Invalid input" });
  res.status(error.status || 500).json({ message: error.status ? error.message : "Something went wrong" });
}