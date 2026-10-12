#!/usr/bin/env bash
#
# Applies Shikaly's required branch protection rules to `develop`, `staging`,
# and `main` on a given repo. Run once by someone with admin access. Requires
# the GitHub CLI (`gh`) authenticated: `gh auth login`.
#
# Usage:
#   ./scripts/setup-branch-protection.sh <owner>/<repo>
#
# Example:
#   ./scripts/setup-branch-protection.sh sirateqgh/shikaly-web

set -euo pipefail

REPO="${1:?Usage: $0 <owner>/<repo>}"
CHECK_NAME="ci-status" # must match the job name in web-ci.yml

protect_branch() {
  local branch="$1"
  echo "Protecting '$branch' on $REPO ..."

  gh api \
    --method PUT \
    -H "Accept: application/vnd.github+json" \
    "/repos/${REPO}/branches/${branch}/protection" \
    -F "required_status_checks[strict]=true" \
    -f "required_status_checks[contexts][]=${CHECK_NAME}" \
    -F "enforce_admins=true" \
    -F "required_pull_request_reviews[required_approving_review_count]=1" \
    -F "required_pull_request_reviews[dismiss_stale_reviews]=true" \
    -F "restrictions=null" \
    -F "allow_force_pushes=false" \
    -F "allow_deletions=false" \
    -F "required_linear_history=false" \
    -F "required_conversation_resolution=true"
    # Add the line below once the GitHub teams referenced in .github/CODEOWNERS
    # actually exist with access to this repo — otherwise PRs can get stuck
    # with no valid owner to approve them:
    #   -F "required_pull_request_reviews[require_code_owner_reviews]=true" \
}

protect_branch "develop"
protect_branch "staging"
protect_branch "main"

echo "Done. Verify at: https://github.com/${REPO}/settings/branches"
