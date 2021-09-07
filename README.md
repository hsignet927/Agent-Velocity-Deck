# Agent-Velocity-Deck

A suite of high-performance tools designed for orchestrating complex software agents, providing real-time visualization of workflows, and executing comprehensive development testing cycles in a unified manner. Agent-Velocity-Deck empowers developers and system architects to manage complex tasks through automated logic execution, motion controls, and detailed behavioral analysis.

## 🚀 Features

Agent-Velocity-Deck integrates multiple specialized modules designed to accelerate the entire development lifecycle.

**Agent Orchestration & Instruction:**
*   **Agent Communication:** Defines precise agent instructions and establishes instruction paradigms for sophisticated software agent workflow management.
*   **Instruction & Prompt Architecture:** Systems for defining agent planning and prompt architectures to ensure high-quality, structured agent responses.
*   **Notification Deduping:** Tools for efficient management and deduplication of push notification completions.
*   **Workspace Utility:** Core utilities for structuring agent interactions and module dependencies.

**Motion & Automation Tools:**
*   **Advanced Scrolling:** Specialized tools to analyze and control video content via synchronized scroll actions.
*   **Keyboard Layouts:** Management systems for precise physical keyboard layout integration into agent controls.
*   **Interaction Engine:** Core functionalities for advanced input simulation and motion control to automate desktop interactions.

**Real-Time Visualization & Data:**
*   **Live HUD:** Components for real-time visualization (including a Nebula HUD) of agent states and execution flow.
*   **3D Point Cloud Preview:** Tools for rendering and previewing spatial or data metrics via WebGL (e.g., WebGL Point Cloud Previewer).

**Comprehensive Testing & Validation:**
*   **Unit & Integration Testing:** Extensive suite of testing modules (`テスト/` directories) for verifying agent logic, promise resolution, SQL data integrity, file system states, and code execution results.
*   **Schema Validation:** Automatic schema checking and validation for structured data formats (e.g., AJV schema validation).
*   **Code Analysis & Judge:** Features that analyze code actions, judge responses, and perform HTML/text analysis.
*   **Data Validation:** Tools for ensuring data consistency through buffer comparison and bounds validation checks.

**Networking & Setup:**
*   **External Services:** Interface capabilities for interacting with external data servers, utilizing formats like ISO servers.
*   **Browser Automation:** Setup modules for reliable browser interaction and setup environments (e.g., Playwright setup).
*   **Rule & Logic Merging:** Systems for merging rules and linking data flow operations.

## ⚙️ Setup

Agent-Velocity-Deck is designed to be environment-agnostic, typically leveraging Node.js patterns and system configuration files for deployment and complex orchestration.

### Prerequisites

*   Node.js runtime environment
*   Cargo (potentially for specific backend operations)

### Installation

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/hsignet927/Agent-Velocity-Deck.git
    cd Agent-Velocity-Deck
    ```

2.  **Install Dependencies:**
    This project relies on native and JavaScript environments, requiring dependency management for both.
    ```bash
    # Install package-lock (Node dependencies)
    npm install
    # If necessary, utilize Cargo for compiled modules
    cargo build
    ```

3.  **Configuration:**
    The system uses TOML files (`rules_manifest.toml`, `zero_native.toml`, `supabase_config.toml`) for defining operational parameters. Ensure these files are populated with the required configuration before running orchestration processes.

## 💡 Usage

The primary usage involves configuring agent personas, defining workflow rules through the manifest, and initializing the visualization core.

1.  **Configuration:** Define all environment variables, security policies, and operational rules in the relevant `.toml` files.
2.  **Agent Initialization:** Use `src/agent/agent_instructions.mjs` in conjunction with the core wrappers to define the desired agent behavior.
3.  **Motion Execution:** Utilize the `src/motion/autoscroll_logic.js` tool for automated, real-time sequence execution based on defined criteria.
4.  **Data & Testing:** Perform comprehensive quality assurance by executing tests in the `src/tests/` directory against agents, rules, and data structures.
5.  **Visualization:** Load the visualization core and integrate data output from the motion and agent logic into dynamic overlays like the `src/visualization/nebula_hud.js`.