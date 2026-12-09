# StudioSpace AI — System Architecture

> **Product:** AI 3D Interior Design Assistant (StudioSpace AI) v1.0  
> **Target Release:** Q1 2027  
> **Stack:** React 19, Vite 7, TypeScript, Tailwind CSS, Three.js (`three@0.187.0`), React Three Fiber (`v9.8`), Drei (`v10.7`), Zustand, i18next, jsPDF, Supabase (GoTrue, PostgreSQL + RLS, Realtime, Storage, Deno Edge Functions).

---

## 1. High-Level System Architecture

```mermaid
flowchart TB
    subgraph Client["Client Browser / Mobile PWA (React 19 + Vite 7 + TypeScript)"]
        UI["UI Layer (Tailwind CSS + Lucide + i18next)"]
        AuthClient["Auth & Session Guard (onAuthStateChange)"]
        Store["Zustand 60 FPS Scene Store (Debounced 800ms PATCH)"]
        R3F["3D Studio Engine (Three.js + R3F + Drei + Draco .glb)"]
        Media["Media Pipeline (1536px Downsampler + TUS/XHR Upload)"]
        Voice["Voice Input (Web Speech API)"]
        PDF["Report Exporter (jsPDF)"]
    end

    subgraph Supabase["Supabase Backend (Zero Client-Side Secrets)"]
        GoTrue["GoTrue Auth (Email/Password + Google select_account)"]
        PG["PostgreSQL + Row-Level Security (RLS)"]
        RT["Supabase Realtime (Metrics & Activity Feeds)"]
        Storage["Storage Buckets (room-photos [Private], avatars [Public])"]
        Edge["Deno Edge Functions (JWT-Authenticated)"]
    end

    subgraph AIGateway["Server-Side AIProviderAdapter"]
        Gemini["Google Gemini (gemini-4-hydrogen, gemini-4-neon, gemini-nano-banana-2.1, gemini-3.5-transcribe)"]
        Grok["xAI Grok (grok-4.7 / grok-4.20-0309-non-reasoning)"]
        OpenRouter["OpenRouter (seedream-4.5, gpt-image-2, require_parameters: true)"]
        Ollama["Local Ollama / LM Studio (127.0.0.1:11434 — gemma4:e4b, gemma4:12b, qwen3-vl:8b)"]
    end

    UI --> AuthClient
    UI --> Store
    Store <--> R3F
    UI --> Media
    UI --> Voice
    UI --> PDF

    AuthClient <--> GoTrue
    Media --> Storage
    Store <--> PG
    RT --> UI
    UI --> Edge

    Edge --> Gemini
    Edge --> Grok
    Edge --> OpenRouter
    Media -.->|"Optional Offline Mode (Zod Fallback)"| Ollama
    Ollama -.->|"Escalate on Failure"| Edge
```

---

## 2. Core Data & Execution Flows

### 2.1 Room Upload & Multimodal AI Analysis Pipeline

```mermaid
sequenceDiagram
    actor User
    participant Client as React Client
    participant Storage as Supabase Storage (room-photos)
    participant Edge as Edge Function (analyzeRoom)
    participant AI as AIProviderAdapter (gemini-4-hydrogen)
    participant DB as PostgreSQL (RLS)

    User->>Client: Select / Capture Room Photo (<= 15 MB)
    Client->>Client: Validate MIME & Downsample longest edge to <= 1536px
    Client->>Storage: TUS / Signed URL Upload (0% -> 100% progress)
    Storage-->>Client: Upload Complete (storage_path)
    Client->>Edge: POST /analyzeRoom (JWT + design_id + storage_path)
    Edge->>AI: Multimodal Vision + Strict JSON Schema
    AI-->>Edge: roomType, colors, [0,1000] bounding boxes, 7 themes, Vastu, INR budget
    Edge->>DB: Insert room_analyses & update designs.initial_scene_json
    Edge-->>Client: Structured Analysis & 7-Theme Payload
    Client->>User: Render Bounding-Box Overlay + 7 Themes + 3D Scene
```

