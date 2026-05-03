#!/bin/sh
input=$(cat)

# Colors
CYAN='\033[36m'
YELLOW='\033[33m'
GREEN='\033[32m'
MAGENTA='\033[35m'
RESET='\033[0m'

SEP=" | "

# Model
model=$(echo "$input" | jq -r '.model.display_name // .model.id // ""')
model_str="${CYAN}${model}${RESET}"

# Effort level
effort=$(echo "$input" | jq -r '.effort.level // empty')
if [ -n "$effort" ]; then
  effort_str="${YELLOW}${effort}${RESET}"
else
  effort_str="${YELLOW}-${RESET}"
fi

# Tokens used in K
total_in=$(echo "$input" | jq -r '.context_window.total_input_tokens // 0')
total_out=$(echo "$input" | jq -r '.context_window.total_output_tokens // 0')
total_tokens=$(( total_in + total_out ))
tokens_k=$(( (total_tokens + 500) / 1000 ))
tokens_str="${GREEN}${tokens_k}K${RESET}"

# Context remaining percentage
remaining=$(echo "$input" | jq -r '.context_window.remaining_percentage // empty | if . != "" then (. + 0.5 | floor | tostring) else "" end')
if [ -n "$remaining" ]; then
  if [ "$remaining" -ge 50 ]; then
    ctx_color='\033[32m'
  elif [ "$remaining" -ge 20 ]; then
    ctx_color='\033[33m'
  else
    ctx_color='\033[31m'
  fi
  ctx_str="${ctx_color}${remaining}% left${RESET}"
else
  ctx_str="${MAGENTA}-${RESET}"
fi

printf "%b" "${model_str}${SEP}${effort_str}${SEP}${tokens_str}${SEP}${ctx_str}"
