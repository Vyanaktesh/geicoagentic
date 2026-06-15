import { useState, useCallback } from "react";

// Tracks which node is active, which are completed, and gateway decisions.
export function useProcessState() {
  const [active, setActive] = useState(null);
  const [completed, setCompleted] = useState([]);
  const [decisions, setDecisions] = useState({});
  const [endState, setEndState] = useState(null);

  const activate = useCallback((nodeId) => setActive(nodeId), []);
  const complete = useCallback(
    (nodeId) => setCompleted((c) => (c.includes(nodeId) ? c : [...c, nodeId])),
    []
  );
  const recordDecision = useCallback(
    (gateway, go, text) => setDecisions((d) => ({ ...d, [gateway]: { go, text } })),
    []
  );
  const reset = useCallback(() => {
    setActive(null);
    setCompleted([]);
    setDecisions({});
    setEndState(null);
  }, []);

  return { active, completed, decisions, endState, activate, complete, recordDecision, setEndState, reset };
}
