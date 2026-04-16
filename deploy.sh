#!/bin/bash
# ============================================================
#  Smart Stadium Assistant — One-Command GitHub Pages Deploy
#  Usage: bash deploy.sh YOUR_GITHUB_USERNAME YOUR_PAT_TOKEN
# ============================================================

GITHUB_USER="${1}"
GITHUB_TOKEN="${2}"
REPO_NAME="smart-stadium-assistant"

if [ -z "$GITHUB_USER" ] || [ -z "$GITHUB_TOKEN" ]; then
  echo ""
  echo "Usage: bash deploy.sh <github-username> <personal-access-token>"
  echo ""
  echo "How to get a token:"
  echo "  1. Go to https://github.com/settings/tokens/new"
  echo "  2. Give it a name (e.g. 'stadium-deploy')"
  echo "  3. Check 'repo' scope"
  echo "  4. Click Generate token — copy it"
  echo ""
  exit 1
fi

echo "🏟️  Deploying Smart Stadium Assistant to GitHub Pages..."
echo ""

# Step 1: Create the GitHub repo via API
echo "📦 Creating GitHub repository..."
curl -s -X POST \
  -H "Authorization: token ${GITHUB_TOKEN}" \
  -H "Accept: application/vnd.github.v3+json" \
  https://api.github.com/user/repos \
  -d "{\"name\":\"${REPO_NAME}\",\"description\":\"AI-powered Smart Stadium Assistant — crowd management, navigation & queue prediction\",\"homepage\":\"https://${GITHUB_USER}.github.io/${REPO_NAME}\",\"public\":true,\"auto_init\":false}" \
  > /tmp/repo_response.json

REPO_URL=$(python3 -c "import json; d=json.load(open('/tmp/repo_response.json')); print(d.get('html_url','ERROR'))" 2>/dev/null)

if [[ "$REPO_URL" == "ERROR" ]] || [[ -z "$REPO_URL" ]]; then
  echo "⚠️  Repo may already exist — continuing with push..."
fi

# Step 2: Add remote and push
echo "🚀 Pushing code..."
git remote remove origin 2>/dev/null
git remote add origin "https://${GITHUB_USER}:${GITHUB_TOKEN}@github.com/${GITHUB_USER}/${REPO_NAME}.git"
git branch -M main
git push -u origin main --force

# Step 3: Enable GitHub Pages via API
echo "🌐 Enabling GitHub Pages..."
sleep 3
curl -s -X POST \
  -H "Authorization: token ${GITHUB_TOKEN}" \
  -H "Accept: application/vnd.github.v3+json" \
  "https://api.github.com/repos/${GITHUB_USER}/${REPO_NAME}/pages" \
  -d '{"source":{"branch":"main","path":"/"}}' > /dev/null

echo ""
echo "✅ Done! Your app will be live in ~60 seconds at:"
echo ""
echo "   🔗  https://${GITHUB_USER}.github.io/${REPO_NAME}/"
echo ""
echo "   📄  Single-file version (works offline too):"
echo "   🔗  https://${GITHUB_USER}.github.io/${REPO_NAME}/smart-stadium-assistant.html"
echo ""
echo "Share either link with judges for instant one-click access!"
