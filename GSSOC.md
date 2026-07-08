Here is a complete, free roadmap to build this AI workflow. 

To ensure the comment comes from **your GitHub ID** and not a bot (like `github-actions[bot]`), you must authenticate the API calls using a **GitHub Personal Access Token (PAT)** generated from your account. 

For the tech stack, we will use **n8n** as the workflow orchestrator (it is visually intuitive and has a generous free tier) and a **free LLM API** (like Google Gemini or Groq) to generate polite, context-aware comments.

---

### Phase 1: What You Will Need (Prerequisites)

1.  **GitHub Personal Access Token (Classic):** 
    *   Go to GitHub Settings -> Developer Settings -> Personal Access Tokens.
    *   Generate a token with `repo` and `read:org` scopes. This acts as your "ID card" for the automation.
2.  **LLM API Key:**
    *   Get a free API key from **Google Gemini** (Gemini 1.5 Flash is free and highly capable) or **Groq** (for lightning-fast, free open-source models like Llama-3). 
    *   *Note on Hermes/OpenClaw:* Nous Hermes is a great LLM model, but for a simple, free API workflow, Groq or Gemini are easier to plug and play. You can run Hermes locally later if you want to go 100% offline.
3.  **n8n Account:**
    *   Sign up for a free account on **n8n Cloud** (limited but enough for testing) OR host it for free on **Render**/**Railway** using a free Docker container. (Alternatively, you can run n8n Desktop completely free on your local machine).

---

### Phase 2: Architecture & Workflow Design (The n8n Setup)

You will build a visual workflow in n8n consisting of 5 nodes. Here is the step-by-step roadmap for what each node does:

#### 1. Trigger Node (Schedule Trigger)
*   **What it does:** Runs the workflow automatically.
*   **Configuration:** Set it to run every 2 hours or once a day. (Do not run it every minute, or you will hit GitHub API rate limits).

#### 2. GitHub Search Node (HTTP Request)
*   **What it does:** Searches GitHub for GSSoC unassigned issues.
*   **Configuration:** Use the GitHub REST API via an HTTP Request node.
    *   **Method:** GET
    *   **URL:** `https://api.github.com/search/issues`
    *   **Query Parameters:** 
        *   `q`: `label:GSSoC state:open no:assignee` (You can refine this to specific repos if needed).
    *   **Authentication:** Header Auth. Pass your GitHub PAT as `Authorization: Bearer YOUR_TOKEN`.
    *   **Output:** A JSON list of issues (URLs, titles, body text, and author usernames).

#### 3. Filter & Deduplicate Node (Code/Filter Node)
*   **What it does:** Prevents you from spamming issues you’ve already commented on.
*   **Configuration:** 
    *   Add a filter node to check if the issue body or existing comments contain your GitHub Username. If it does, skip it.
    *   *Pro-tip:* n8n has an "Item Lists" node. You can use it to split the array of issues so the next steps process them one by one.

#### 4. AI Comment Generator Node (Advanced AI / HTTP Request)
*   **What it does:** Uses AI to read the issue title and write a polite, custom request asking to be assigned.
*   **Configuration:** Use n8n’s "Basic LLM Node" or an HTTP Request to your chosen LLM API.
    *   **Input Variables:** Pass the `Issue Title`, `Issue Author`, and `Repo Maintainer`.
    *   **System Prompt:** *"You are a polite open-source contributor. Write a short, professional comment asking to be assigned to the following issue. Address the issue author @[Author] and the maintainer @[Maintainer]. Mention that you have read the issue and are ready to work on it. Keep it under 4 sentences."*
    *   **Output:** A generated string of text.

#### 5. Post Comment Node (HTTP Request)
*   **What it does:** Posts the AI-generated comment to the GitHub issue as YOU.
*   **Configuration:**
    *   **Method:** POST
    *   **URL:** `{{ $json.issue_url }}/comments` (Extracted from the search results in Node 2).
    *   **Body:** JSON format: `{ "body": "{{ $json.ai_generated_comment }}" }`
    *   **Authentication:** Header Auth with your GitHub PAT.

---

### Phase 3: Files & Setup Configuration

Since you are using a low-code platform (n8n), you don't need a traditional folder structure of code files. Instead, you will manage:

1.  **`workflow.json`**: The export file of your n8n workflow. You can actually find pre-built templates on the n8n community forum for "GitHub Issue Automations" and modify them.
2.  **Environment Variables / n8n Credentials Manager**:
    *   `GITHUB_PAT`: Stored securely in n8n credentials.
    *   `LLM_API_KEY`: Stored securely in n8n credentials.
3.  **`docker-compose.yml` (Optional - Only if hosting on a VPS):** If you deploy on a free tier like Oracle Cloud or AWS EC2 free tier, you will create a simple docker-compose file to run n8n:
    *   Contains the n8n image, a PostgreSQL database (for execution history), and maps your environment variables.

---

### Phase 4: Deployment (Where to host it)

You have three 100% free options to run this:

1.  **Local Machine (Easiest & 100% Free):** 
    *   Install Docker Desktop on your PC.
    *   Run `docker run -it --rm --name n8n -p 5678:5678 -v ~/.n8n:/home/node/.n8n docker.n8n.io/n8nio/n8n`
    *   Open `localhost:5678` and build your workflow. *Downside: Only runs when your computer is on.*
2.  **n8n Cloud (Free Tier):** 
    *   n8n offers a free tier with limited workflow executions. Perfect for testing if the workflow functions correctly before scaling up.
3.  **Render / Railway / Oracle Cloud (Free VPS):**
    *   Create a free account on Render or Oracle Cloud Always Free tier.
    *   Deploy a Docker container running n8n. This keeps your workflow running 24/7 for free. You will need to connect it to a free PostgreSQL database (also provided by Render/Oracle) to store your execution logs.

---

### ⚠️ Crucial Best Practices & Warnings

*   **Do Not Spam:** GSSoC maintainers heavily monitor for automated spam. If your bot comments on 50 issues in an hour, your GitHub account will likely be flagged and banned from GSSoC. **Limit your workflow** to fetch only the top 3-5 newest issues per run.
*   **Quality over Quantity:** Instruct the AI in the prompt to specifically mention *how* it will solve the issue based on the issue title. Generic comments like "Please assign this to me, I can do it" are often ignored or deleted by maintainers.
*   **Read the Rules:** Some repos require you to comment a specific phrase (e.g., "I want to work on this issue, please assign it to me"). You can tweak the AI prompt to ask the LLM to match the repo's requested formatting if it can deduce it from the issue body.