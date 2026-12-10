// Side-by-side (stacked on mobile) "before and after" code blocks.
export default function CodeCompare({ vulnerable, secure, vulnLabel = 'Vulnerable', secureLabel = 'Fixed' }) {
  return (
    <div className="code-compare">
      <figure className="code-block code-vuln">
        <figcaption>✗ {vulnLabel}</figcaption>
        <pre>
          <code>{vulnerable.trim()}</code>
        </pre>
      </figure>
      <figure className="code-block code-secure">
        <figcaption>✓ {secureLabel}</figcaption>
        <pre>
          <code>{secure.trim()}</code>
        </pre>
      </figure>
    </div>
  );
}
