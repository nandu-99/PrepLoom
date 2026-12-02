import "server-only";

import { computerNetworksInterviewQuestions } from "@/content/interview-questions/computer-networks";
import { cssInterviewQuestions } from "@/content/interview-questions/css";
import { dbmsInterviewQuestions } from "@/content/interview-questions/dbms";
import { htmlInterviewQuestions } from "@/content/interview-questions/html";
import { javascriptInterviewQuestions } from "@/content/interview-questions/javascript";
import { oopInterviewQuestions } from "@/content/interview-questions/oop";
import { operatingSystemInterviewQuestions } from "@/content/interview-questions/operating-systems";
import { reactInterviewQuestions } from "@/content/interview-questions/react";
import type { InterviewQuestion } from "@/content/interview-questions/types";

function subject(
  id: string,
  name: string,
  bank: InterviewQuestion[],
  ids: string[],
) {
  return {
    id,
    name,
    questions: ids.map((questionId) => {
      const question = bank.find((item) => item.id === questionId);
      if (!question)
        throw new Error(`Unknown AI practice question: ${id}/${questionId}`);
      return { ...question, id: `${id}/${question.id}` };
    }),
  };
}

export const aiPracticeSubjects = [
  subject(
    "operating-systems",
    "Operating Systems",
    operatingSystemInterviewQuestions,
    [
      "what-is-operating-system",
      "kernel-and-user-mode",
      "process-and-thread",
      "context-switch",
      "time-quantum",
      "race-condition",
      "mutex-and-semaphore",
      "deadlock-conditions",
      "virtual-memory",
      "page-fault",
    ],
  ),
  subject(
    "computer-networks",
    "Computer Networks",
    computerNetworksInterviewQuestions,
    [
      "switch-router-gateway",
      "bandwidth-throughput-latency",
      "enter-url-in-browser",
      "dns-resolution",
      "http-and-https",
      "safe-and-idempotent-methods",
      "tcp-and-udp",
      "tcp-three-way-handshake",
      "flow-and-congestion-control",
      "nat-and-pat",
    ],
  ),
  subject("dbms", "DBMS", dbmsInterviewQuestions, [
    "super-candidate-primary-key",
    "foreign-key",
    "where-vs-having",
    "join-types",
    "outer-join-on-vs-where",
    "data-anomalies",
    "second-normal-form",
    "acid-properties",
    "isolation-anomalies",
    "mvcc",
  ]),
  subject("oop", "OOP", oopInterviewQuestions, [
    "class-and-object",
    "constructor-purpose",
    "abstraction-vs-encapsulation",
    "inheritance",
    "is-a-has-a",
    "composition-over-inheritance",
    "polymorphism",
    "overloading-vs-overriding",
    "abstract-class-vs-interface",
    "liskov-substitution",
  ]),
  subject("html", "HTML", htmlInterviewQuestions, [
    "doctype-purpose",
    "page-landmarks",
    "lang-attribute",
    "tabindex",
    "semantic-non-semantic",
    "section-article",
    "button-vs-link",
    "image-alt-text",
    "fieldset-legend",
    "async-defer",
  ]),
  subject("css", "CSS", cssInterviewQuestions, [
    "cascade-and-inheritance",
    "specificity",
    "box-model",
    "box-sizing",
    "hiding-elements",
    "absolute-containing-block",
    "z-index-stacking-context",
    "grid-vs-flexbox",
    "media-vs-container-queries",
    "keyframes-reduced-motion",
  ]),
  subject("javascript", "JavaScript", javascriptInterviewQuestions, [
    "let-const-var",
    "hoisting-and-tdz",
    "equality-operators",
    "map-filter-reduce",
    "event-loop",
    "promises",
    "async-await",
    "closures",
    "this-keyword",
    "event-delegation",
  ]),
  subject("react", "React", reactInterviewQuestions, [
    "props-vs-state",
    "state-snapshot",
    "functional-state-update",
    "state-immutability",
    "list-keys",
    "controlled-vs-uncontrolled",
    "use-ref",
    "effect-cleanup",
    "context-and-prop-drilling",
    "hydration-mismatch",
  ]),
];

const questions = new Map(
  aiPracticeSubjects.flatMap(({ questions }) =>
    questions.map((question) => [question.id, question] as const),
  ),
);

export function getAiPracticeQuestion(id: string) {
  return questions.get(id);
}
