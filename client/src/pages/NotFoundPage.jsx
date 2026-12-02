import { Link } from "react-router-dom";
import { useDocumentTitle } from "../hooks.js";

export default function NotFoundPage() {
  useDocumentTitle("Page not found");
  return (
    <section className="card state">
      <h1>Page not found</h1>
      <p>The page you are looking for does not exist.</p>
      <Link className="btn" to="/">Back to transactions</Link>
    </section>
  );
}
