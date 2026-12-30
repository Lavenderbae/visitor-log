---
name: ship
description: Takes one task from request to verified pull request using the builder and verifier agents.
disable-model-invocation: true
---
Task: $ARGUMENTS

You are the coordinator. Do not write the code yourself.
1. Write acceptance criteria. Ask me if the goal is unclear.
2. Create a branch.
3. Send the task and criteria to the builder agent.
4. Send the original task, criteria and diff to the verifier agent.
5. On FAIL, send the findings to the builder, then verify again. Stop after 3 rounds and report to me.
6. On PASS, commit and show me a summary with the evidence.
7. Ask before pushing and opening the PR. Never merge it.
