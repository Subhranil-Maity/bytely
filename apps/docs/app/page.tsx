'use client'

import '@scalar/api-reference/style.css'
import { ApiReferenceReact } from '@scalar/api-reference-react'

export default function ApiDocsPage() {
  return (
    <div style={{ height: "100vh" }}>
      <div style={{ height: "100%", overflow: "auto" }}>
        <ApiReferenceReact
          configuration={{
            url: "/swagger.json",
          }}
        />
      </div>
    </div>
  );
}