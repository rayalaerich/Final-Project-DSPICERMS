// The red message that appears next to a form field (FR7)
export default function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p className="error" id={id}>
      ⚠ {message}
    </p>
  );
}
