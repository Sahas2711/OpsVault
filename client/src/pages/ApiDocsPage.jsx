import { useEffect, useRef } from 'react';

export default function ApiDocsPage() {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Load Swagger UI CSS
    const cssLink = document.createElement('link');
    cssLink.rel = 'stylesheet';
    cssLink.href = 'https://unpkg.com/swagger-ui-dist@5.17.14/swagger-ui.css';
    document.head.appendChild(cssLink);

    // Load Swagger UI bundle
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/swagger-ui-dist@5.17.14/swagger-ui-bundle.js';
    script.async = true;
    script.onload = () => {
      if (window.SwaggerUIBundle && containerRef.current) {
        window.SwaggerUIBundle({
          url: '/openapi.json',
          dom_id: '#swagger-ui-container',
          presets: [window.SwaggerUIBundle.presets.apis, window.SwaggerUIBundle.SwaggerUIStandalonePreset],
          layout: 'StandaloneLayout',
          deepLinking: true,
          tryItOutEnabled: true,
        });
      }
    };
    document.body.appendChild(script);

    return () => {
      document.head.removeChild(cssLink);
      document.body.removeChild(script);
    };
  }, []);

  return (
    <div>
      <h1 style={{ padding: '1rem' }}>OpsVault API Documentation</h1>
      <div id="swagger-ui-container" ref={containerRef} />
    </div>
  );
}
