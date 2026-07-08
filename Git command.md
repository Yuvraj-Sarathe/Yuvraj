# Git Bash Commands: From Navigation to Branching

A quick reference for the most common Git Bash commands you’ll use while working on a project, covering directory navigation, repository setup, and branch creation – from `cd` to `git checkout -b`.

## Navigation & File Management

| Command | What it does |
|---------|--------------|
| `cd <directory>` | Change into the specified directory. |
| `cd ..` | Move up one level (to the parent directory). |
| `pwd` | Print the full path of the current (working) directory. |
| `ls` | List files and folders in the current directory. |
| `ls -la` | List all files (including hidden ones) with detailed information. |
| `mkdir <dir>` | Create a new directory. |
| `touch <file>` | Create an empty file or update its timestamp. |

## Git Setup & Status

| Command | What it does |
|---------|--------------|
| `git init` | Initialise a new Git repository in the current folder. |
| `git clone <url>` | Copy an existing remote repository to your local machine. |
| `git status` | Show the state of the working directory and staging area (which files are changed, staged, etc.). |

## Staging & Committing

| Command | What it does |
|---------|--------------|
| `git add <file>` | Stage a specific file for the next commit. |
| `git add .` | Stage all changed and new files in the current directory. |
| `git commit -m "message"` | Commit the staged changes with a descriptive message. |
| `git log` | Display the commit history. |
| `git log --oneline` | Show a compact, one-line-per-commit history. |

## Branching & Switching

| Command | What it does |
|---------|--------------|
| `git branch` | List all local branches. The current branch is marked with `*`. |
| `git branch <branch-name>` | Create a new branch (but stay on the current one). |
| `git checkout <branch-name>` | Switch to an existing branch. |
| `git checkout -b <branch-name>` | **Create a new branch and immediately switch to it.** This is a shortcut combining `git branch` and `git checkout`. |

## Typical Workflow Example

```bash
# Navigate to your project folder
cd ~/projects/my-app

# (Optional) Go back if you're in the wrong place
cd ..

# Initialise Git (if not already a repo)
git init

# Check what's going on
git status

# Stage and commit your work
git add .
git commit -m "Initial commit"

# Create and switch to a new feature branch
git checkout -b feature/new-login