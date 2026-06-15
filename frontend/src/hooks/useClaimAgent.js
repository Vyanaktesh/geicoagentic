import { useState, useCallback, useRef } from "react";
import { api } from "../api";
import { GATEWAYS } from "../process";

// Drives the conversational claim: starts a session, walks the FNOL turn loop,
// then animates the returned node trace into the process-state hook.
export function useClaimAgent(processState) {
  const [claimId, setClaimId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [phase, setPhase] = useState("idle"); // idle | intake | processing | done
  const [upload, setUpload] = useState(false);
  const [finalState, setFinalState] = useState(null);
  const timers = useRef([]);

  const pushBot = (text) => setMessages((m) => [...m, { from: "bot", text }]);
  const pushUser = (text) => setMessages((m) => [...m, { from: "user", text }]);

  const start = useCallback(async (scenario) => {
    processState.reset();
    setMessages([]);
    setFinalState(null);
    const res = await api.startClaim(scenario);
    setClaimId(res.claim_id);
    setPhase("intake");
    pushBot(res.assistant);
  }, [processState]);

  const animateTrace = useCallback((trace, state) => {
    setPhase("processing");
    let i = 0;
    const step = () => {
      if (i >= trace.length) {
        setPhase("done");
        processState.activate(null);
        processState.setEndState(state.end_state);
        setFinalState(state);
        return;
      }
      const t = trace[i];
      processState.activate(t.node);
      (t.messages || []).forEach((m) => pushBot(m.content));
      const node = state && t.node;
      // record gateway decision text from server state when available
      const id = t.node;
      const gwId = { coverage_verify: 1, fraud_screen: 2, estimate: 3, estimator_review: 4, present_estimate: 5, supplement: 6 }[id];
      if (gwId) {
        const g = GATEWAYS[gwId];
        processState.recordDecision(gwId, !t.end_state, g.q);
      }
      const tm = setTimeout(() => {
        processState.complete(t.node);
        i += 1;
        const t2 = setTimeout(step, 250);
        timers.current.push(t2);
      }, 1000);
      timers.current.push(tm);
    };
    step();
  }, [processState]);

  const send = useCallback(async (text) => {
    if (phase !== "intake" || !claimId) return;
    pushUser(text);
    const res = await api.sendMessage(claimId, text);
    if (!res.done) {
      setUpload(!!res.upload);
      pushBot(res.assistant);
    } else {
      animateTrace(res.trace, res.state);
    }
  }, [phase, claimId, animateTrace]);

  return { claimId, messages, phase, upload, finalState, start, send };
}
