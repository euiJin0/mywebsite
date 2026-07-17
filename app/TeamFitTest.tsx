"use client";

import { onAuthStateChanged, type User } from "firebase/auth";
import {
  addDoc,
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { auth, db } from "./firebase";

type Question = {
  id: string;
  title: string;
  options: string[];
  myAnswers: string[];
};

type TestResult = {
  score: number;
  title: string;
  description: string;
  matches: number;
  total: number;
};

type SavedResponse = {
  id: string;
  score: number;
  resultTitle: string;
  customAnswers?: Record<string, string>;
  createdAt?: {
    toDate: () => Date;
  };
};

const ADMIN_EMAIL = process.env.NEXT_PUBLIC_GUESTBOOK_ADMIN_EMAIL?.toLowerCase() ?? "";

const questions: Question[] = [
  {
    id: "meeting",
    title: "회의할 때 나는",
    options: [
      "핵심만 빠르게 정리하는 게 좋다",
      "자유롭게 이야기하면서 아이디어를 넓히는 게 좋다",
      "모두가 말할 수 있는 분위기가 중요하다",
      "결정된 내용을 문서로 남기는 게 중요하다",
    ],
    myAnswers: [
      "자유롭게 이야기하면서 아이디어를 넓히는 게 좋다",
      "결정된 내용을 문서로 남기는 게 중요하다",
    ],
  },
  {
    id: "role",
    title: "팀에서 내가 맡으면 편한 역할은",
    options: [
      "기획과 방향 잡기",
      "디자인과 발표자료 만들기",
      "자료조사와 근거 정리",
      "일정 관리와 최종 정리",
    ],
    myAnswers: ["기획과 방향 잡기", "일정 관리와 최종 정리"],
  },
  {
    id: "deadline",
    title: "마감이 가까워졌을 때 나는",
    options: [
      "우선순위를 정하고 필요한 것부터 끝낸다",
      "분위기가 무너지지 않게 팀원들을 챙긴다",
      "밤을 새서라도 완성도를 올린다",
      "범위를 줄여서 제출 가능한 상태로 만든다",
    ],
    myAnswers: [
      "우선순위를 정하고 필요한 것부터 끝낸다",
      "범위를 줄여서 제출 가능한 상태로 만든다",
    ],
  },
  {
    id: "unclearIdea",
    title: "팀원이 낸 아이디어가 애매할 때 나는",
    options: [
      "장점부터 말하고 보완점을 제안한다",
      "왜 애매한지 구체적으로 설명한다",
      "다른 아이디어와 섞어본다",
      "일단 후보에 넣고 나중에 비교한다",
    ],
    myAnswers: [
      "장점부터 말하고 보완점을 제안한다",
      "왜 애매한지 구체적으로 설명한다",
    ],
  },
  {
    id: "compliment",
    title: "팀플 중 가장 듣고 싶은 말은",
    options: ["정리 진짜 잘했다", "아이디어 좋다", "덕분에 분위기 편했다", "완성도 미쳤다"],
    myAnswers: ["아이디어 좋다", "완성도 미쳤다"],
  },
];

const maxPossibleMatches = questions.reduce((total, question) => total + question.myAnswers.length, 0);

function getResult(score: number, matches: number): TestResult {
  if (score >= 85) {
    return {
      score,
      matches,
      total: maxPossibleMatches,
      title: "찰떡 팀플 싱크",
      description: "아이디어를 넓히면서도 정리와 완성도를 같이 챙기는 흐름이 잘 맞아요.",
    };
  }

  if (score >= 65) {
    return {
      score,
      matches,
      total: maxPossibleMatches,
      title: "좋은 자극 싱크",
      description: "핵심 스타일이 꽤 맞고, 다른 선택은 팀에 새로운 관점을 더해줄 수 있어요.",
    };
  }

  if (score >= 40) {
    return {
      score,
      matches,
      total: maxPossibleMatches,
      title: "균형 조합 싱크",
      description: "완전히 같진 않지만 역할을 잘 나누면 서로 빈칸을 채우기 좋은 조합이에요.",
    };
  }

  return {
    score,
    matches,
    total: maxPossibleMatches,
    title: "신선한 반전 싱크",
    description: "스타일은 다르지만 그래서 더 다양한 방향을 볼 수 있는 팀플 조합이에요.",
  };
}

function formatSavedDate(response: SavedResponse) {
  const date = response.createdAt?.toDate();

  if (!date) {
    return "방금 전";
  }

  return new Intl.DateTimeFormat("ko-KR", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export default function TeamFitTest() {
  const [isOpen, setIsOpen] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [customAnswers, setCustomAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<TestResult | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [status, setStatus] = useState("");
  const [user, setUser] = useState<User | null>(null);
  const [savedResponses, setSavedResponses] = useState<SavedResponse[]>([]);
  const isAdmin = Boolean(user?.email && user.email.toLowerCase() === ADMIN_EMAIL);

  const responseQuery = useMemo(() => {
    if (!db || !isAdmin) {
      return null;
    }

    return query(collection(db, "teamFitResponses"), orderBy("createdAt", "desc"), limit(8));
  }, [isAdmin]);

  useEffect(() => {
    if (!auth) {
      return;
    }

    return onAuthStateChanged(auth, setUser);
  }, []);

  useEffect(() => {
    if (!responseQuery) {
      return;
    }

    return onSnapshot(responseQuery, (snapshot) => {
      setSavedResponses(
        snapshot.docs.map((doc) => ({
          id: doc.id,
          ...(doc.data() as Omit<SavedResponse, "id">),
        })),
      );
    });
  }, [responseQuery]);

  function toggleAnswer(questionId: string, option: string) {
    setResult(null);
    setStatus("");
    setAnswers((current) => {
      const selected = current[questionId] ?? [];
      const next = selected.includes(option)
        ? selected.filter((item) => item !== option)
        : [...selected, option];

      return {
        ...current,
        [questionId]: next,
      };
    });
  }

  function handleCustomAnswer(questionId: string, value: string) {
    setResult(null);
    setStatus("");
    setCustomAnswers((current) => ({
      ...current,
      [questionId]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const unanswered = questions.filter((question) => {
      const selected = answers[question.id] ?? [];
      const custom = customAnswers[question.id]?.trim();

      return selected.length === 0 && !custom;
    });

    if (unanswered.length > 0) {
      setStatus("각 질문마다 보기나 기타 답변을 하나 이상 선택해 주세요.");
      return;
    }

    const matches = questions.reduce((total, question) => {
      const selected = answers[question.id] ?? [];
      return total + question.myAnswers.filter((answer) => selected.includes(answer)).length;
    }, 0);
    const nextResult = getResult(Math.round((matches / maxPossibleMatches) * 100), matches);
    const trimmedCustomAnswers = Object.fromEntries(
      Object.entries(customAnswers)
        .map(([questionId, value]) => [questionId, value.trim()])
        .filter(([, value]) => value.length > 0),
    );

    setResult(nextResult);
    setIsSaving(true);
    setStatus("");

    try {
      if (db) {
        await addDoc(collection(db, "teamFitResponses"), {
          answers,
          customAnswers: trimmedCustomAnswers,
          score: nextResult.score,
          resultTitle: nextResult.title,
          createdAt: serverTimestamp(),
        });
        setStatus("결과가 저장됐어요. 직접 적은 답변은 관리자만 볼 수 있어요.");
      } else {
        setStatus("결과는 화면에 만들었지만 Firebase 설정이 없어 저장하지 못했어요.");
      }
    } catch {
      setStatus("결과지는 만들었지만 저장하지 못했어요. Firestore 권한을 확인해 주세요.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="section team-test-section" id="team-test" aria-labelledby="team-test-title">
      <div className="section-heading">
        <div>
          <span className="section-index mono-label">04 / TEAM TEST</span>
          <h2 id="team-test-title">나와 팀프로젝트가 잘 맞을까?</h2>
        </div>
        <p>복수 선택으로 팀플 스타일을 고르면, Eui Jin의 답변과 나란히 비교한 결과지를 보여드려요.</p>
      </div>

      {!isOpen ? (
        <div className="team-test-start">
          <div>
            <span className="mono-label">TEAM FIT CHECK</span>
            <strong>5문항으로 보는 팀플 싱크율</strong>
            <p>기타 답변도 직접 적을 수 있고, 그 내용은 관리자만 확인할 수 있게 저장됩니다.</p>
          </div>
          <button className="button button-primary" onClick={() => setIsOpen(true)} type="button">
            나와 맞는지 테스트해보기
          </button>
        </div>
      ) : (
        <div className="team-test-grid">
          <form className="team-test-form" onSubmit={handleSubmit}>
            {questions.map((question, index) => (
              <fieldset className="team-question" key={question.id}>
                <legend>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  {question.title}
                </legend>

                <div className="team-options">
                  {question.options.map((option) => {
                    const isSelected = answers[question.id]?.includes(option) ?? false;

                    return (
                      <label className={isSelected ? "team-option is-selected" : "team-option"} key={option}>
                        <input
                          checked={isSelected}
                          onChange={() => toggleAnswer(question.id, option)}
                          type="checkbox"
                        />
                        <span>{option}</span>
                      </label>
                    );
                  })}
                </div>

                <label className="team-custom-answer">
                  <span>기타</span>
                  <input
                    maxLength={80}
                    onChange={(event) => handleCustomAnswer(question.id, event.target.value)}
                    placeholder="보기에 없으면 직접 적어 주세요"
                    value={customAnswers[question.id] ?? ""}
                  />
                </label>
              </fieldset>
            ))}

            <div className="team-test-actions">
              <button className="button button-primary" disabled={isSaving} type="submit">
                {isSaving ? "저장 중..." : "완료"}
              </button>
              {status ? <p className="team-test-status" role="status">{status}</p> : null}
            </div>
          </form>

          <aside className="team-result-panel" aria-live="polite">
            {result ? (
              <>
                <span className="mono-label">YOUR RESULT</span>
                <div className="team-score">
                  <strong>{result.score}%</strong>
                  <span>{result.title}</span>
                </div>
                <p>{result.description}</p>
                <div className="team-score-bar" aria-hidden="true">
                  <span style={{ width: `${result.score}%` }} />
                </div>
                <p className="team-score-note">
                  Eui Jin의 기준 답변 {result.total}개 중 {result.matches}개가 겹쳤어요.
                </p>

                <div className="team-compare-list">
                  {questions.map((question) => (
                    <article className="team-compare-card" key={question.id}>
                      <h3>{question.title}</h3>
                      <div>
                        <span>나의 선택</span>
                        <p>{[...(answers[question.id] ?? []), customAnswers[question.id]?.trim()].filter(Boolean).join(" · ")}</p>
                      </div>
                      <div>
                        <span>Eui Jin</span>
                        <p>{question.myAnswers.join(" · ")}</p>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            ) : (
              <div className="team-result-empty">
                <span className="mono-label">RESULT SHEET</span>
                <strong>선택을 마치면 결과지가 여기에 떠요.</strong>
                <p>왼쪽에서 각 문항을 복수 선택하고 완료 버튼을 눌러 주세요.</p>
              </div>
            )}

            {isAdmin ? (
              <div className="team-admin-responses">
                <span className="mono-label">ADMIN ONLY</span>
                <strong>기타 답변 기록</strong>
                {savedResponses.length === 0 ? (
                  <p>아직 저장된 테스트 기록이 없어요.</p>
                ) : (
                  savedResponses.map((response) => {
                    const customEntries = Object.entries(response.customAnswers ?? {}).filter(([, value]) => value);

                    return (
                      <article key={response.id}>
                        <div>
                          <span>{response.score}% · {response.resultTitle}</span>
                          <time>{formatSavedDate(response)}</time>
                        </div>
                        {customEntries.length > 0 ? (
                          <ul>
                            {customEntries.map(([questionId, value]) => {
                              const question = questions.find((item) => item.id === questionId);
                              return (
                                <li key={questionId}>
                                  <b>{question?.title ?? questionId}</b>
                                  <span>{value}</span>
                                </li>
                              );
                            })}
                          </ul>
                        ) : (
                          <p>직접 입력한 기타 답변은 없어요.</p>
                        )}
                      </article>
                    );
                  })
                )}
              </div>
            ) : null}
          </aside>
        </div>
      )}
    </section>
  );
}
