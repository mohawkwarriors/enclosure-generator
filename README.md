# Clamshell Studio — Parametric Lip-and-Groove Enclosure Generator (`.STEP` / `.STL` / CadQuery `.PY`)

An interactive **Product Design, Mechanical Engineering, and Consumer Electronics Enclosure Configurator** built in a single self-contained HTML/WebGL2 application. It generates production-architected two-piece clamshell enclosures with **100% watertight 2-manifold B-Rep `.STEP` (ISO 10303-21 AP214)**, **Binary `.STL`**, and **CadQuery OpenCASCADE `.PY`** exports—zero external CAD server required.

![Clamshell Studio — Form Factor & Envelope Configurator](docs/studio_overview.png)

---

## Key Capabilities

### 1. 6 One-Click Form Factor Archetypes & Flexible Interior Sizing (`01 Form`)
- **Form Factor Presets**: **IoT Sensor Pod**, **Pocket Synth**, **Telemetry Puck** (squircle), **Field Gateway** (IP54 RF/LAN), **Smart Dongle** (slim 2-end bolt), and **Blank Project Box** (empty cavity).
- **With PCB vs. Empty Box**: Toggle internal electronics on or off to design either a PCB housing or a clean empty project enclosure with live internal cavity volume readouts.
- **Outer Box vs. Fit My PCB**: Enter exact board dimensions (**PCB Length**, **PCB Width**, **Max Part Z**, **Edge Margin**) or select a quick dev-board preset (**ESP32 DevKitC**, **Raspberry Pi Zero 2 W**, **Arduino Nano**, **Adafruit Feather**, **Raspberry Pi Pico**) to automatically compute the drafted outer envelope.

### 2. Core & Cavity Molding Draft (`02 Draft`)
- Supports **Injection Molded PC/ABS** (`1.5°` VDI 24 matte), **Deep Textured Industrial Mold** (`2.5°` MT-11020), and **3D-Print Prototype** (`0.0°` FDM/SLA/MJF) presets.
- Automatically tapers both exterior cavity and interior core walls along the mold draw axes ($+\vec{Z}$ / $-\vec{Z}$) while computing per-side draft taper deltas.

### 3. Engineered Parting-Line Lip-and-Groove Presets (`03 Joint`)
- Four one-click tolerance presets (**Injection Mold**, **FDM / 3D Print**, **SLA Resin / CNC**, and **Rugged IP54 Seal**) automatically configure radial slip clearance ($C_{\text{radial}}$), axial tip relief ($C_{\text{axial}}$), 45° cosmetic shadow reveal ($C_{\text{reveal}}$), standing lip width/height, and self-centering lead-in chamfer—with optional collapsed fine-tune sliders.

### 4. 9 Slider-Free Parting-Line Peripherals & I/O Bundles (`04 Ports`)
- True CAD parting-line cutouts (0 side-actions / 0 mold sliders) with live 3D hardware previews:
  - **USB-C Receptacle** (hollow 4-wall brushed shell + center tongue)
  - **Tactile Power Button** (protruding elastomer actuator + switch body)
  - **Status LED Light-Pipe** (frosted diffuser)
  - **3.5 mm TRS Audio Jack** (coaxial stainless bezel)
  - **MicroSD Card Slot** (push-push steel cage)
  - **5.5 mm DC Barrel Jack** (bulkhead + brass center pin)
  - **SMA / RF Antenna Jack** (machined gold hex nut + PTFE + center pin)
  - **RJ45 Ethernet Port** (shielded modular jack + dual link LEDs)
  - **Thermal Vent Louvers** (convection grille slats)
- Includes 1-click I/O bundles (**Minimal USB-C**, **Audio & SD**, **Field RF / LAN**, **Sealed**).

![Field Gateway — 6-Point Bosses, SMA RF, RJ45 Ethernet & DC Barrel](docs/field_gateway_io.png)

### 5. 4 Watertight Screw Boss Layouts & Native CAD Export (`05 Export`)
- **4-Corner**, **6-Point Perimeter**, **2-Ends Axial**, and **Screwless (Snap-Fit Alignment Ribs)** topologies—all constructed with exact shared-vertex manifold partitioning so every exported `.STEP` and `.STL` solid passes Euler edge verification ($2E = 3F$, **0 open edges, 0 non-manifold edges, 0 degenerate triangles**).
- Supports **M2.0**, **M2.5**, and **M3.0** fasteners with **Heat-Set Brass Inserts**, **Thread-Forming (Plastite)**, or **Tapped** top bores, coaxial alignment collars, bottom counterbores, and anti-sink wall tie-ribs.

![Cross-Section View — Lip-and-Groove Labyrinth & PCB Stackup](docs/cross_section.png)

### 6. Real-Time 6-Pass WebGL2 PBR Studio Preview
- Custom zero-dependency WebGL2 engine featuring an **Industrial Design Prototype Maquette** look-dev pipeline: Oren-Nayar micro-grained diffuse shading, 2048×2048 24-tap Vogel-Disk PCF soft shadows, 16-sample hemisphere SSAO with separable bilateral blur, procedural studio HDRI cubemap reflections, Khronos PBR Neutral filmic tone mapping, crisp **CAD Lines** crease overlay, and full-screen FXAA 3.11 + micro-dither.
- Includes **Exploded**, **Mated**, and **Cross-Section** views plus 1-click **2× High-Res PNG Studio Snapshot** export.

---

## Quick Start

### Run Locally
Open [`index.html`](./index.html) directly in any modern WebGL2-capable browser, or serve locally:

```bash
python3 -m http.server 8080
# Open http://localhost:8080
```

### Verify Watertight CAD Exports
Run the automated topological verifier (requires Node.js 18+):

```bash
node verify_cad_exports.js
```

This audits all 7 built-in archetypes across all 4 screw layouts (`0`, `2`, `4`, `6` bosses) and confirms:
- `openBoundaryEdges: 0`
- `nonManifoldEdges: 0`
- `degenerateTris: 0`
- `reversedOrientationPairs: 0`
- Regenerates sample watertight `.STL` and `.STEP` assemblies in [`sample_exports/`](./sample_exports/).

---

## Repository Structure

| File | Description |
| :--- | :--- |
| [`index.html`](./index.html) | Self-contained interactive 5-step parametric CAD studio, 6-pass WebGL2 PBR renderer, 9-rule DFM audit engine, and `.STEP` / `.STL` / `.PY` exporters. |
| [`verify_cad_exports.js`](./verify_cad_exports.js) | Automated watertight 2-manifold B-Rep verifier across all form factors and screw boss layouts. |
| [`sample_exports/`](./sample_exports/) | Verified sample ISO 10303-21 `.STEP` and Binary `.STL` clamshell assemblies. |
| [`docs/`](./docs/) | High-resolution studio preview renders. |
