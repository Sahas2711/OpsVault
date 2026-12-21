export default function PrivacyPolicyPage() {
  return (
    <div className="page-shell">
      <h1>Privacy Policy</h1>
      <p className="muted">Last updated: December 21, 2026</p>

      <h2>1. Introduction</h2>
      <p>
        OpsVault ("we", "our", "the platform") is an incident intelligence and engineering
        knowledge platform. This Privacy Policy explains how we collect, use, and protect your
        information when you use the platform.
      </p>

      <h2>2. Information We Collect</h2>
      <ul>
        <li>Account details: name, email address, and password (stored as a bcrypt hash).</li>
        <li>Incident, service, runbook, and review data you create or edit.</li>
        <li>Usage metadata such as request timestamps and IP addresses for security and audit.</li>
      </ul>

      <h2>3. How We Use Your Information</h2>
      <ul>
        <li>To provide and secure the platform.</li>
        <li>To manage user accounts and role-based access.</li>
        <li>To maintain audit trails for incident lifecycle events.</li>
        <li>To improve reliability and investigate issues.</li>
      </ul>

      <h2>4. Data Storage and Security</h2>
      <p>
        Data is stored in a MongoDB database. Passwords are hashed using bcrypt. Authentication
        uses JSON Web Tokens (JWT) with a server-side secret. We do not store plaintext passwords.
      </p>

      <h2>5. Data Sharing</h2>
      <p>
        We do not sell or share your personal data with third parties. Data may be disclosed only
        when required by law or to protect the platform from abuse.
      </p>

      <h2>6. Your Rights</h2>
      <p>
        You may request access to, correction of, or deletion of your personal data by contacting
        the platform administrator. Account deletion requests are handled by an Admin.
      </p>

      <h2>7. Cookies and Local Storage</h2>
      <p>
        The platform stores an authentication token in your browser's local storage under the key
        "opsvault.token". No tracking cookies are used.
      </p>

      <h2>8. Changes to This Policy</h2>
      <p>
        We may update this policy from time to time. Changes are effective when posted on this page.
      </p>

      <h2>9. Contact</h2>
      <p>
        For questions about this policy, contact the platform administrator.
      </p>
    </div>
  );
}
