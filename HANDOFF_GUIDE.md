# Asset Integrity Protocol: Infrastructure Sovereignty & Handoff

This protocol defines the architectural standards, security parameters, and operational continuity procedures required for the successful transition of the ₹24,99,990 Andaman Fiesta platform. It ensures absolute sovereignty over digital assets and infrastructure integrity.

---

## 1. The Technological Moat: Architectural Specifications

The platform is engineered with a high-performance, resilient stack designed to provide a competitive advantage through speed, reliability, and security.

*   **Core Engine**: React 18 powered by Vite for rapid HMR and optimized production bundles.
*   **Type Safety**: Comprehensive TypeScript implementation ensuring runtime stability and developer ergonomics.
*   **Aesthetic Layer**: Tailwind CSS paired with Framer Motion for premium, motion-rich user experiences.
*   **Component Governance**: Radix UI & Shadcn/UI for accessible, high-fidelity interface primitives.
*   **Data Orchestration**: TanStack Query for robust server-state synchronization and cache management.
*   **Infrastructure Sovereignty**: Supabase (PostgreSQL) for relational data, authentication, and secure Edge computing.
*   **Fiscal Integration**: Stripe API utilizing secure deposit/balance logic for complex transaction flows.

---

## 2. Operational Continuity: Local Environment & Runtime Setup

To maintain development velocity and ensure environment parity, follow these standardized procedures:

### A. Dependency Initialization
Execute the following to synchronize the local runtime with the production specification:
```bash
npm install
```

### B. Environment Configuration
Establish the `.env` foundation. Secure these keys as they grant access to the platform's vital organs:
```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_STRIPE_PUBLISHABLE_KEY=your_stripe_pk
```

### C. Development Runtime
Invoke the local server to audit changes in a sandboxed environment:
```bash
npm run dev
```
Access the environment at: `http://localhost:8080`.

---

## 3. Database Sovereignty & Permission Architecture

Infrastructure control must be absolute. The following steps ensure the transition of power and the enforcement of security protocols.

### Project Ownership Transfer
1.  Navigate to the **Supabase Dashboard**.
2.  Access **Settings** > **Team**.
3.  Invite the principal stakeholder's credentials with **Owner** privileges.
4.  Upon acceptance, the primary owner should revoke all legacy developer access to finalize sovereignty.

### Security & Access Control
*   **Row-Level Security (RLS)**: Enforced on all critical schemas (`packages`, `bookings`, `transactions`) to prevent unauthorized data exfiltration.
*   **Role-Based Access Control (RBAC)**: Managed via the `user_roles` table. Admin elevation must be performed via authenticated SQL execution or secure dashboard intervention.

---

## 4. Production Readiness: Domain & Infrastructure Pointing

The final transition to the live `andamanfiesta.com` environment requires precision in infrastructure configuration.

### Deployment Pipeline
*   **Build Optimization**: `npm run build`
*   **Target Artifacts**: `/dist` directory.

### Infrastructure Pointing (DNS)
1.  **A Record**: Map the apex domain (`andamanfiesta.com`) to the designated production IP.
2.  **CNAME**: Direct the `www` subdomain to the provider's unique alias.
3.  **SSL/TLS**: Verify that the certificate authority has issued valid encryption keys for all endpoints.

---

## 5. Strategic API Integrations

### Fiscal Gateway (Stripe)
*   **Verification Loop**: Webhooks must be configured to point to the Supabase Edge Function `/stripe-webhook`.
*   **Secrets Management**: Deploy production keys via the Supabase CLI:
    ```bash
    supabase secrets set STRIPE_SECRET_KEY=sk_live_...
    ```

### Modular Expansion (Ferry Services)
The architecture is prepared for 3rd-party API ingestion (e.g., Makruzz). Transitioning from manual to automated ferry inventory requires:
1.  Credential acquisition from providers.
2.  Integration of endpoints within `src/pages/FerryServices.tsx`.
3.  Data mapping via secure Edge Functions to maintain frontend decoupling.

---

## 6. Integrity Maintenance & Scaling

*   **Automated Continuity**: Daily database snapshots are active within the Supabase Pro tier.
*   **Stateless Operations**: Edge Functions handle sensitive logic (payments, notification triggers), ensuring the client-side remains an agile, high-speed delivery vehicle.

---
**Protocol Authorized By: Asset Integrity Lead**