### 2.2 60 FPS 3D Studio & Auto-Persistence
- **Single `<Canvas>` Architecture:** `dpr={[1, 2]}`, back-face-culled cutaway walls, `<OrbitControls>` (Isometric, Top-Down, Eye-Level presets), and `<TransformControls>` (floor-constrained `Y=0` move with 2D XZ collision detection, `15°` snap rotate, `0.6x–1.5x` clamped scale).
- **State Synchronization:** User interactions mutate Zustand at 60 FPS. A debounced (`800 ms`) subscriber issues `PATCH` updates to `designs.scene_json`. Clicking **Reset 3D Layout** restores `designs.initial_scene_json`.

---

## 3. Database Schema & Multi-Tenant Security (PostgreSQL + RLS)

All tables enforce Row-Level Security (`auth.uid() = user_id`), except public read-only sharing on `designs` when `is_public = true` via `share_token`.

| Table | Key Columns | Purpose |
| :--- | :--- | :--- |
| `profiles` | `id` (UUID PK, FK `auth.users`), `full_name`, `email`, `avatar_url`, `preferred_language`, `updated_at` | User profile & language preference (auto-created via `AFTER INSERT` trigger) |
| `designs` | `id` (UUID PK), `user_id` (FK), `title`, `status`, `room_dimensions` (JSONB), `selected_theme`, `vastu_enabled`, `budget_estimate_inr` (JSONB), `initial_scene_json` (JSONB), `scene_json` (JSONB), `is_public`, `share_token`, `last_viewed_at` | Core project state, 3D scene graph, and public share link |
| `room_photos` | `id` (UUID PK), `design_id` (FK), `user_id` (FK), `storage_path`, `mime_type`, `file_size_bytes`, `width`, `height`, `is_primary` | Uploaded room photographs in private `room-photos` bucket |
| `room_analyses` | `id` (UUID PK), `design_id` (FK), `photo_id` (FK), `provider_used`, `model_used`, `analysis_json` (JSONB), `recommendations_json` (JSONB) | Structured AI room inventory, `[0,1000]` bounding boxes, and 7-theme plans |
| `design_comparisons` | `id` (UUID PK), `design_id` (FK), `user_id` (FK), `source_photo_id` (FK), `redesigned_storage_path`, `render_mode` (`2d_ai \| 3d_snapshot`) | Before-and-after 2D AI & 3D snapshot comparisons |
| `design_messages` | `id` (UUID PK), `design_id` (FK), `user_id` (FK), `role` (`user \| assistant`), `content`, `provider_used` | Context-aware multilingual chatbot history |

---

## 4. Frontend Module Structure

```text
src/
├── main.tsx                 # App entry, i18next initialization
├── App.tsx                  # Router + onAuthStateChange (INITIAL_SESSION) guard
├── types/
│   └── index.ts             # Strict TypeScript interfaces for PRD schemas
├── store/
│   ├── useAuthStore.ts      # Session, profile, and route protection state
│   └── useStudioStore.ts    # 60 FPS 3D scene state, lighting, selection, undo/reset
├── i18n/
│   └── index.ts             # 8-language support (en, hi, kn, ta, te, mr, bn, ml)
├── pages/
│   ├── AuthPage.tsx         # Email/Password, Google select_account, PASSWORD_RECOVERY
│   ├── DashboardPage.tsx    # Live metrics, recent rooms, project lifecycle
│   ├── StudioPage.tsx       # 3-column desktop / mobile bottom-sheet 3D workspace
│   └── SharePage.tsx        # Read-only public /share/:share_token 3D viewer
└── components/
    ├── upload/              # Drag-drop uploader, 0-100% progress, [0,1000] bbox overlay
    ├── themes/              # 7 curated themes, Vastu Shastra toggle, INR budget cards
    ├── studio3d/            # R3F <Canvas>, room shell, Orbit/TransformControls, catalog
    ├── comparison/          # Draggable Before/After slider, side-by-side, PNG export
    ├── chat/                # Multilingual voice + text assistant with "Apply to 3D"
    └── export/              # jsPDF multi-page client proposal generator
```

---

## 5. Non-Functional Guardrails
- **Zero Client-Side Secrets:** No `VITE_*` keys for Gemini, Grok, or OpenRouter.
- **3D Performance:** `dpr={[1, 2]}`, Draco `.glb` models `<= 600 KB`, geometry/texture disposal on unmount.
- **INR Budget Disclaimer:** All cost estimates explicitly labeled as *planning estimates* rather than guaranteed retail quotes.
