import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import ClaimChat from "../components/ClaimChat";
import ClaimTracker from "../components/ClaimTracker";
import { useProcessState } from "../hooks/useProcessState";
import { useClaimAgent } from "../hooks/useClaimAgent";

const DEMO_ANSWERS = [
  "I was rear-ended at a red light.",
  "Yesterday around 5:45 PM.",
  "At the intersection of Peachtree St and 10th, Atlanta.",
  "No, everyone is okay.",
  "Yes, one other vehicle.",
  "Yes, it's drivable.",
  "The rear bumper and trunk are crushed.",
  "Rear bumper, trunk, and tail lights.",
  "By photos.",
  "[uploaded 4 photos]",
];

export default function FileClaim({ scenario, setScenario, setClaim }) {
  const nav = useNavigate();
  const ps = useProcessState();
  const agent = useClaimAgent(ps);
  const demoRef = useRef(false);

  // start a session on mount
  useEffect(() => {
    if (agent.phase === "idle") agent.start(scenario);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // persist final closed claim up to App
  useEffect(() => {
    if (agent.finalState && agent.finalState.end_state === "closed") setClaim(agent.finalState);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [agent.finalState]);

  const runDemo = async () => {
    if (demoRef.current) return;
    demoRef.current = true;
    let i = 0;
    const tick = async () => {
      if (agent.phase === "done" || agent.phase === "processing") return;
      if (i < DEMO_ANSWERS.length) {
        await agent.send(DEMO_ANSWERS[i]);
        i += 1;
        setTimeout(tick, 700);
      }
    };
    tick();
  };

  const reset = () => {
    demoRef.current = false;
    agent.start(scenario);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 grid lg:grid-cols-2 gap-4" style={{ minHeight: "80vh" }}>
      <ClaimChat
        messages={agent.messages}
        phase={agent.phase === "idle" ? "intake" : agent.phase}
        upload={agent.upload}
        onSend={agent.send}
        onReset={reset}
        onDemo={runDemo}
        scenario={scenario}
        setScenario={setScenario}
        onOpenStatus={() => nav("/status")}
        endState={ps.endState}
      />
      <div style={{ height: "80vh" }}>
        <ClaimTracker active={ps.active} completed={ps.completed} decisions={ps.decisions} endState={ps.endState} />
      </div>
    </div>
  );
}
