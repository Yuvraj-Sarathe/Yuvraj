### 👤 THE TEAM COMMANDMENTS

#### **1. Environment Setup (Run this first!)**

Before touching a single file, everyone must run this command in their terminal to fix the `ModuleNotFoundError`:

```bash
pip install google-generativeai streamlit pandas pillow requests streamlit-lottie

```

#### **2. Local Secrets**

Since the `.gitignore` hides the secrets, everyone needs to manually create the secret file so the AI works on their machine.

* **Action:** Create a folder named `.streamlit` in the root directory.
* **Action:** Inside it, create a file named `secrets.toml`.
* **Action:** Paste this inside: `GEMINI_API_KEY = "PASTE_THE_KEY_I_SENT_YOU_PRIVATELY"`

---

### 🛠️ GITHUB & RUNNING COMMANDS

**A. To get the latest code from me:**

```bash
git pull origin main

```

**B. To save your work (The Daily Cycle):**

```bash
git add .
git commit -m "Brief description of what you fixed"
git push origin main

```

**C. To run the app and test their changes:**

```bash
streamlit run app.py

```

**D. If the UI doesn't update after a code change:**
Press **'R'** in the browser or click the three dots in the top right and select **"Always rerun."**

---

### 📋 INDIVIDUAL TASKS (The Final Polish)

#### **SOURABH (Schedule & CSV)**

* **Goal:** Make the schedule bulletproof.
* **Task:** Your `Schedule.py` is the "Heart." Ensure the `Duration` column is always present and capitalized. Add a `st.file_uploader` for CSVs so we don't have to type everything manually during the demo.
* **Validation:** If a user enters a negative number for duration, show a `st.error`.

#### **SIDHIKA (Analytics & Beauty)**

* **Goal:** Prove the app works with data.
* **Task:** Use `utils.py` to calculate total time saved. If `time_saved > 0`, show a nice Plotly chart or a bar chart.
* *Extra Credit:* Integrate the Lottie animations from `Fourth.py` into the `Insights.py` page to make it look "expensive."